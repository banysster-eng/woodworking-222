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

  const ENCLOSED_CAVITY_ARCHETYPES = new Set([
    "bird_house",
    "birdhouse_wedge",
    "birdhouse_horizontal",
    "bat_house",
    "cat_tower",
  ]);

  const WOOD_VS = `
    attribute vec3 aPos;
    attribute vec3 aLocal;
    attribute vec3 aNorm;
    attribute vec3 aMeta;

    uniform mat4 uVP;
    uniform vec2 uPanNdc;

    varying vec3 vWorldPos;
    varying vec3 vLocal;
    varying vec3 vNorm;
    varying vec3 vMeta;

    void main() {
      vWorldPos = aPos;
      vLocal = aLocal;
      vNorm = aNorm;
      vMeta = aMeta;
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
    varying vec3 vMeta;

    uniform vec3 uCamPos;
    uniform vec3 uHalfExt;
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

    float middleOf3(vec3 v) {
      return max(min(v.x, v.y), min(max(v.x, v.y), v.z));
    }

    void main() {
      vec3 N = normalize(vNorm);
      vec3 V = normalize(uCamPos - vWorldPos);

      // Exact per-pixel distance (mm) to nearest physical board edge or circular hole/dowel rim
      vec3 boxDist3 = max(vec3(0.0), uHalfExt - abs(vLocal));
      float dBoxEdge = middleOf3(boxDist3);
      float rimAbs = abs(vMeta.x);
      float dEdge = (vMeta.z > 0.5) ? rimAbs : min(dBoxEdge, rimAbs);

      // Map plank coordinates relative to grain direction
      vec3 gp;
      if (uGrainAxis < 0.5) gp = vLocal.xyz;          // grain along X
      else if (uGrainAxis < 1.5) gp = vLocal.yxz;     // grain along Y
      else gp = vLocal.zyx;                           // grain along Z

      vec3 Lkey = normalize(vec3(0.48, 0.78, 0.42));
      vec3 Lfill = normalize(vec3(-0.62, 0.42, -0.35));
      vec3 Hvec = normalize(Lkey + V);

      // Translucent Crystal-Clear Acrylic / Polycarbonate Hopper Window
      if (uAlpha < 0.98 && uRingScale < 0.05) {
        float fresnel = pow(1.0 - max(0.0, abs(dot(N, V))), 2.8);
        float specGlass = pow(max(0.0, abs(dot(N, Hvec))), 110.0);
        float diagGlint = smoothstep(0.32, 0.42, fract((gp.x + gp.y * 1.15) * 0.0055))
                        * (1.0 - smoothstep(0.42, 0.52, fract((gp.x + gp.y * 1.15) * 0.0055)));
        vec3 glassCol = mix(vec3(0.66, 0.84, 0.92), vec3(0.96, 0.99, 1.0), fresnel * 0.55 + diagGlint * 0.35)
                      + vec3(1.0) * specGlass * 0.95;
        float edgePolished = 1.0 - smoothstep(0.0, 2.4, dEdge);
        glassCol = mix(glassCol, vec3(0.24, 0.58, 0.78), edgePolished * 0.75);
        float outAlpha = clamp(0.18 + fresnel * 0.24 + diagGlint * 0.10 + specGlass * 0.55 + edgePolished * 0.48, 0.16, 0.85);
        if (uSelected > 0.5) glassCol = mix(glassCol, vec3(0.98, 0.74, 0.18), 0.55);
        gl_FragColor = vec4(clamp(glassCol, 0.0, 1.0), outAlpha);
        return;
      }

      // Metallic & Rubber Hardware PBR Shading (steel, brass, matte black iron, rubber casters)
      if (uRingScale < -0.5) {
        vec3 R = reflect(-V, N);
        float skyRef = smoothstep(-0.35, 0.85, R.y);
        vec3 envCol = mix(vec3(0.46, 0.42, 0.36), vec3(0.92, 0.96, 1.0), skyRef);
        float ndl = max(0.0, dot(N, Lkey));
        float fill = max(0.0, dot(N, Lfill));
        float fresnel = pow(1.0 - max(0.0, dot(N, V)), 3.0);
        float shininess = mix(18.0, 96.0, uRayStrength);
        float spec = pow(max(0.0, dot(N, Hvec)), shininess) * mix(0.16, 1.15, uRayStrength);
        float specFill = pow(max(0.0, dot(N, normalize(Lfill + V))), shininess * 0.5) * 0.34 * uRayStrength;
        float edgeLine = smoothstep(0.0, 1.0, dEdge);
        vec3 metalCol = uWoodBase * (0.34 + 0.58 * ndl + 0.22 * fill)
                      + uWoodLight * envCol * (0.28 + 0.45 * fresnel) * uRayStrength
                      + uWoodLight * (spec + specFill);
        metalCol *= mix(0.72, 1.0, edgeLine);
        gl_FragColor = vec4(clamp(metalCol, 0.0, 1.0), uAlpha);
        return;
      }

      vec3 albedo = uWoodBase;
      float rough = 0.38;

      if (uIsSheet > 0.5) {
        // Birch Plywood: laminar veneer stripes on cut edges & hole bores, rotary figure on broad faces
        float plyCoord = (abs(N.y) > 0.7) ? vLocal.y : (abs(N.x) > 0.7 ? vLocal.z : vLocal.y);
        if (vMeta.x < 0.0) {
          float ply = sin(plyCoord * 2.15);
          albedo = mix(uWoodRing * 0.90, uWoodLight, smoothstep(-0.35, 0.35, ply));
          rough = 0.52;
        } else {
          float wave = noise3(vec3(gp.x * 0.008 + uSeed, gp.y * 0.032, gp.z * 0.032)) * 2.2;
          float fig = 0.5 + 0.5 * sin(gp.y * 0.045 + wave);
          albedo = mix(uWoodBase, uWoodLight, fig * 0.58);
        }
      } else {
        // True 3D Solid Timber Annual Rings + Cathedral Arches + Fine Vessel Pores
        vec2 pithOffset = vec2(58.0 + uSeed * 34.0, 42.0 - uSeed * 21.0);
        float nWarp = noise3(vec3(gp.x * 0.0045, gp.y * 0.025, gp.z * 0.025) + uSeed * 3.1) * 11.0
                    + noise3(vec3(gp.x * 0.018, gp.y * 0.08, gp.z * 0.08)) * 2.4;
        float dist = length(gp.yz + pithOffset) * 0.165 * uRingScale + nWarp * 0.32;
        float ring = pow(0.5 + 0.5 * sin(dist * 3.14159), 2.35);

        float pores = noise3(vec3(gp.x * 0.06, gp.y * 0.65, gp.z * 0.65));
        albedo = mix(uWoodBase, uWoodRing, ring * 0.68);
        albedo = mix(albedo, uWoodLight, (1.0 - ring) * 0.34);
        albedo *= (0.95 + 0.11 * pores);

        // Oak medullary fleck rays
        if (uRayStrength > 0.05) {
          float ray = smoothstep(0.76, 0.94, noise3(vec3(gp.x * 0.09, gp.y * 0.45, gp.z * 0.12 + uSeed)));
          albedo = mix(albedo, uWoodLight * 1.06, ray * uRayStrength);
        }
      }

      // End-grain natural darkening (cut wood fibers absorb more oil)
      float grainDot = (uGrainAxis < 0.5) ? abs(N.x) : (uGrainAxis < 1.5 ? abs(N.y) : abs(N.z));
      if (grainDot > 0.65 && uRingScale > 0.05) {
        albedo *= 0.86;
        rough = 0.58;
      }

      // Crisp 1.4mm physical board bevel highlight & joinery seam
      float seam = smoothstep(0.0, 1.35, dEdge);
      float bevelCrease = (1.0 - smoothstep(1.0, 2.7, dEdge)) * smoothstep(0.25, 1.05, dEdge);

      // Sunlit Scandinavian Daylight Workshop Lighting
      float diffKey = max(0.0, dot(N, Lkey));
      float diffFill = max(0.0, dot(N, Lfill));
      float hemiSky = 0.5 + 0.5 * N.y;
      float floorBounce = max(0.0, -N.y) * 0.22;

      float floorAO = mix(0.88, 1.0, clamp(vWorldPos.y / max(80.0, uModelH * 0.20), 0.0, 1.0));
      float cavityAO = vMeta.y;

      float spec = pow(max(0.0, dot(N, Hvec)), mix(52.0, 16.0, rough)) * mix(0.30, 0.08, rough) * cavityAO;

      vec3 lightSum = vec3(0.40, 0.39, 0.36) * mix(0.76, 1.12, hemiSky)
                    + vec3(0.78, 0.74, 0.66) * diffKey
                    + vec3(0.24, 0.28, 0.34) * diffFill
                    + vec3(0.88, 0.76, 0.58) * floorBounce;

      vec3 color = albedo * lightSum * floorAO * cavityAO
                 + vec3(1.0, 0.97, 0.90) * (spec + bevelCrease * 0.085 * cavityAO);

      // Subtle craftsman seam line right at board & hole boundaries
      color *= mix(0.64, 1.0, seam);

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

  // Vertex stride = 12 floats (48 bytes): wx,wy,wz, lx,ly,lz, nx,ny,nz, rimMeta,ao,shapeType
  const BOX_FACES = [
    { n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] },
    { n: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0] },
    { n: [0, 1, 0], u: [1, 0, 0], v: [0, 0, -1] },
    { n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1] },
    { n: [1, 0, 0], u: [0, 0, -1], v: [0, 1, 0] },
    { n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0] },
  ];

  function pushVert(verts, cx, cy, cz, pt, lx, ly, lz, wn, rimMeta, ao, shapeType) {
    const [rx, ry, rz] = rotVec(lx, ly, lz, pt.rx, pt.ry, pt.rz);
    verts.push(cx + rx, cy + ry, cz + rz, lx, ly, lz, wn[0], wn[1], wn[2], rimMeta, ao, shapeType);
  }

  function computeFaceAO(wn, fcx, fcy, fcz, cavityCenter, cavityMinAO) {
    if (!cavityCenter || cavityMinAO >= 0.99) return 1.0;
    const dx = fcx - cavityCenter[0];
    const dy = fcy - cavityCenter[1];
    const dz = fcz - cavityCenter[2];
    const len = Math.hypot(dx, dy, dz) || 1;
    const outDot = (dx * wn[0] + dy * wn[1] + dz * wn[2]) / len;
    return outDot < -0.25 ? cavityMinAO : 1.0;
  }

  function appendSolidFaceQuad(verts, pt, cx, cy, cz, f, isPlywood, cavityCenter, cavityMinAO) {
    const hx = pt.sx / 2, hy = pt.sy / 2, hz = pt.sz / 2;
    const uLen = Math.abs(f.u[0]) * pt.sx + Math.abs(f.u[1]) * pt.sy + Math.abs(f.u[2]) * pt.sz;
    const vLen = Math.abs(f.v[0]) * pt.sx + Math.abs(f.v[1]) * pt.sy + Math.abs(f.v[2]) * pt.sz;
    const isThinEdge = isPlywood && Math.min(uLen, vLen) <= pt.cutT + 1.5;
    const rimMeta = isThinEdge ? -999.0 : 999.0;
    const wn = rotVec(f.n[0], f.n[1], f.n[2], pt.rx, pt.ry, pt.rz);
    const [fcx, fcy, fcz] = rotVec(f.n[0] * hx, f.n[1] * hy, f.n[2] * hz, pt.rx, pt.ry, pt.rz);
    const ao = pt.role === "roof" ? 1.0 : computeFaceAO(wn, cx + fcx, cy + fcy, cz + fcz, cavityCenter, cavityMinAO);

    const c4 = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([su, sv]) => [
      f.n[0] * hx + f.u[0] * su * uLen + f.v[0] * sv * vLen,
      f.n[1] * hy + f.u[1] * su * uLen + f.v[1] * sv * vLen,
      f.n[2] * hz + f.u[2] * su * uLen + f.v[2] * sv * vLen,
    ]);
    for (const idx of [0, 1, 2, 0, 2, 3]) {
      const p = c4[idx];
      pushVert(verts, cx, cy, cz, pt, p[0], p[1], p[2], wn, rimMeta, ao, 0.0);
    }
  }

  function appendBoxMesh(verts, pt, cx, cy, cz, isPlywood, cavityCenter, cavityMinAO) {
    for (const f of BOX_FACES) {
      appendSolidFaceQuad(verts, pt, cx, cy, cz, f, isPlywood, cavityCenter, cavityMinAO);
    }
  }

  // Smooth 28-segment 3D Cylindrical Dowel / Perch / Rung / Skewer Mesh
  function appendCylinderMesh(verts, pt, cx, cy, cz) {
    const axis = pt.cylAxis || pt.grain || "x";
    let A, U, V, len, rU, rV;
    if (axis === "x") {
      A = [1, 0, 0]; U = [0, 1, 0]; V = [0, 0, 1];
      len = pt.sx; rU = pt.sy / 2; rV = pt.sz / 2;
    } else if (axis === "y") {
      A = [0, 1, 0]; U = [0, 0, 1]; V = [1, 0, 0];
      len = pt.sy; rU = pt.sz / 2; rV = pt.sx / 2;
    } else {
      A = [0, 0, 1]; U = [1, 0, 0]; V = [0, 1, 0];
      len = pt.sz; rU = pt.sx / 2; rV = pt.sy / 2;
    }

    const halfL = len / 2;
    const rAvg = (rU + rV) * 0.5;
    const segs = 28;

    // Subdivide barrel axially at midpoint so rimMeta = halfL at middle and 0 at both circular ends!
    const bands = [[-halfL, 0, 0.0, halfL], [0, halfL, halfL, 0.0]];
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0);
      const c1 = Math.cos(a1), s1 = Math.sin(a1);

      const wn0 = rotVec(U[0] * c0 + V[0] * s0, U[1] * c0 + V[1] * s0, U[2] * c0 + V[2] * s0, pt.rx, pt.ry, pt.rz);
      const wn1 = rotVec(U[0] * c1 + V[0] * s1, U[1] * c1 + V[1] * s1, U[2] * c1 + V[2] * s1, pt.rx, pt.ry, pt.rz);

      const mkPt = (axPos, c, s) => [
        A[0] * axPos + U[0] * c * rU + V[0] * s * rV,
        A[1] * axPos + U[1] * c * rU + V[1] * s * rV,
        A[2] * axPos + U[2] * c * rU + V[2] * s * rV,
      ];

      for (const [t0, t1, d0, d1] of bands) {
        const p00 = mkPt(t0, c0, s0);
        const p10 = mkPt(t1, c0, s0);
        const p11 = mkPt(t1, c1, s1);
        const p01 = mkPt(t0, c1, s1);

        pushVert(verts, cx, cy, cz, pt, p00[0], p00[1], p00[2], wn0, d0, 1.0, 1.0);
        pushVert(verts, cx, cy, cz, pt, p10[0], p10[1], p10[2], wn0, d1, 1.0, 1.0);
        pushVert(verts, cx, cy, cz, pt, p11[0], p11[1], p11[2], wn1, d1, 1.0, 1.0);

        pushVert(verts, cx, cy, cz, pt, p00[0], p00[1], p00[2], wn0, d0, 1.0, 1.0);
        pushVert(verts, cx, cy, cz, pt, p11[0], p11[1], p11[2], wn1, d1, 1.0, 1.0);
        pushVert(verts, cx, cy, cz, pt, p01[0], p01[1], p01[2], wn1, d0, 1.0, 1.0);
      }

      // Circular End Caps (+halfL and -halfL)
      for (const sign of [-1, 1]) {
        const axPos = sign * halfL;
        const wnCap = rotVec(A[0] * sign, A[1] * sign, A[2] * sign, pt.rx, pt.ry, pt.rz);
        const pc = [A[0] * axPos, A[1] * axPos, A[2] * axPos];
        const pr0 = mkPt(axPos, c0, s0);
        const pr1 = mkPt(axPos, c1, s1);
        if (sign > 0) {
          pushVert(verts, cx, cy, cz, pt, pc[0], pc[1], pc[2], wnCap, rAvg, 1.0, 2.0);
          pushVert(verts, cx, cy, cz, pt, pr0[0], pr0[1], pr0[2], wnCap, 0.0, 1.0, 2.0);
          pushVert(verts, cx, cy, cz, pt, pr1[0], pr1[1], pr1[2], wnCap, 0.0, 1.0, 2.0);
        } else {
          pushVert(verts, cx, cy, cz, pt, pc[0], pc[1], pc[2], wnCap, rAvg, 1.0, 2.0);
          pushVert(verts, cx, cy, cz, pt, pr1[0], pr1[1], pr1[2], wnCap, 0.0, 1.0, 2.0);
          pushVert(verts, cx, cy, cz, pt, pr0[0], pr0[1], pr0[2], wnCap, 0.0, 1.0, 2.0);
        }
      }
    }
  }

  // Exact Perforated Wood Plank Triangulator (circular entrance holes, bowl cutouts & blind Forstner sockets + cylindrical inner bore!)
  function appendPerforatedBoxMesh(verts, pt, cx, cy, cz, isPlywood, cavityCenter, cavityMinAO) {
    const h0 = pt.holes[0];
    let nAxis, uAxis, vAxis, uLen, vLen, tLen;
    if (h0.face === "top") {
      nAxis = [0, 1, 0]; uAxis = [1, 0, 0]; vAxis = [0, 0, -1];
      uLen = pt.sx; vLen = pt.sz; tLen = pt.sy;
    } else if (h0.face === "side") {
      nAxis = [1, 0, 0]; uAxis = [0, 0, -1]; vAxis = [0, 1, 0];
      uLen = pt.sz; vLen = pt.sy; tLen = pt.sx;
    } else {
      nAxis = [0, 0, 1]; uAxis = [1, 0, 0]; vAxis = [0, 1, 0];
      uLen = pt.sx; vLen = pt.sy; tLen = pt.sz;
    }

    const through = !(h0.face === "top" && tLen > 32);
    const boreDepth = through ? tLen : Math.min(tLen - 10, 24);
    const halfT = tLen / 2;

    // 1. Emit non-perforated side faces (and solid bottom face if blind hole)
    for (const f of BOX_FACES) {
      const dot = f.n[0] * nAxis[0] + f.n[1] * nAxis[1] + f.n[2] * nAxis[2];
      if (dot > 0.5) continue; // +nAxis perforated below
      if (dot < -0.5 && through) continue; // -nAxis perforated below
      appendSolidFaceQuad(verts, pt, cx, cy, cz, f, isPlywood, cavityCenter, cavityMinAO);
    }

    // Map & sort holes along uAxis so multi-hole boards partition cleanly into 1-hole cells
    const mappedHoles = pt.holes.map((h) => {
      let hu = 0, hv = 0;
      if (h.face === "top") { hu = h.ox || 0; hv = -(h.oz || 0); }
      else if (h.face === "side") { hu = -(h.oz || 0); hv = h.oy || 0; }
      else { hu = h.ox || 0; hv = h.oy || 0; }
      return { hu, hv, r: h.r };
    }).sort((a, b) => a.hu - b.hu);

    const toLocal = (nPos, u, v) => [
      nAxis[0] * nPos + uAxis[0] * u + vAxis[0] * v,
      nAxis[1] * nPos + uAxis[1] * u + vAxis[1] * v,
      nAxis[2] * nPos + uAxis[2] * u + vAxis[2] * v,
    ];

    const wnFront = rotVec(nAxis[0], nAxis[1], nAxis[2], pt.rx, pt.ry, pt.rz);
    const wnBack = [-wnFront[0], -wnFront[1], -wnFront[2]];
    const [fcPosX, fcPosY, fcPosZ] = rotVec(nAxis[0] * halfT, nAxis[1] * halfT, nAxis[2] * halfT, pt.rx, pt.ry, pt.rz);
    const aoFront = computeFaceAO(wnFront, cx + fcPosX, cy + fcPosY, cz + fcPosZ, cavityCenter, cavityMinAO);
    const aoBack = computeFaceAO(wnBack, cx - fcPosX, cy - fcPosY, cz - fcPosZ, cavityCenter, cavityMinAO);

    // 2. Triangulate +nAxis (and -nAxis if through-hole) around each circular hole
    const v0 = -vLen / 2, v1 = vLen / 2;
    for (let k = 0; k < mappedHoles.length; k++) {
      const mh = mappedHoles[k];
      const u0 = k === 0 ? -uLen / 2 : (mappedHoles[k - 1].hu + mh.hu) / 2;
      const u1 = k === mappedHoles.length - 1 ? uLen / 2 : (mh.hu + mappedHoles[k + 1].hu) / 2;

      const rawAngles = [];
      const N = 32;
      for (let m = 0; m < N; m++) rawAngles.push((m / N) * Math.PI * 2);
      for (const [uc, vc] of [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]) {
        let ang = Math.atan2(vc - mh.hv, uc - mh.hu);
        if (ang < 0) ang += Math.PI * 2;
        rawAngles.push(ang);
      }
      rawAngles.sort((a, b) => a - b);
      const angles = [];
      for (const a of rawAngles) {
        if (angles.length === 0 || a - angles[angles.length - 1] > 1e-4) angles.push(a);
      }
      if (angles.length > 1 && Math.PI * 2 - angles[angles.length - 1] + angles[0] < 1e-4) angles.pop();

      const ringPts = angles.map((ang) => {
        const dx = Math.cos(ang), dy = Math.sin(ang);
        const tx = dx > 1e-6 ? (u1 - mh.hu) / dx : (dx < -1e-6 ? (u0 - mh.hu) / dx : Infinity);
        const ty = dy > 1e-6 ? (v1 - mh.hv) / dy : (dy < -1e-6 ? (v0 - mh.hv) / dy : Infinity);
        const tRect = Math.max(mh.r + 0.5, Math.min(tx, ty));
        return {
          ui: mh.hu + dx * mh.r,
          vi: mh.hv + dy * mh.r,
          uo: mh.hu + dx * tRect,
          vo: mh.hv + dy * tRect,
          outerRimDist: tRect - mh.r,
        };
      });

      for (let m = 0; m < ringPts.length; m++) {
        const cur = ringPts[m];
        const nxt = ringPts[(m + 1) % ringPts.length];

        // Front (+nAxis) face triangles
        const fi0 = toLocal(halfT, cur.ui, cur.vi);
        const fo0 = toLocal(halfT, cur.uo, cur.vo);
        const fo1 = toLocal(halfT, nxt.uo, nxt.vo);
        const fi1 = toLocal(halfT, nxt.ui, nxt.vi);

        pushVert(verts, cx, cy, cz, pt, fi0[0], fi0[1], fi0[2], wnFront, 0.0, aoFront, 0.0);
        pushVert(verts, cx, cy, cz, pt, fo0[0], fo0[1], fo0[2], wnFront, cur.outerRimDist, aoFront, 0.0);
        pushVert(verts, cx, cy, cz, pt, fo1[0], fo1[1], fo1[2], wnFront, nxt.outerRimDist, aoFront, 0.0);

        pushVert(verts, cx, cy, cz, pt, fi0[0], fi0[1], fi0[2], wnFront, 0.0, aoFront, 0.0);
        pushVert(verts, cx, cy, cz, pt, fo1[0], fo1[1], fo1[2], wnFront, nxt.outerRimDist, aoFront, 0.0);
        pushVert(verts, cx, cy, cz, pt, fi1[0], fi1[1], fi1[2], wnFront, 0.0, aoFront, 0.0);

        if (through) {
          const bi0 = toLocal(-halfT, cur.ui, cur.vi);
          const bo0 = toLocal(-halfT, cur.uo, cur.vo);
          const bo1 = toLocal(-halfT, nxt.uo, nxt.vo);
          const bi1 = toLocal(-halfT, nxt.ui, nxt.vi);

          pushVert(verts, cx, cy, cz, pt, bi0[0], bi0[1], bi0[2], wnBack, 0.0, aoBack, 0.0);
          pushVert(verts, cx, cy, cz, pt, bo1[0], bo1[1], bo1[2], wnBack, nxt.outerRimDist, aoBack, 0.0);
          pushVert(verts, cx, cy, cz, pt, bo0[0], bo0[1], bo0[2], wnBack, cur.outerRimDist, aoBack, 0.0);

          pushVert(verts, cx, cy, cz, pt, bi0[0], bi0[1], bi0[2], wnBack, 0.0, aoBack, 0.0);
          pushVert(verts, cx, cy, cz, pt, bi1[0], bi1[1], bi1[2], wnBack, 0.0, aoBack, 0.0);
          pushVert(verts, cx, cy, cz, pt, bo1[0], bo1[1], bo1[2], wnBack, nxt.outerRimDist, aoBack, 0.0);
        }
      }

      // 3. Cylindrical Drilled Bore Tunnel Wall (+ Blind Forstner Bottom Disc if !through)
      const nBot = through ? -halfT : (halfT - boreDepth);
      const nMid = (halfT + nBot) * 0.5;
      const halfBore = (halfT - nBot) * 0.5;
      const boreSign = isPlywood ? -1.0 : 1.0;
      const boreSegs = 32;
      const boreAO = Math.min(0.62, Math.max(0.38, (aoFront + aoBack) * 0.48));

      for (let m = 0; m < boreSegs; m++) {
        const a0 = (m / boreSegs) * Math.PI * 2;
        const a1 = ((m + 1) / boreSegs) * Math.PI * 2;
        const c0 = Math.cos(a0), s0 = Math.sin(a0);
        const c1 = Math.cos(a1), s1 = Math.sin(a1);

        // Inward-pointing radial normals inside the hole tunnel
        const inN0 = rotVec(-(uAxis[0] * c0 + vAxis[0] * s0), -(uAxis[1] * c0 + vAxis[1] * s0), -(uAxis[2] * c0 + vAxis[2] * s0), pt.rx, pt.ry, pt.rz);
        const inN1 = rotVec(-(uAxis[0] * c1 + vAxis[0] * s1), -(uAxis[1] * c1 + vAxis[1] * s1), -(uAxis[2] * c1 + vAxis[2] * s1), pt.rx, pt.ry, pt.rz);

        for (const [zA, zB, dA, dB] of [[halfT, nMid, 0.0, halfBore], [nMid, nBot, halfBore, 0.0]]) {
          const pA0 = toLocal(zA, mh.hu + c0 * mh.r, mh.hv + s0 * mh.r);
          const pB0 = toLocal(zB, mh.hu + c0 * mh.r, mh.hv + s0 * mh.r);
          const pB1 = toLocal(zB, mh.hu + c1 * mh.r, mh.hv + s1 * mh.r);
          const pA1 = toLocal(zA, mh.hu + c1 * mh.r, mh.hv + s1 * mh.r);

          pushVert(verts, cx, cy, cz, pt, pA0[0], pA0[1], pA0[2], inN0, boreSign * Math.max(0.05, dA), boreAO, 1.0);
          pushVert(verts, cx, cy, cz, pt, pB0[0], pB0[1], pB0[2], inN0, boreSign * Math.max(0.05, dB), boreAO, 1.0);
          pushVert(verts, cx, cy, cz, pt, pB1[0], pB1[1], pB1[2], inN1, boreSign * Math.max(0.05, dB), boreAO, 1.0);

          pushVert(verts, cx, cy, cz, pt, pA0[0], pA0[1], pA0[2], inN0, boreSign * Math.max(0.05, dA), boreAO, 1.0);
          pushVert(verts, cx, cy, cz, pt, pB1[0], pB1[1], pB1[2], inN1, boreSign * Math.max(0.05, dB), boreAO, 1.0);
          pushVert(verts, cx, cy, cz, pt, pA1[0], pA1[1], pA1[2], inN1, boreSign * Math.max(0.05, dA), boreAO, 1.0);
        }

        if (!through) {
          const pc = toLocal(nBot, mh.hu, mh.hv);
          const pr0 = toLocal(nBot, mh.hu + c0 * mh.r, mh.hv + s0 * mh.r);
          const pr1 = toLocal(nBot, mh.hu + c1 * mh.r, mh.hv + s1 * mh.r);
          pushVert(verts, cx, cy, cz, pt, pc[0], pc[1], pc[2], wnFront, mh.r, 0.52, 2.0);
          pushVert(verts, cx, cy, cz, pt, pr0[0], pr0[1], pr0[2], wnFront, 0.0, 0.52, 2.0);
          pushVert(verts, cx, cy, cz, pt, pr1[0], pr1[1], pr1[2], wnFront, 0.0, 0.52, 2.0);
        }
      }
    }
  }

  // Helper: intersect ray (hu, hv) + t*(dx, dy) against a CCW convex polygon [[u,v], ...]
  function rayConvexPolyExit(hu, hv, dx, dy, poly) {
    let minT = Infinity;
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i];
      const b = poly[(i + 1) % poly.length];
      const nx = b[1] - a[1];
      const ny = -(b[0] - a[0]);
      const denom = dx * nx + dy * ny;
      if (denom > 1e-6) {
        const t = ((a[0] - hu) * nx + (a[1] - hv) * ny) / denom;
        if (t < minT) minT = t;
      }
    }
    return minT;
  }

  // 5-Sided Pointed Gable Wall Prism (supports both solid hopper gables and perforated gable birdhouse walls!)
  function appendGableWallMesh(verts, pt, cx, cy, cz, isPlywood, cavityCenter, cavityMinAO) {
    const alongZ = pt.cylAxis === "z" || pt.sx < pt.sz * 0.5;
    let nAxis, uAxis, vAxis, uLen, vLen, tLen;
    if (alongZ) {
      nAxis = [1, 0, 0]; uAxis = [0, 0, -1]; vAxis = [0, 1, 0];
      uLen = pt.sz; vLen = pt.sy; tLen = pt.sx;
    } else {
      nAxis = [0, 0, 1]; uAxis = [1, 0, 0]; vAxis = [0, 1, 0];
      uLen = pt.sx; vLen = pt.sy; tLen = pt.sz;
    }

    const halfT = tLen / 2;
    const uHalf = uLen / 2;
    const vBot = -vLen / 2;
    const vPeak = vLen / 2;
    const ef = Math.max(0.22, Math.min(0.95, pt.eaveFrac || 0.72));
    const vSh = vBot + vLen * ef;

    // CCW 5-vertex pentagon in (u, v)
    const poly = [
      [-uHalf, vBot],
      [uHalf, vBot],
      [uHalf, vSh],
      [0, vPeak],
      [-uHalf, vSh],
    ];

    const toLocal = (nPos, u, v) => [
      nAxis[0] * nPos + uAxis[0] * u + vAxis[0] * v,
      nAxis[1] * nPos + uAxis[1] * u + vAxis[1] * v,
      nAxis[2] * nPos + uAxis[2] * u + vAxis[2] * v,
    ];

    const edgeRim = isPlywood ? -999.0 : 999.0;

    // 1. Emit the 5 perimeter edge quads around the pentagon
    for (let i = 0; i < 5; i++) {
      const a = poly[i];
      const b = poly[(i + 1) % 5];
      const edu = b[0] - a[0], edv = b[1] - a[1];
      const elen = Math.hypot(edu, edv) || 1;
      const nu = edv / elen, nv = -edu / elen;
      const ln = [uAxis[0] * nu + vAxis[0] * nv, uAxis[1] * nu + vAxis[1] * nv, uAxis[2] * nu + vAxis[2] * nv];
      const wnEdge = rotVec(ln[0], ln[1], ln[2], pt.rx, pt.ry, pt.rz);

      const p00 = toLocal(halfT, a[0], a[1]);
      const p10 = toLocal(halfT, b[0], b[1]);
      const p11 = toLocal(-halfT, b[0], b[1]);
      const p01 = toLocal(-halfT, a[0], a[1]);

      pushVert(verts, cx, cy, cz, pt, p00[0], p00[1], p00[2], wnEdge, 0.0, 1.0, 1.0);
      pushVert(verts, cx, cy, cz, pt, p10[0], p10[1], p10[2], wnEdge, 0.0, 1.0, 1.0);
      pushVert(verts, cx, cy, cz, pt, p11[0], p11[1], p11[2], wnEdge, 0.0, 1.0, 1.0);

      pushVert(verts, cx, cy, cz, pt, p00[0], p00[1], p00[2], wnEdge, 0.0, 1.0, 1.0);
      pushVert(verts, cx, cy, cz, pt, p11[0], p11[1], p11[2], wnEdge, 0.0, 1.0, 1.0);
      pushVert(verts, cx, cy, cz, pt, p01[0], p01[1], p01[2], wnEdge, 0.0, 1.0, 1.0);
    }

    const wnFront = rotVec(nAxis[0], nAxis[1], nAxis[2], pt.rx, pt.ry, pt.rz);
    const wnBack = [-wnFront[0], -wnFront[1], -wnFront[2]];
    const [fcPosX, fcPosY, fcPosZ] = rotVec(nAxis[0] * halfT, nAxis[1] * halfT, nAxis[2] * halfT, pt.rx, pt.ry, pt.rz);
    const aoFront = computeFaceAO(wnFront, cx + fcPosX, cy + fcPosY, cz + fcPosZ, cavityCenter, cavityMinAO);
    const aoBack = computeFaceAO(wnBack, cx - fcPosX, cy - fcPosY, cz - fcPosZ, cavityCenter, cavityMinAO);

    // Distance from interior point (u,v) to the nearest of the 5 pentagon edges
    const polyDist = (u, v) => {
      let md = Infinity;
      for (let i = 0; i < 5; i++) {
        const a = poly[i], b = poly[(i + 1) % 5];
        const edu = b[0] - a[0], edv = b[1] - a[1];
        const elen = Math.hypot(edu, edv) || 1;
        const nx = edv / elen, ny = -edu / elen;
        const d = (a[0] - u) * nx + (a[1] - v) * ny;
        if (d < md) md = d;
      }
      return Math.max(0, md);
    };

    if (!pt.holes || pt.holes.length === 0) {
      // Solid 5-sided pentagon front & back faces (fan from center [0, (vBot+vSh)/2])
      const cu = 0, cv = (vBot + vSh) * 0.5;
      const cDist = polyDist(cu, cv);
      for (let i = 0; i < 5; i++) {
        const a = poly[i], b = poly[(i + 1) % 5];
        const fc = toLocal(halfT, cu, cv), fa = toLocal(halfT, a[0], a[1]), fb = toLocal(halfT, b[0], b[1]);
        pushVert(verts, cx, cy, cz, pt, fc[0], fc[1], fc[2], wnFront, cDist, aoFront, 1.0);
        pushVert(verts, cx, cy, cz, pt, fa[0], fa[1], fa[2], wnFront, 0.0, aoFront, 1.0);
        pushVert(verts, cx, cy, cz, pt, fb[0], fb[1], fb[2], wnFront, 0.0, aoFront, 1.0);

        const bc = toLocal(-halfT, cu, cv), ba = toLocal(-halfT, a[0], a[1]), bb = toLocal(-halfT, b[0], b[1]);
        pushVert(verts, cx, cy, cz, pt, bc[0], bc[1], bc[2], wnBack, cDist, aoBack, 1.0);
        pushVert(verts, cx, cy, cz, pt, bb[0], bb[1], bb[2], wnBack, 0.0, aoBack, 1.0);
        pushVert(verts, cx, cy, cz, pt, ba[0], ba[1], ba[2], wnBack, 0.0, aoBack, 1.0);
      }
      return;
    }

    // Perforated 5-sided gable wall (e.g. MB-003 starling birdhouse!)
    const h = pt.holes[0];
    const hu = alongZ ? -(h.oz || 0) : (h.ox || 0);
    const hv = h.oy || 0;
    const rawAngles = [];
    for (let m = 0; m < 32; m++) rawAngles.push((m / 32) * Math.PI * 2);
    for (const [uc, vc] of poly) {
      let ang = Math.atan2(vc - hv, uc - hu);
      if (ang < 0) ang += Math.PI * 2;
      rawAngles.push(ang);
    }
    rawAngles.sort((a, b) => a - b);
    const angles = [];
    for (const a of rawAngles) {
      if (angles.length === 0 || a - angles[angles.length - 1] > 1e-4) angles.push(a);
    }
    if (angles.length > 1 && Math.PI * 2 - angles[angles.length - 1] + angles[0] < 1e-4) angles.pop();

    const ringPts = angles.map((ang) => {
      const dx = Math.cos(ang), dy = Math.sin(ang);
      const tPoly = Math.max(h.r + 0.5, rayConvexPolyExit(hu, hv, dx, dy, poly));
      return { ui: hu + dx * h.r, vi: hv + dy * h.r, uo: hu + dx * tPoly, vo: hv + dy * tPoly };
    });

    for (let m = 0; m < ringPts.length; m++) {
      const cur = ringPts[m], nxt = ringPts[(m + 1) % ringPts.length];
      // Midpoint ring so rimMeta = 0 at BOTH the inner hole circle AND the outer pentagon border, peaking in between!
      const mu0 = (cur.ui + cur.uo) * 0.5, mv0 = (cur.vi + cur.vo) * 0.5;
      const mu1 = (nxt.ui + nxt.uo) * 0.5, mv1 = (nxt.vi + nxt.vo) * 0.5;
      const midDist0 = Math.min(Math.hypot(mu0 - hu, mv0 - hv) - h.r, polyDist(mu0, mv0));
      const midDist1 = Math.min(Math.hypot(mu1 - hu, mv1 - hv) - h.r, polyDist(mu1, mv1));

      for (const [rA0, rA1, rB0, rB1, dA0, dA1, dB0, dB1] of [
        [[cur.ui, cur.vi], [nxt.ui, nxt.vi], [mu0, mv0], [mu1, mv1], 0.0, 0.0, midDist0, midDist1],
        [[mu0, mv0], [mu1, mv1], [cur.uo, cur.vo], [nxt.uo, nxt.vo], midDist0, midDist1, 0.0, 0.0],
      ]) {
        const fi0 = toLocal(halfT, rA0[0], rA0[1]), fo0 = toLocal(halfT, rB0[0], rB0[1]);
        const fo1 = toLocal(halfT, rB1[0], rB1[1]), fi1 = toLocal(halfT, rA1[0], rA1[1]);
        pushVert(verts, cx, cy, cz, pt, fi0[0], fi0[1], fi0[2], wnFront, dA0, aoFront, 1.0);
        pushVert(verts, cx, cy, cz, pt, fo0[0], fo0[1], fo0[2], wnFront, dB0, aoFront, 1.0);
        pushVert(verts, cx, cy, cz, pt, fo1[0], fo1[1], fo1[2], wnFront, dB1, aoFront, 1.0);
        pushVert(verts, cx, cy, cz, pt, fi0[0], fi0[1], fi0[2], wnFront, dA0, aoFront, 1.0);
        pushVert(verts, cx, cy, cz, pt, fo1[0], fo1[1], fo1[2], wnFront, dB1, aoFront, 1.0);
        pushVert(verts, cx, cy, cz, pt, fi1[0], fi1[1], fi1[2], wnFront, dA1, aoFront, 1.0);

        const bi0 = toLocal(-halfT, rA0[0], rA0[1]), bo0 = toLocal(-halfT, rB0[0], rB0[1]);
        const bo1 = toLocal(-halfT, rB1[0], rB1[1]), bi1 = toLocal(-halfT, rA1[0], rA1[1]);
        pushVert(verts, cx, cy, cz, pt, bi0[0], bi0[1], bi0[2], wnBack, dA0, aoBack, 1.0);
        pushVert(verts, cx, cy, cz, pt, bo1[0], bo1[1], bo1[2], wnBack, dB1, aoBack, 1.0);
        pushVert(verts, cx, cy, cz, pt, bo0[0], bo0[1], bo0[2], wnBack, dB0, aoBack, 1.0);
        pushVert(verts, cx, cy, cz, pt, bi0[0], bi0[1], bi0[2], wnBack, dA0, aoBack, 1.0);
        pushVert(verts, cx, cy, cz, pt, bi1[0], bi1[1], bi1[2], wnBack, dA1, aoBack, 1.0);
        pushVert(verts, cx, cy, cz, pt, bo1[0], bo1[1], bo1[2], wnBack, dB1, aoBack, 1.0);
      }
    }

    // Cylindrical bore tunnel through the gable wall
    const boreAO = Math.min(0.62, Math.max(0.38, (aoFront + aoBack) * 0.48));
    const boreSign = isPlywood ? -1.0 : 1.0;
    for (let m = 0; m < 32; m++) {
      const a0 = (m / 32) * Math.PI * 2, a1 = ((m + 1) / 32) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      const inN0 = rotVec(-(uAxis[0] * c0 + vAxis[0] * s0), -(uAxis[1] * c0 + vAxis[1] * s0), -(uAxis[2] * c0 + vAxis[2] * s0), pt.rx, pt.ry, pt.rz);
      const inN1 = rotVec(-(uAxis[0] * c1 + vAxis[0] * s1), -(uAxis[1] * c1 + vAxis[1] * s1), -(uAxis[2] * c1 + vAxis[2] * s1), pt.rx, pt.ry, pt.rz);
      for (const [zA, zB, dA, dB] of [[halfT, 0, 0.0, halfT], [0, -halfT, halfT, 0.0]]) {
        const pA0 = toLocal(zA, hu + c0 * h.r, hv + s0 * h.r), pB0 = toLocal(zB, hu + c0 * h.r, hv + s0 * h.r);
        const pB1 = toLocal(zB, hu + c1 * h.r, hv + s1 * h.r), pA1 = toLocal(zA, hu + c1 * h.r, hv + s1 * h.r);
        pushVert(verts, cx, cy, cz, pt, pA0[0], pA0[1], pA0[2], inN0, boreSign * Math.max(0.05, dA), boreAO, 1.0);
        pushVert(verts, cx, cy, cz, pt, pB0[0], pB0[1], pB0[2], inN0, boreSign * Math.max(0.05, dB), boreAO, 1.0);
        pushVert(verts, cx, cy, cz, pt, pB1[0], pB1[1], pB1[2], inN1, boreSign * Math.max(0.05, dB), boreAO, 1.0);
        pushVert(verts, cx, cy, cz, pt, pA0[0], pA0[1], pA0[2], inN0, boreSign * Math.max(0.05, dA), boreAO, 1.0);
        pushVert(verts, cx, cy, cz, pt, pB1[0], pB1[1], pB1[2], inN1, boreSign * Math.max(0.05, dB), boreAO, 1.0);
        pushVert(verts, cx, cy, cz, pt, pA1[0], pA1[1], pA1[2], inN1, boreSign * Math.max(0.05, dA), boreAO, 1.0);
      }
    }
  }

  const HARDWARE_FINISHES = {
    steel: { base: [0.70, 0.74, 0.78], light: [0.95, 0.97, 1.0], metal: 0.92 },
    brass: { base: [0.78, 0.60, 0.24], light: [1.0, 0.90, 0.58], metal: 0.88 },
    black_iron: { base: [0.16, 0.18, 0.21], light: [0.58, 0.62, 0.68], metal: 0.48 },
    rubber: { base: [0.13, 0.14, 0.16], light: [0.34, 0.36, 0.38], metal: 0.10 },
    dowel_wood: { base: [0.70, 0.46, 0.22], light: [0.88, 0.66, 0.40], metal: 0.08 },
  };

  class WoodworkingViewer3D {
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      this.hudCanvas = document.getElementById("canvas-3d-hud");
      this.hudCtx = this.hudCanvas ? this.hudCanvas.getContext("2d") : null;
      // alpha: false prevents HTML premultiplied-alpha whiteout on translucent acrylic panels!
      this.gl = canvas.getContext("webgl", { antialias: true, alpha: false, depth: true });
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
      this.showHardware = true;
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
        aMeta: gl.getAttribLocation(this.woodProg, "aMeta"),
        uVP: gl.getUniformLocation(this.woodProg, "uVP"),
        uPanNdc: gl.getUniformLocation(this.woodProg, "uPanNdc"),
        uCamPos: gl.getUniformLocation(this.woodProg, "uCamPos"),
        uHalfExt: gl.getUniformLocation(this.woodProg, "uHalfExt"),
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

      const arch = this.assembly.project.archetype;
      const isEnclosedBox = ENCLOSED_CAVITY_ARCHETYPES.has(arch);
      const cavityCenter = isEnclosedBox ? [0, dims.h * 0.45, 0] : null;
      const cavityMinAO = isEnclosedBox ? Math.min(1.0, 0.20 + this.explode * 2.8) : 1.0;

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

        if (pt.shape === "cylinder") {
          appendCylinderMesh(partVerts, pt, cx, cy, cz);
        } else if (pt.shape === "gable_wall") {
          appendGableWallMesh(partVerts, pt, cx, cy, cz, isSheet, cavityCenter, cavityMinAO);
        } else if (pt.holes && pt.holes.length > 0) {
          appendPerforatedBoxMesh(partVerts, pt, cx, cy, cz, isSheet, cavityCenter, cavityMinAO);
        } else {
          appendBoxMesh(partVerts, pt, cx, cy, cz, isSheet, cavityCenter, cavityMinAO);
        }

        for (let i = 0; i < partVerts.length; i++) allVerts.push(partVerts[i]);
        const count = partVerts.length / 12;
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

      // Append 3D metallic & rubber hardware meshes (handles, hinges, slides, hooks, anchors, bolts, casters, vise)
      if (this.showHardware && Array.isArray(this.assembly.hardwareVisuals)) {
        const hwExplode = explodeDist * 0.72;
        this.assembly.hardwareVisuals.forEach((hw) => {
          const dx = hw.x;
          const dy = hw.y - dims.h * 0.45;
          const dz = hw.z;
          const dlen = Math.hypot(dx, dy, dz) || 1;
          const cx = hw.x + (this.explode > 0.01 ? (dx / dlen) * hwExplode : 0);
          const cy = hw.y + (this.explode > 0.01 ? (dy / dlen) * hwExplode * 0.5 : 0);
          const cz = hw.z + (this.explode > 0.01 ? (dz / dlen) * hwExplode : 0);

          const start = vertCursor;
          const hwVerts = [];
          if (hw.shape === "cylinder") {
            appendCylinderMesh(hwVerts, hw, cx, cy, cz);
          } else {
            appendBoxMesh(hwVerts, hw, cx, cy, cz, false, null, 1.0);
          }
          for (let i = 0; i < hwVerts.length; i++) allVerts.push(hwVerts[i]);
          const count = hwVerts.length / 12;
          vertCursor += count;

          this.drawBatches.push({
            pt: hw,
            cx, cy, cz,
            isHardware: true,
            finish: hw.finish || "steel",
            start,
            count,
            seed: 0,
            translucent: false,
          });
        });
      }

      const gl = this.gl;
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(allVerts), gl.DYNAMIC_DRAW);

      // Build floor grid + soft layered contact shadow quads in line/shadow buffer
      const gridHalf = Math.ceil((Math.max(dims.w, dims.d) * 0.8) / 100) * 100;
      const step = maxSpan > 1500 ? 200 : maxSpan > 600 ? 100 : 50;
      const isDark = document.documentElement.dataset.theme === "dark";
      const gc = isDark ? [0.45, 0.68, 0.88, 0.11] : [0.35, 0.30, 0.24, 0.12];

      const lineVerts = [];
      for (let g = -gridHalf; g <= gridHalf; g += step) {
        lineVerts.push(g, -0.4, -gridHalf, ...gc, g, -0.4, gridHalf, ...gc);
        lineVerts.push(-gridHalf, -0.4, g, ...gc, gridHalf, -0.4, g, ...gc);
      }
      for (let i = 0; i < guideLines.length; i++) lineVerts.push(guideLines[i]);

      // Soft multi-ring contact shadow triangles on floor y = -0.15
      const shTris = [];
      const addShadowRect = (x0, x1, z0, z1, alpha) => {
        const sc = isDark ? [0.01, 0.02, 0.04, alpha] : [0.16, 0.12, 0.07, alpha];
        const y = -0.15;
        const pts = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]];
        for (const k of [0, 1, 2, 0, 2, 3]) shTris.push(...pts[k], ...sc);
      };
      for (const r of [0.02, 0.06, 0.11]) {
        const p = maxSpan * r;
        addShadowRect(-dims.w / 2 - p, dims.w / 2 + p, -dims.d / 2 - p, dims.d / 2 + p, isDark ? 0.12 : 0.042);
      }
      for (const pt of this.assembly.parts) {
        if (pt.y - pt.sy / 2 <= 10 && !pt.rx && !pt.rz) {
          for (const [m, a] of [[4, 0.15], [14, 0.08], [28, 0.04]]) {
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
      this.lastHardwareBuilt = this.showHardware;
    }

    render() {
      const gl = this.gl;
      if (!gl || !this.assembly) return;

      const isDark = document.documentElement.dataset.theme === "dark";
      if (this.lastExplodeBuilt !== this.explode || this.lastThemeDark !== isDark || this.lastWoodBuilt !== this.woodOverride || this.lastHardwareBuilt !== this.showHardware) {
        this._rebuildMeshes();
      }

      const w = this.cssW, h = this.cssH;
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      if (isDark) gl.clearColor(0.06, 0.10, 0.14, 1.0);
      else gl.clearColor(0.958, 0.942, 0.910, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);

      const dims = this.assembly.dims;
      const maxSpan = Math.max(dims.w, dims.d, dims.h, 120);
      const centerY = dims.h * 0.48;
      // Adapt camera distance to narrow portrait phone viewports so eaves & 3D dims never clip!
      const aspectFit = Math.min(1.0, (w / h) * 1.05);
      const radius = (maxSpan * 2.18) / (aspectFit * Math.max(0.35, this.zoom));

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

      // 2. Draw 3D Wood Parts & Metallic Hardware (Opaque first, then Translucent Acrylic / X-Ray)
      gl.useProgram(this.woodProg);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
      const stride = 48;
      gl.enableVertexAttribArray(this.wLoc.aPos);
      gl.enableVertexAttribArray(this.wLoc.aLocal);
      gl.enableVertexAttribArray(this.wLoc.aNorm);
      gl.enableVertexAttribArray(this.wLoc.aMeta);
      gl.vertexAttribPointer(this.wLoc.aPos, 3, gl.FLOAT, false, stride, 0);
      gl.vertexAttribPointer(this.wLoc.aLocal, 3, gl.FLOAT, false, stride, 12);
      gl.vertexAttribPointer(this.wLoc.aNorm, 3, gl.FLOAT, false, stride, 24);
      gl.vertexAttribPointer(this.wLoc.aMeta, 3, gl.FLOAT, false, stride, 36);

      gl.uniformMatrix4fv(this.wLoc.uVP, false, vpMat);
      gl.uniform2fv(this.wLoc.uPanNdc, panNdc);
      gl.uniform3f(this.wLoc.uCamPos, camX, camY, camZ);
      gl.uniform1f(this.wLoc.uModelH, dims.h);

      const drawBatch = (b, forceAlpha) => {
        if (b.isHardware) {
          const mf = HARDWARE_FINISHES[b.finish] || HARDWARE_FINISHES.steel;
          gl.uniform3f(this.wLoc.uHalfExt, b.pt.sx / 2, b.pt.sy / 2, b.pt.sz / 2);
          gl.uniform3fv(this.wLoc.uWoodBase, mf.base);
          gl.uniform3fv(this.wLoc.uWoodRing, mf.base);
          gl.uniform3fv(this.wLoc.uWoodLight, mf.light);
          gl.uniform1f(this.wLoc.uRingScale, -1.0);
          gl.uniform1f(this.wLoc.uRayStrength, mf.metal);
          gl.uniform1f(this.wLoc.uIsSheet, 0.0);
          gl.uniform1f(this.wLoc.uGrainAxis, 0.0);
          gl.uniform1f(this.wLoc.uSeed, 0.0);
          gl.uniform1f(this.wLoc.uSelected, 0.0);
          gl.uniform1f(this.wLoc.uAlpha, this.xray ? 0.92 : forceAlpha);
          gl.drawArrays(gl.TRIANGLES, b.start, b.count);
          return;
        }
        const sp = (window.WOOD_SPECIES && window.WOOD_SPECIES[b.matKey]) || window.WOOD_SPECIES.oak;
        const cBase = hexToVec3(sp.color);
        const cRing = hexToVec3(sp.ring || sp.endGrain || sp.color);
        const cLight = hexToVec3(sp.light || sp.color);
        const isSel = (this.selectedUid && b.pt.uid === this.selectedUid) ||
                      (!this.selectedUid && this.selectedCode && b.pt.code === this.selectedCode);

        gl.uniform3f(this.wLoc.uHalfExt, b.pt.sx / 2, b.pt.sy / 2, b.pt.sz / 2);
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
        gl.disable(gl.BLEND);
        for (const b of this.drawBatches) {
          if (b.isHardware) drawBatch(b, 1.0);
        }
        gl.enable(gl.BLEND);
        gl.depthMask(false);
        for (const b of this.drawBatches) {
          if (!b.isHardware) drawBatch(b, 0.32);
        }
        gl.depthMask(true);
      } else {
        gl.disable(gl.BLEND);
        for (const b of this.drawBatches) {
          if (!b.translucent) drawBatch(b, 1.0);
        }
        gl.enable(gl.BLEND);
        gl.depthMask(false);
        for (const b of this.drawBatches) {
          if (b.translucent) drawBatch(b, 0.30);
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
        if (b.isHardware) continue;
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
