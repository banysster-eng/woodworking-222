// Realistic WebGL 3D Wood & Joinery Studio Viewer + 2D Crisp Vector HUD Overlay
// Round 4: Hardware Depth-Buffered WebGL + GLSL Procedural 3D Wood Rings, Plywood Plies & Sunlit Studio PBR Shading
(function () {
  "use strict";

  function hexToVec3(hex) {
    const h = (hex || "#c9965b").replace("#", "");
    const v = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
    return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
  }

  // Column-major 4x4 matrix math for WebGL
  function mat4Identity() {
    return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  }

  function mat4Mul(a, b) {
    const out = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        out[c * 4 + r] =
          a[0 * 4 + r] * b[c * 4 + 0] +
          a[1 * 4 + r] * b[c * 4 + 1] +
          a[2 * 4 + r] * b[c * 4 + 2] +
          a[3 * 4 + r] * b[c * 4 + 3];
      }
    }
    return out;
  }

  function mat4Perspective(fovRad, aspect, near, far) {
    const f = 1.0 / Math.tan(fovRad / 2);
    const nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0,
    ]);
  }

  function mat4LookAt(eye, target, up) {
    let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
    let len = Math.hypot(zx, zy, zz) || 1;
    zx /= len; zy /= len; zz /= len;

    let xx = up[1] * zz - up[2] * zy;
    let xy = up[2] * zx - up[0] * zz;
    let xz = up[0] * zy - up[1] * zx;
    len = Math.hypot(xx, xy, xz) || 1;
    xx /= len; xy /= len; xz /= len;

    const yx = zy * xz - zz * xy;
    const yy = zz * xx - zx * xz;
    const yz = zx * xy - zy * xx;

    return new Float32Array([
      xx, yx, zx, 0,
      xy, yy, zy, 0,
      xz, yz, zz, 0,
      -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
      -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
      -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
      1,
    ]);
  }

  function rotVec(x, y, z, rx, ry, rz) {
    let x1 = x, y1 = y, z1 = z;
    if (rx) {
      const c = Math.cos(rx), s = Math.sin(rx);
      const ny = y1 * c - z1 * s, nz = y1 * s + z1 * c;
      y1 = ny; z1 = nz;
    }
    if (rz) {
      const c = Math.cos(rz), s = Math.sin(rz);
      const nx = x1 * c - y1 * s, ny = x1 * s + y1 * c;
      x1 = nx; y1 = ny;
    }
    if (ry) {
      const c = Math.cos(ry), s = Math.sin(ry);
      const nx = x1 * c + z1 * s, nz = -x1 * s + z1 * c;
      x1 = nx; z1 = nz;
    }
    return [x1, y1, z1];
  }

  function projectToScreen(wx, wy, wz, vpMat, cssW, cssH, panX, panY) {
    const x = vpMat[0] * wx + vpMat[4] * wy + vpMat[8] * wz + vpMat[12];
    const y = vpMat[1] * wx + vpMat[5] * wy + vpMat[9] * wz + vpMat[13];
    const z = vpMat[2] * wx + vpMat[6] * wy + vpMat[10] * wz + vpMat[14];
    const w = vpMat[3] * wx + vpMat[7] * wy + vpMat[11] * wz + vpMat[15];
    const invW = 1 / Math.max(1e-4, w);
    return {
      sx: (x * invW * 0.5 + 0.5) * cssW + panX,
      sy: (0.5 - y * invW * 0.5) * cssH + panY,
      ndcZ: z * invW,
      w,
    };
  }

  const WOOD_VS = `
    attribute vec3 aPos;
    attribute vec3 aLocal;
    attribute vec3 aNorm;
    attribute vec2 aEdgeDist;

    uniform mat4 uVP;
    uniform vec2 uPanNdc;

    varying vec3 vWorldPos;
    varying vec3 vLocal;
    varying vec3 vNorm;
    varying vec2 vEdgeDist;

    void main() {
      vWorldPos = aPos;
      vLocal = aLocal;
      vNorm = aNorm;
      vEdgeDist = aEdgeDist;
      vec4 clip = uVP * vec4(aPos, 1.0);
      clip.xy += uPanNdc * clip.w;
      gl_Position = clip;
    }
  `;

  const WOOD_FS = `
    precision highp float;

    varying vec3 vWorldPos;
    varying vec3 vLocal;
    varying vec3 vNorm;
    varying vec2 vEdgeDist;

    uniform vec3 uCamPos;
    uniform vec3 uWoodBase;
    uniform vec3 uWoodRing;
    uniform vec3 uWoodLight;
    uniform float uRingScale;
    uniform float uRayStrength;
    uniform float uIsSheet;
    uniform float uGrainAxis;
    uniform float uSeed;
    uniform float uSelected;
    uniform float uAlpha;
    uniform float uModelH;

    float hash3(vec3 p) {
      p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
      p *= 17.0;
      return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
    }

    float noise3(vec3 x) {
      vec3 i = floor(x);
      vec3 f = fract(x);
      f = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(mix(hash3(i + vec3(0,0,0)), hash3(i + vec3(1,0,0)), f.x),
            mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
        mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x),
            mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y),
        f.z
      );
    }

    void main() {
      vec3 N = normalize(vNorm);
      vec3 V = normalize(uCamPos - vWorldPos);

      // Map plank coordinates relative to grain direction
      vec3 gp;
      if (uGrainAxis < 0.5) gp = vLocal.xyz;          // grain along X
      else if (uGrainAxis < 1.5) gp = vLocal.yxz;     // grain along Y
      else gp = vLocal.zyx;                           // grain along Z

      vec3 albedo = uWoodBase;
      float rough = 0.42;

      if (uAlpha < 0.98 && uRingScale < 0.05) {
        // Translucent Acrylic / Glass panel
        albedo = uWoodBase;
        rough = 0.12;
      } else if (uIsSheet > 0.5) {
        // Birch Plywood: multi-ply laminar veneer stripes on edge faces, rotary veneer on broad faces
        bool isEdgeFace = abs(N.y) < 0.35 && (abs(vEdgeDist.x) < 16.0 || abs(vEdgeDist.y) < 16.0);
        float plyCoord = (abs(N.y) > 0.7) ? vLocal.y : (abs(N.x) > 0.7 ? vLocal.z : vLocal.y);
        if (vEdgeDist.x < 0.0) {
          float ply = sin(plyCoord * 2.15);
          albedo = mix(uWoodRing * 0.92, uWoodLight, smoothstep(-0.35, 0.35, ply));
        } else {
          float wave = noise3(vec3(gp.x * 0.008 + uSeed, gp.y * 0.032, gp.z * 0.032)) * 2.2;
          float fig = 0.5 + 0.5 * sin(gp.y * 0.045 + wave);
          albedo = mix(uWoodBase, uWoodLight, fig * 0.55);
        }
      } else {
        // True 3D Solid Timber Annual Rings + Cathedral Arches + Vessel Pores
        vec2 pithOffset = vec2(58.0 + uSeed * 34.0, 42.0 - uSeed * 21.0);
        float nWarp = noise3(vec3(gp.x * 0.0045, gp.y * 0.025, gp.z * 0.025) + uSeed * 3.1) * 11.0
                    + noise3(vec3(gp.x * 0.018, gp.y * 0.08, gp.z * 0.08)) * 2.4;
        float dist = length(gp.yz + pithOffset) * 0.165 * uRingScale + nWarp * 0.32;
        float ring = pow(0.5 + 0.5 * sin(dist * 3.14159), 2.35);

        // Longitudinal fine wood pores/vessels
        float pores = noise3(vec3(gp.x * 0.06, gp.y * 0.65, gp.z * 0.65));
        albedo = mix(uWoodBase, uWoodRing, ring * 0.72);
        albedo = mix(albedo, uWoodLight, (1.0 - ring) * 0.28);
        albedo *= (0.93 + 0.12 * pores);

        // Oak medullary fleck rays
        if (uRayStrength > 0.05) {
          float ray = smoothstep(0.76, 0.94, noise3(vec3(gp.x * 0.09, gp.y * 0.45, gp.z * 0.12 + uSeed)));
          albedo = mix(albedo, uWoodLight * 1.04, ray * uRayStrength);
        }
      }

      // End-grain natural darkening (cut wood fibers absorb more oil/light)
      float grainDot = (uGrainAxis < 0.5) ? abs(N.x) : (uGrainAxis < 1.5 ? abs(N.y) : abs(N.z));
      if (grainDot > 0.65 && uRingScale > 0.05) {
        albedo *= 0.84;
        rough = 0.62;
      }

      // Micro-chamfered board edge highlight & dark joinery seam (1.6mm physical border)
      float dEdge = min(abs(vEdgeDist.x), abs(vEdgeDist.y));
      float seam = smoothstep(0.0, 1.35, dEdge);
      float bevelCrease = (1.0 - smoothstep(1.1, 2.8, dEdge)) * smoothstep(0.2, 1.1, dEdge);

      // 3-Point Sunlit Scandinavian Workshop Lighting
      vec3 Lkey = normalize(vec3(0.48, 0.78, 0.40));
      vec3 Lfill = normalize(vec3(-0.62, 0.42, -0.35));
      float diffKey = max(0.0, dot(N, Lkey));
      float diffFill = max(0.0, dot(N, Lfill));
      float hemiSky = 0.5 + 0.5 * N.y;
      float floorBounce = max(0.0, -N.y) * 0.18;

      // Subtle floor proximity ambient occlusion
      float floorAO = mix(0.84, 1.0, clamp(vWorldPos.y / max(80.0, uModelH * 0.22), 0.0, 1.0));

      vec3 Hvec = normalize(Lkey + V);
      float spec = pow(max(0.0, dot(N, Hvec)), mix(48.0, 14.0, rough)) * mix(0.32, 0.08, rough);

      vec3 lightSum = vec3(0.34, 0.33, 0.31) * mix(0.72, 1.08, hemiSky)
                    + vec3(0.74, 0.70, 0.63) * diffKey
                    + vec3(0.20, 0.24, 0.30) * diffFill
                    + vec3(0.85, 0.72, 0.55) * floorBounce;

      vec3 color = albedo * lightSum * floorAO + vec3(1.0, 0.97, 0.90) * (spec + bevelCrease * 0.09);

      // Crisp craftsman wood-seam edge darkening
      color *= mix(0.56, 1.0, seam);

      if (uSelected > 0.5) {
        color = mix(color, vec3(0.98, 0.74, 0.18), 0.34) + vec3(0.08, 0.05, 0.0);
        if (dEdge < 2.2) color = vec3(0.96, 0.58, 0.05);
      }

      gl_FragColor = vec4(clamp(color, 0.0, 1.0), uAlpha);
    }
  `;

  const LINE_VS = `
    attribute vec3 aPos;
    attribute vec4 aCol;
    uniform mat4 uVP;
    uniform vec2 uPanNdc;
    varying vec4 vCol;
    void main() {
      vCol = aCol;
      vec4 clip = uVP * vec4(aPos, 1.0);
      clip.xy += uPanNdc * clip.w;
      gl_Position = clip;
    }
  `;

  const LINE_FS = `
    precision mediump float;
    varying vec4 vCol;
    void main() {
      gl_FragColor = vCol;
    }
  `;

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error("Shader error:", gl.getShaderInfoLog(sh));
      return null;
    }
    return sh;
  }

  function createProgram(gl, vsSrc, fsSrc) {
    const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    return gl.getProgramParameter(prog, gl.LINK_STATUS) ? prog : null;
  }

  // Build vertex data for a solid box part (stride = 11 floats: wx,wy,wz, lx,ly,lz, nx,ny,nz, edgeU,edgeV)
  const BOX_FACES = [
    { n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] },
    { n: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0] },
    { n: [0, 1, 0], u: [1, 0, 0], v: [0, 0, -1] },
    { n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1] },
    { n: [1, 0, 0], u: [0, 0, -1], v: [0, 1, 0] },
    { n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0] },
  ];

  function appendBoxMesh(verts, pt, cx, cy, cz, isPlywood) {
    const hx = pt.sx / 2, hy = pt.sy / 2, hz = pt.sz / 2;
    for (const f of BOX_FACES) {
      const uLen = Math.abs(f.u[0]) * pt.sx + Math.abs(f.u[1]) * pt.sy + Math.abs(f.u[2]) * pt.sz;
      const vLen = Math.abs(f.v[0]) * pt.sx + Math.abs(f.v[1]) * pt.sy + Math.abs(f.v[2]) * pt.sz;
      const isThinEdge = isPlywood && Math.min(uLen, vLen) <= pt.cutT + 1.5;
      const wn = rotVec(f.n[0], f.n[1], f.n[2], pt.rx, pt.ry, pt.rz);

      const corners = [
        [-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5],
      ].map(([su, sv]) => {
        const lx = f.n[0] * hx + f.u[0] * su * uLen + f.v[0] * sv * vLen;
        const ly = f.n[1] * hy + f.u[1] * su * uLen + f.v[1] * sv * vLen;
        const lz = f.n[2] * hz + f.u[2] * su * uLen + f.v[2] * sv * vLen;
        const [rx, ry, rz] = rotVec(lx, ly, lz, pt.rx, pt.ry, pt.rz);
        const du = (0.5 - Math.abs(su)) * uLen;
        const dv = (0.5 - Math.abs(sv)) * vLen;
        return {
          wx: cx + rx, wy: cy + ry, wz: cz + rz,
          lx, ly, lz,
          eu: isThinEdge ? -Math.max(0.1, du) : du,
          ev: dv,
        };
      });

      for (const idx of [0, 1, 2, 0, 2, 3]) {
        const c = corners[idx];
        verts.push(c.wx, c.wy, c.wz, c.lx, c.ly, c.lz, wn[0], wn[1], wn[2], c.eu, c.ev);
      }
    }
  }

  class WoodworkingViewer3D {
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      this.hudCanvas = document.getElementById("canvas-3d-hud");
      this.hudCtx = this.hudCanvas ? this.hudCanvas.getContext("2d") : null;
      this.gl = canvas.getContext("webgl", { antialias: true, alpha: true, depth: true });
      this.callbacks = callbacks || {};
      this.assembly = null;

      this.yaw = -0.62;
      this.pitch = 0.38;
      this.zoom = 1.0;
      this.panX = 0;
      this.panY = 0;
      this.explode = 0;
      this.xray = false;
      this.showDims = true;
      this.showBadges = true;
      this.autoSpin = false;
      this.woodOverride = null;
      this.selectedCode = null;
      this.selectedUid = null;

      this.velYaw = 0;
      this.velPitch = 0;
      this.rafId = null;
      this.partScreenBoxes = [];
      this.pointers = new Map();
      this.pinchDist = 0;
      this.pinchMid = null;
      this.tapStart = null;
      this.lastTapTime = 0;

      if (this.gl) this._initGL();
      this._bindEvents();
      if (typeof ResizeObserver !== "undefined") {
        this.ro = new ResizeObserver(() => this.resize());
        this.ro.observe(this.canvas.parentElement || this.canvas);
      }
      this.resize();
    }

    _initGL() {
      const gl = this.gl;
      this.woodProg = createProgram(gl, WOOD_VS, WOOD_FS);
      this.lineProg = createProgram(gl, LINE_VS, LINE_FS);
      this.vbo = gl.createBuffer();
      this.lineVbo = gl.createBuffer();

      this.wLoc = {
        aPos: gl.getAttribLocation(this.woodProg, "aPos"),
        aLocal: gl.getAttribLocation(this.woodProg, "aLocal"),
        aNorm: gl.getAttribLocation(this.woodProg, "aNorm"),
        aEdgeDist: gl.getAttribLocation(this.woodProg, "aEdgeDist"),
        uVP: gl.getUniformLocation(this.woodProg, "uVP"),
        uPanNdc: gl.getUniformLocation(this.woodProg, "uPanNdc"),
        uCamPos: gl.getUniformLocation(this.woodProg, "uCamPos"),
        uWoodBase: gl.getUniformLocation(this.woodProg, "uWoodBase"),
        uWoodRing: gl.getUniformLocation(this.woodProg, "uWoodRing"),
        uWoodLight: gl.getUniformLocation(this.woodProg, "uWoodLight"),
        uRingScale: gl.getUniformLocation(this.woodProg, "uRingScale"),
        uRayStrength: gl.getUniformLocation(this.woodProg, "uRayStrength"),
        uIsSheet: gl.getUniformLocation(this.woodProg, "uIsSheet"),
        uGrainAxis: gl.getUniformLocation(this.woodProg, "uGrainAxis"),
        uSeed: gl.getUniformLocation(this.woodProg, "uSeed"),
        uSelected: gl.getUniformLocation(this.woodProg, "uSelected"),
        uAlpha: gl.getUniformLocation(this.woodProg, "uAlpha"),
        uModelH: gl.getUniformLocation(this.woodProg, "uModelH"),
      };

      this.lLoc = {
        aPos: gl.getAttribLocation(this.lineProg, "aPos"),
        aCol: gl.getAttribLocation(this.lineProg, "aCol"),
        uVP: gl.getUniformLocation(this.lineProg, "uVP"),
        uPanNdc: gl.getUniformLocation(this.lineProg, "uPanNdc"),
      };
    }

    setAssembly(assembly, keepCamera) {
      this.assembly = assembly;
      this.selectedUid = null;
      if (!keepCamera) {
        this.yaw = -0.62;
        this.pitch = 0.38;
        this.zoom = 1.0;
        this.panX = 0;
        this.panY = 0;
        this.explode = 0;
      }
      this._rebuildMeshes();
      this.requestRender();
    }

    setPreset(preset) {
      this.autoSpin = false;
      this.panX = 0;
      this.panY = 0;
      if (preset === "iso") { this.yaw = -0.62; this.pitch = 0.38; this.zoom = 1.0; }
      else if (preset === "front") { this.yaw = 0; this.pitch = 0.06; this.zoom = 1.06; }
      else if (preset === "side") { this.yaw = -Math.PI / 2; this.pitch = 0.06; this.zoom = 1.06; }
      else if (preset === "top") { this.yaw = 0; this.pitch = 1.48; this.zoom = 1.02; }
      else if (preset === "back") { this.yaw = Math.PI; this.pitch = 0.12; this.zoom = 1.06; }
      this.requestRender();
    }

    resize() {
      const parent = this.canvas.parentElement;
      const w = Math.max(260, parent ? parent.clientWidth : 360);
      const h = Math.max(260, parent ? parent.clientHeight : 360);
      const dpr = Math.min(2.5, window.devicePixelRatio || 1);
      const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
      if (this.canvas.width !== pw || this.canvas.height !== ph) {
        this.canvas.width = pw;
        this.canvas.height = ph;
      }
      if (this.hudCanvas && (this.hudCanvas.width !== pw || this.hudCanvas.height !== ph)) {
        this.hudCanvas.width = pw;
        this.hudCanvas.height = ph;
      }
      this.cssW = w;
      this.cssH = h;
      this.dpr = dpr;
      this.requestRender();
    }

    requestRender() {
      if (this.rafId) return;
      this.rafId = requestAnimationFrame(() => {
        this.rafId = null;
        this.render();
        if (this.autoSpin) {
          this.yaw += 0.009;
          this.requestRender();
        } else if (Math.abs(this.velYaw) > 0.0006 || Math.abs(this.velPitch) > 0.0006) {
          this.yaw += this.velYaw;
          this.pitch = Math.max(-0.52, Math.min(1.50, this.pitch + this.velPitch));
          this.velYaw *= 0.88;
          this.velPitch *= 0.88;
          this.requestRender();
        }
      });
    }

    _rebuildMeshes() {
      if (!this.gl || !this.assembly) return;
      const dims = this.assembly.dims;
      const maxSpan = Math.max(dims.w, dims.d, dims.h, 120);
      const explodeDist = this.explode * maxSpan * 0.25;

      this.drawBatches = [];
      const allVerts = [];
      let vertCursor = 0;

      const guideLines = [];

      this.assembly.parts.forEach((pt, idx) => {
        const ox = pt.explodeVec ? pt.explodeVec[0] * explodeDist : 0;
        const oy = pt.explodeVec ? pt.explodeVec[1] * explodeDist : 0;
        const oz = pt.explodeVec ? pt.explodeVec[2] * explodeDist : 0;
        const cx = pt.x + ox, cy = pt.y + oy, cz = pt.z + oz;

        if (this.explode > 0.03 && Math.abs(ox) + Math.abs(oy) + Math.abs(oz) > 3) {
          guideLines.push(
            pt.x, pt.y, pt.z, 0.72, 0.42, 0.08, 0.65,
            cx, cy, cz, 0.72, 0.42, 0.08, 0.65
          );
        }

        const matKey = pt.material === "acrylic" ? "acrylic" : (this.woodOverride || pt.material || this.assembly.project.wood || "oak");
        const isSheet = matKey === "birch_ply";
        const start = vertCursor;
        const partVerts = [];
        appendBoxMesh(partVerts, pt, cx, cy, cz, isSheet);

        for (let i = 0; i < partVerts.length; i++) allVerts.push(partVerts[i]);
        const count = partVerts.length / 11;
        vertCursor += count;

        this.drawBatches.push({
          pt,
          cx, cy, cz,
          matKey,
          start,
          count,
          seed: ((idx * 37) % 100) / 100,
          translucent: matKey === "acrylic",
        });
      });

      const gl = this.gl;
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(allVerts), gl.DYNAMIC_DRAW);

      // Build floor grid + soft layered contact shadow quads in line/shadow buffer
      const gridHalf = Math.ceil((Math.max(dims.w, dims.d) * 0.8) / 100) * 100;
      const step = maxSpan > 1500 ? 200 : maxSpan > 600 ? 100 : 50;
      const isDark = document.documentElement.dataset.theme === "dark";
      const gc = isDark ? [0.45, 0.68, 0.88, 0.11] : [0.35, 0.30, 0.24, 0.13];

      const lineVerts = [];
      for (let g = -gridHalf; g <= gridHalf; g += step) {
        lineVerts.push(g, -0.4, -gridHalf, ...gc, g, -0.4, gridHalf, ...gc);
        lineVerts.push(-gridHalf, -0.4, g, ...gc, gridHalf, -0.4, g, ...gc);
      }
      for (let i = 0; i < guideLines.length; i++) lineVerts.push(guideLines[i]);

      // Soft multi-ring contact shadow triangles on floor y = -0.2
      const shTris = [];
      const addShadowRect = (x0, x1, z0, z1, alpha) => {
        const sc = isDark ? [0.01, 0.02, 0.04, alpha] : [0.16, 0.12, 0.07, alpha];
        const y = -0.15;
        const pts = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]];
        for (const k of [0, 1, 2, 0, 2, 3]) shTris.push(...pts[k], ...sc);
      };
      for (const r of [0.02, 0.06, 0.11]) {
        const p = maxSpan * r;
        addShadowRect(-dims.w / 2 - p, dims.w / 2 + p, -dims.d / 2 - p, dims.d / 2 + p, isDark ? 0.12 : 0.045);
      }
      for (const pt of this.assembly.parts) {
        if (pt.y - pt.sy / 2 <= 10 && !pt.rx && !pt.rz) {
          for (const [m, a] of [[4, 0.16], [14, 0.09], [28, 0.045]]) {
            addShadowRect(pt.x - pt.sx / 2 - m, pt.x + pt.sx / 2 + m, pt.z - pt.sz / 2 - m, pt.z + pt.sz / 2 + m, a);
          }
        }
      }

      this.gridLineCount = lineVerts.length / 7;
      this.shadowTriCount = shTris.length / 7;
      const combined = new Float32Array(lineVerts.length + shTris.length);
      combined.set(lineVerts, 0);
      combined.set(shTris, lineVerts.length);

      gl.bindBuffer(gl.ARRAY_BUFFER, this.lineVbo);
      gl.bufferData(gl.ARRAY_BUFFER, combined, gl.DYNAMIC_DRAW);
      this.lastExplodeBuilt = this.explode;
      this.lastThemeDark = isDark;
      this.lastWoodBuilt = this.woodOverride;
    }

    render() {
      const gl = this.gl;
      if (!gl || !this.assembly) return;

      const isDark = document.documentElement.dataset.theme === "dark";
      if (this.lastExplodeBuilt !== this.explode || this.lastThemeDark !== isDark || this.lastWoodBuilt !== this.woodOverride) {
        this._rebuildMeshes();
      }

      const w = this.cssW, h = this.cssH;
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      if (isDark) gl.clearColor(0.06, 0.10, 0.14, 1.0);
      else gl.clearColor(0.955, 0.938, 0.905, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);

      const dims = this.assembly.dims;
      const maxSpan = Math.max(dims.w, dims.d, dims.h, 120);
      const centerY = dims.h * 0.47;
      const radius = (maxSpan * 1.92) / Math.max(0.35, this.zoom);

      const camX = Math.sin(-this.yaw) * Math.cos(this.pitch) * radius;
      const camY = centerY + Math.sin(this.pitch) * radius;
      const camZ = Math.cos(-this.yaw) * Math.cos(this.pitch) * radius;

      const projMat = mat4Perspective((34 * Math.PI) / 180, w / h, maxSpan * 0.05, maxSpan * 15);
      const viewMat = mat4LookAt([camX, camY, camZ], [0, centerY, 0], [0, 1, 0]);
      const vpMat = mat4Mul(projMat, viewMat);
      const panNdc = [(this.panX / w) * 2, -(this.panY / h) * 2];

      // 1. Draw Floor Shadow Pads & Grid Lines
      gl.useProgram(this.lineProg);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.lineVbo);
      gl.enableVertexAttribArray(this.lLoc.aPos);
      gl.enableVertexAttribArray(this.lLoc.aCol);
      gl.vertexAttribPointer(this.lLoc.aPos, 3, gl.FLOAT, false, 28, 0);
      gl.vertexAttribPointer(this.lLoc.aCol, 4, gl.FLOAT, false, 28, 12);
      gl.uniformMatrix4fv(this.lLoc.uVP, false, vpMat);
      gl.uniform2fv(this.lLoc.uPanNdc, panNdc);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      if (this.shadowTriCount > 0) {
        gl.drawArrays(gl.TRIANGLES, this.gridLineCount, this.shadowTriCount);
      }
      if (this.gridLineCount > 0) {
        gl.drawArrays(gl.LINES, 0, this.gridLineCount);
      }
      gl.depthMask(true);

      // 2. Draw 3D Wood Parts (Opaque first, then Translucent Acrylic / X-Ray)
      gl.useProgram(this.woodProg);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
      const stride = 44;
      gl.enableVertexAttribArray(this.wLoc.aPos);
      gl.enableVertexAttribArray(this.wLoc.aLocal);
      gl.enableVertexAttribArray(this.wLoc.aNorm);
      gl.enableVertexAttribArray(this.wLoc.aEdgeDist);
      gl.vertexAttribPointer(this.wLoc.aPos, 3, gl.FLOAT, false, stride, 0);
      gl.vertexAttribPointer(this.wLoc.aLocal, 3, gl.FLOAT, false, stride, 12);
      gl.vertexAttribPointer(this.wLoc.aNorm, 3, gl.FLOAT, false, stride, 24);
      gl.vertexAttribPointer(this.wLoc.aEdgeDist, 2, gl.FLOAT, false, stride, 36);

      gl.uniformMatrix4fv(this.wLoc.uVP, false, vpMat);
      gl.uniform2fv(this.wLoc.uPanNdc, panNdc);
      gl.uniform3f(this.wLoc.uCamPos, camX, camY, camZ);
      gl.uniform1f(this.wLoc.uModelH, dims.h);

      const drawBatch = (b, forceAlpha) => {
        const sp = (window.WOOD_SPECIES && window.WOOD_SPECIES[b.matKey]) || window.WOOD_SPECIES.oak;
        const cBase = hexToVec3(sp.color);
        const cRing = hexToVec3(sp.ring || sp.endGrain || sp.color);
        const cLight = hexToVec3(sp.light || sp.color);
        const isSel = (this.selectedUid && b.pt.uid === this.selectedUid) ||
                      (!this.selectedUid && this.selectedCode && b.pt.code === this.selectedCode);

        gl.uniform3fv(this.wLoc.uWoodBase, cBase);
        gl.uniform3fv(this.wLoc.uWoodRing, cRing);
        gl.uniform3fv(this.wLoc.uWoodLight, cLight);
        gl.uniform1f(this.wLoc.uRingScale, sp.ringScale !== undefined ? sp.ringScale : 1.0);
        gl.uniform1f(this.wLoc.uRayStrength, sp.rayStrength || 0.0);
        gl.uniform1f(this.wLoc.uIsSheet, sp.sheet ? 1.0 : 0.0);
        gl.uniform1f(this.wLoc.uGrainAxis, b.pt.grain === "x" ? 0.0 : b.pt.grain === "y" ? 1.0 : 2.0);
        gl.uniform1f(this.wLoc.uSeed, b.seed);
        gl.uniform1f(this.wLoc.uSelected, isSel ? 1.0 : 0.0);
        gl.uniform1f(this.wLoc.uAlpha, forceAlpha);

        gl.drawArrays(gl.TRIANGLES, b.start, b.count);
      };

      if (this.xray) {
        gl.depthMask(false);
        for (const b of this.drawBatches) drawBatch(b, 0.34);
        gl.depthMask(true);
      } else {
        gl.disable(gl.BLEND);
        for (const b of this.drawBatches) {
          if (!b.translucent) drawBatch(b, 1.0);
        }
        gl.enable(gl.BLEND);
        gl.depthMask(false);
        for (const b of this.drawBatches) {
          if (b.translucent) drawBatch(b, 0.42);
        }
        gl.depthMask(true);
      }

      // 3. Render 2D Crisp Vector HUD Overlay & Hit-Testing Projections
      this._renderHUD(vpMat, maxSpan, isDark);
    }

    _renderHUD(vpMat, maxSpan, isDark) {
      if (!this.hudCtx) return;
      const ctx = this.hudCtx;
      const w = this.cssW, h = this.cssH;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, this.hudCanvas.width, this.hudCanvas.height);
      ctx.scale(this.dpr, this.dpr);

      const dims = this.assembly.dims;
      this.partScreenBoxes = [];
      const bestRep = new Map();

      for (const b of this.drawBatches) {
        const pt = b.pt;
        const hx = pt.sx / 2, hy = pt.sy / 2, hz = pt.sz / 2;
        const corners = [
          [-hx, -hy, -hz], [hx, -hy, -hz], [hx, hy, -hz], [-hx, hy, -hz],
          [-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz],
        ].map(([lx, ly, lz]) => {
          const [rx, ry, rz] = rotVec(lx, ly, lz, pt.rx, pt.ry, pt.rz);
          return projectToScreen(b.cx + rx, b.cy + ry, b.cz + rz, vpMat, w, h, this.panX, this.panY);
        });

        let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, minNdcZ = Infinity;
        for (const c of corners) {
          if (c.sx < x0) x0 = c.sx;
          if (c.sx > x1) x1 = c.sx;
          if (c.sy < y0) y0 = c.sy;
          if (c.sy > y1) y1 = c.sy;
          if (c.ndcZ < minNdcZ) minNdcZ = c.ndcZ;
        }
        this.partScreenBoxes.push({ pt, x0, x1, y0, y1, ndcZ: minNdcZ });

        const centerScr = projectToScreen(b.cx, b.cy, b.cz, vpMat, w, h, this.panX, this.panY);
        const prev = bestRep.get(pt.code);
        if (!prev || centerScr.ndcZ < prev.ndcZ) {
          bestRep.set(pt.code, { pt, sx: centerScr.sx, sy: centerScr.sy, ndcZ: centerScr.ndcZ });
        }
      }

      // Sort front-most first for tap picking
      this.partScreenBoxes.sort((a, b) => a.ndcZ - b.ndcZ);

      if (this.xray && this.assembly.joints.length > 0) {
        ctx.fillStyle = isDark ? "#38bdf8" : "#185fa3";
        for (const j of this.assembly.joints) {
          const sp = projectToScreen(j.x, j.y, j.z, vpMat, w, h, this.panX, this.panY);
          ctx.beginPath();
          ctx.arc(sp.sx, sp.sy, 3.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (this.showBadges) {
        const reps = Array.from(bestRep.values()).slice(0, 10);
        for (const rep of reps) {
          const isSel = this.selectedCode === rep.pt.code;
          ctx.beginPath();
          ctx.arc(rep.sx, rep.sy, isSel ? 10.5 : 9, 0, Math.PI * 2);
          ctx.fillStyle = isSel ? "#d97706" : (isDark ? "rgba(15, 23, 34, 0.88)" : "rgba(255, 255, 255, 0.92)");
          ctx.fill();
          ctx.strokeStyle = isSel ? "#fffbeb" : (isDark ? "#67c6f7" : "#185fa3");
          ctx.lineWidth = 1.4;
          ctx.stroke();

          ctx.fillStyle = isSel ? "#ffffff" : (isDark ? "#f1f5f9" : "#185fa3");
          ctx.font = "700 9.8px 'JetBrains Mono', monospace";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(rep.pt.code, rep.sx, rep.sy + 0.5);
        }
      }

      if (this.showDims) {
        const pad = maxSpan * 0.08;
        const prj = (x, y, z) => projectToScreen(x, y, z, vpMat, w, h, this.panX, this.panY);
        this._draw3DDim(ctx, prj(-dims.w / 2, 0, dims.d / 2 + pad), prj(dims.w / 2, 0, dims.d / 2 + pad), `P ${dims.w} mm`, isDark ? "#fbbf24" : "#b45309", isDark);
        this._draw3DDim(ctx, prj(dims.w / 2 + pad, 0, -dims.d / 2), prj(dims.w / 2 + pad, 0, dims.d / 2), `G ${dims.d} mm`, isDark ? "#38bdf8" : "#185fa3", isDark);
        this._draw3DDim(ctx, prj(dims.w / 2 + pad, 0, -dims.d / 2), prj(dims.w / 2 + pad, dims.h, -dims.d / 2), `A ${dims.h} mm`, isDark ? "#4ade80" : "#15803d", isDark);
      }

      ctx.restore();
    }

    _draw3DDim(ctx, p1, p2, text, color, isDark) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(p1.sx, p1.sy);
      ctx.lineTo(p2.sx, p2.sy);
      ctx.stroke();

      for (const p of [p1, p2]) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }

      const mx = (p1.sx + p2.sx) / 2;
      const my = (p1.sy + p2.sy) / 2;
      ctx.font = "700 10.8px 'JetBrains Mono', monospace";
      const tw = ctx.measureText(text).width + 12;
      ctx.fillStyle = isDark ? "rgba(12, 18, 26, 0.90)" : "rgba(255, 255, 255, 0.94)";
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.roundRect(mx - tw / 2, my - 9.5, tw, 19, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, mx, my + 0.5);
      ctx.restore();
    }

    _pickPartAt(x, y) {
      for (const b of this.partScreenBoxes) {
        if (x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1) return b.pt;
      }
      return null;
    }

    _bindEvents() {
      const el = this.canvas;

      el.addEventListener("pointerdown", (e) => {
        el.setPointerCapture(e.pointerId);
        const rect = el.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        this.pointers.set(e.pointerId, { x: px, y: py });
        this.velYaw = 0;
        this.velPitch = 0;
        this.autoSpin = false;

        if (this.pointers.size === 1) {
          this.tapStart = { x: px, y: py, time: performance.now() };
        } else if (this.pointers.size === 2) {
          this.tapStart = null;
          const pts = Array.from(this.pointers.values());
          this.pinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          this.pinchMid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].x + pts[1].y) / 2 };
        }
      });

      el.addEventListener("pointermove", (e) => {
        if (!this.pointers.has(e.pointerId)) return;
        const rect = el.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        const prev = this.pointers.get(e.pointerId);
        this.pointers.set(e.pointerId, { x: px, y: py });

        if (this.pointers.size === 1) {
          const dx = px - prev.x;
          const dy = py - prev.y;
          if (e.shiftKey || e.buttons === 2) {
            this.panX += dx;
            this.panY += dy;
          } else {
            const dYaw = dx * 0.0085;
            const dPitch = dy * 0.0085;
            this.yaw += dYaw;
            this.pitch = Math.max(-0.52, Math.min(1.50, this.pitch + dPitch));
            this.velYaw = dYaw * 0.45;
            this.velPitch = dPitch * 0.45;
          }
          this.requestRender();
        } else if (this.pointers.size === 2) {
          const pts = Array.from(this.pointers.values());
          const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].x + pts[1].y) / 2 };
          if (this.pinchDist > 12) {
            const factor = dist / this.pinchDist;
            this.zoom = Math.max(0.45, Math.min(4.2, this.zoom * factor));
          }
          if (this.pinchMid) {
            this.panX += mid.x - this.pinchMid.x;
            this.panY += mid.y - this.pinchMid.y;
          }
          this.pinchDist = dist;
          this.pinchMid = mid;
          this.requestRender();
        }
      });

      const endPointer = (e) => {
        if (this.pointers.size === 1 && this.tapStart) {
          const rect = el.getBoundingClientRect();
          const px = e.clientX - rect.left;
          const py = e.clientY - rect.top;
          const moved = Math.hypot(px - this.tapStart.x, py - this.tapStart.y);
          const dt = performance.now() - this.tapStart.time;
          if (moved < 9 && dt < 280) {
            const now = performance.now();
            if (now - this.lastTapTime < 300) {
              this.setPreset("iso");
              this.lastTapTime = 0;
            } else {
              this.lastTapTime = now;
              const hit = this._pickPartAt(px, py);
              this.selectedUid = hit ? hit.uid : null;
              this.selectedCode = hit ? hit.code : null;
              if (this.callbacks.onSelectPart) this.callbacks.onSelectPart(hit);
              this.requestRender();
            }
          }
        }
        this.pointers.delete(e.pointerId);
        if (this.pointers.size < 2) {
          this.pinchDist = 0;
          this.pinchMid = null;
        }
      };

      el.addEventListener("pointerup", endPointer);
      el.addEventListener("pointercancel", endPointer);

      el.addEventListener("wheel", (e) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.09 : 0.92;
        this.zoom = Math.max(0.45, Math.min(4.2, this.zoom * factor));
        this.requestRender();
      }, { passive: false });
    }
  }

  window.WoodworkingViewer3D = WoodworkingViewer3D;
})();
