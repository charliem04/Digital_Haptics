/**
 * The site's liquid (site/components/home/liquid) as a still image.
 *
 * Same march shader, same ramp (tuning.json), same look values, but the
 * masses are placed by hand for each composition instead of simulated, and
 * it renders at full output resolution instead of a low-res scene that
 * gets upscaled. build.py inlines the shader from shaders.ts below.
 *
 *   renderLiquid(canvas, {
 *     blobs: [[x, y, z, r, axisX, axisY, axisZ, squash], ...],
 *     time, yaw, pitch, grain
 *   })
 *
 * World units match the site: the visible height at the focal plane is 2
 * (y from -1 to 1), x runs from -aspect to aspect, and z is depth (the
 * camera sits at z = -3.4; larger z is further away, hazier and softer).
 */
(function () {
  const MARCH = __MARCH__;
  const RAMP = __RAMP__;
  const LOOK = __LOOK__;
  const CAMERA_DISTANCE = 3.4;
  const STILL_GRAIN = 0.12;

  const VERT = `
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}`;

  // The site's present pass without the upscale: film grain and dither.
  const PRESENT = `
precision highp float;
uniform sampler2D uScene;
uniform vec2 uPx;      // one output pixel, in uv
uniform float uGrain;
uniform float uGrainSize;
varying vec2 vUv;
float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
void main() {
  // The scene is rendered at 2x: average the four texels under this pixel.
  // That smooths the march's per-pixel sampling pattern, which on the site
  // is hidden by the upscale and heavier grain.
  vec2 q = uPx * 0.25;
  vec3 color = 0.25 * (texture2D(uScene, vUv + vec2(-q.x, -q.y)).rgb + texture2D(uScene, vUv + vec2(q.x, -q.y)).rgb
                     + texture2D(uScene, vUv + vec2(-q.x, q.y)).rgb + texture2D(uScene, vUv + vec2(q.x, q.y)).rgb);
  float luma = dot(color, vec3(0.299, 0.587, 0.114));
  vec2 g = gl_FragCoord.xy / max(uGrainSize, 0.5) + vec2(37.0, 17.0);
  float fine = hash(floor(g)) + hash(floor(g) + 71.7) - 1.0;
  float clump = vnoise(g * 0.42 + 11.0) - 0.5;
  float grain = fine * 0.8 + clump * 1.1;
  float weight = mix(0.62, 1.0, smoothstep(0.03, 0.3, luma)) * mix(1.0, 0.6, smoothstep(0.6, 0.95, luma));
  color += grain * weight * 0.077 * uGrain;
  color += (hash(gl_FragCoord.xy + 3.3) + hash(gl_FragCoord.xy + 9.1) - 1.0) / 255.0;
  gl_FragColor = vec4(color, 1.0);
}`;

  function compile(gl, vs, fs) {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, "position");
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }

  function rampData() {
    const N = 256;
    const data = new Uint8Array(N * 4);
    const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1);
      let s = 0;
      while (s < RAMP.length - 2 && t > RAMP[s + 1].at) s++;
      const lo = RAMP[s], hi = RAMP[s + 1];
      let k = Math.min(1, Math.max(0, (t - lo.at) / (hi.at - lo.at)));
      k = k * k * (3 - 2 * k);
      const a = rgb(lo.color), b = rgb(hi.color);
      for (let c = 0; c < 3; c++) data[i * 4 + c] = Math.round(a[c] + (b[c] - a[c]) * k);
      data[i * 4 + 3] = 255;
    }
    return data;
  }

  window.renderLiquid = function (canvas, cfg) {
    const W = canvas.width, H = canvas.height;
    const gl = canvas.getContext("webgl", { preserveDrawingBuffer: true, antialias: false });
    if (!gl) throw new Error("no WebGL");
    const look = Object.assign({}, LOOK, cfg.look || {});
    const march = compile(gl, VERT, "precision highp float;\n" + MARCH);
    const present = compile(gl, VERT, PRESENT);

    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    // The scene is kept in float, not 8 bits: the dark ground is a long,
    // shallow gradient, and quantizing it before the dither steps it into
    // visible bands once there is little grain to hide them.
    const float =
      gl.getExtension("OES_texture_float") && gl.getExtension("WEBGL_color_buffer_float");
    const tex = (w, h, data, hdr) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      const type = hdr && float ? gl.FLOAT : gl.UNSIGNED_BYTE;
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, type, data);
      // Float textures can't be filtered without another extension, and the
      // scene is read back one texel per pixel anyway.
      const filter = hdr ? gl.NEAREST : gl.LINEAR;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    };
    const ramp = tex(256, 1, rampData());
    const SS = 2;
    const scene = tex(W * SS, H * SS, null, true);
    if (!float) console.warn("no float render target: the ground may band");
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, scene, 0);

    // Camera: the site's, with a fixed yaw and pitch instead of drift.
    const yaw = cfg.yaw || 0, pitch = cfg.pitch || 0;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const fwd = [sy * cp, sp, cy * cp];
    const pos = fwd.map((v) => v * -CAMERA_DISTANCE);
    const right = [cy, 0, -sy];
    const up = [-sy * sp, cp, -cy * sp];

    const spheres = new Float32Array(16 * 4);
    const axes = new Float32Array(16 * 4);
    cfg.blobs.forEach((b, i) => {
      const len = Math.hypot(b[4], b[5], b[6]) || 1;
      spheres.set([b[0], b[1], b[2], b[3]], i * 4);
      axes.set([b[4] / len, b[5] / len, b[6] / len, b[7]], i * 4);
    });

    gl.viewport(0, 0, W * SS, H * SS);
    gl.useProgram(march);
    const u = (n) => gl.getUniformLocation(march, n);
    gl.uniform4fv(u("uBlob"), spheres);
    gl.uniform4fv(u("uAxis"), axes);
    gl.uniform1i(u("uCount"), cfg.blobs.length);
    gl.uniform3fv(u("uCamPos"), pos);
    gl.uniform3fv(u("uCamRight"), right);
    gl.uniform3fv(u("uCamUp"), up);
    gl.uniform3fv(u("uCamFwd"), fwd);
    gl.uniform1f(u("uTan"), 1 / CAMERA_DISTANCE);
    gl.uniform1f(u("uAspect"), W / H);
    gl.uniform1f(u("uSharp"), 3.6 - 2.8 * look.viscosity);
    gl.uniform1f(u("uWarp"), look.warpAmount);
    gl.uniform1f(u("uWarpScale"), look.warpScale);
    gl.uniform1f(u("uTime"), cfg.time || 0);
    gl.uniform1f(u("uRim"), look.rimWidth);
    gl.uniform1f(u("uDof"), look.depthOfField);
    gl.uniform1f(u("uFog"), look.fogAmount);
    gl.uniform1f(u("uFocus"), CAMERA_DISTANCE);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, ramp);
    gl.uniform1i(u("uRamp"), 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    gl.useProgram(present);
    const v = (n) => gl.getUniformLocation(present, n);
    gl.bindTexture(gl.TEXTURE_2D, scene);
    gl.uniform1i(v("uScene"), 0);
    gl.uniform2f(v("uPx"), 1 / W, 1 / H);
    // Stills get much less grain than the moving hero (0.35): on a still
    // frame it reads as texture rather than film.
    gl.uniform1f(v("uGrain"), cfg.grain ?? STILL_GRAIN);
    gl.uniform1f(v("uGrainSize"), cfg.grainSize ?? Math.max(1, W / 1400));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
})();
