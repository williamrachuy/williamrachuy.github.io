/* NOT LOADED: the owner did not like the effect (2026-12-23). Kept for another try: needs a script tag, and crossorigin + data-foil on the pictures (commit 89d318d). */
/* Foil, as at the tables (client/src/ui/foil.ts there): every card of Reflections has a light of its own that never leaves its frame. A card at rest has its streak where chance has put it
   and costs nothing; the card under the mouse is turned in the light, and its large picture shows the same light; a large card nobody points at sways slowly.
   A picture marked data-foil gets a canvas over it, drawn by one WebGL context. Without WebGL, or without leave to read the picture, the picture stays as it is. */
(() => {
const REST = .62; // how bright a card nobody looks at is
const MOST = 6; // cards drawn for the first time in one frame
const still = matchMedia('(prefers-reduced-motion: reduce)');
const foils = new Map(), stale = new Set(); // canvas -> foil; those that look different from what is on their canvas
let hot = null, pause = 0, frame = 0, last = 0;

/* ---------- the drawing ---------- */
const VS = `#version 300 es
in vec2 q; out vec2 uv; void main() { uv = vec2(q.x, 1. - q.y); gl_Position = vec4(q * 2. - 1., 0, 1); }`;
const FS = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D pic; uniform vec2 size, cut, light; uniform float bright;
float hash(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.y * 91.7); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
void main() {
  vec2 in_ = (uv - .5) * cut + .5, last = 1. - max(vec2(.0042), 1.5 / size);
  vec3 c = texture(pic, in_).rgb * step(in_.x, last.x) * step(in_.y, last.y);   // the scans' white last lines (kit.css)
  float lum = dot(c, vec3(.3, .59, .11)), low = min(size.x, size.y);
  vec2 at = uv * size / low, from = light * size / low;           // in widths of an upright card
  vec2 way = normalize(vec2(.86, .51));
  float d = dot(at - from, way) + (lum - .45) * .16 + (noise(at * 5.) - .5) * .05;
  float streak = exp(-d * d * 26.), second = exp(-(d + .72) * (d + .72) * 40.) * .5 + exp(-(d - .72) * (d - .72) * 40.) * .5;
  float wide = exp(-d * d * 3.2);
  vec3 rainbow = clamp(.5 + .62 * cos(6.2832 * (d * 1.25 + vec3(.0, .36, .68))), 0., 1.);
  float flake = .86 + .28 * noise(at * 190.);                     // the grain of the foil
  vec3 shine = (rainbow * (wide * .50 + second * .42 + .05) + vec3(1., .98, .94) * streak * .30) * flake * bright;
  // Light things are metal, dark ones ink: the letters and the black border stay as they are.
  vec2 edge = smoothstep(vec2(0.), vec2(.012), min(at, size / low - at) - .040);
  // The box of rules, on the lower part of every upright card, is to be read: little colour there.
  float read = size.y > size.x ? smoothstep(.555, .60, uv.y) : 0.;
  shine *= smoothstep(.06, .58, lum) * edge.x * edge.y * mix(1., .22, read);
  // What is light already takes on the colour instead of growing white.
  vec3 lit = 1. - (1. - c) * (1. - shine), tinted = c * mix(vec3(1.), .66 + .56 * rainbow, clamp(wide * .55 + second * .4, 0., 1.) * bright * edge.x * edge.y * mix(1., .62, read));
  o = vec4(mix(lit, tinted, smoothstep(.45, .85, lum) * .8), 1);
}`;
let shared;
function open() {
  if (shared !== undefined) return shared;
  shared = null;
  const c = document.createElement('canvas'), gl = c.getContext('webgl2', {alpha:false, antialias:false, powerPreference:'low-power'});
  if (!gl) return null;
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); }
  gl.bindAttribLocation(p, 0, 'q'); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
  gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  c.addEventListener('webglcontextlost', () => { shared = undefined; });
  const at = Object.fromEntries(['size', 'cut', 'light', 'bright'].map(n => [n, gl.getUniformLocation(p, n)]));
  return shared = {c, gl, at, pictures:new Map()};
}
/* the picture as a texture; only the last few are kept: those that move */
function texture({gl, pictures}, img) {
  const key = img.currentSrc, old = pictures.get(key);
  if (old) { pictures.delete(key); pictures.set(key, old); gl.bindTexture(gl.TEXTURE_2D, old); return; }
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); // throws when the picture may not be read
  pictures.set(key, t);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  if (pictures.size > 4) { const [first, tex] = pictures.entries().next().value; gl.deleteTexture(tex); pictures.delete(first); }
}
function draw(f) {
  const {el, img} = f, dpr = Math.min(2, devicePixelRatio || 1), w = Math.round(el.offsetWidth * dpr), h = Math.round(el.offsetHeight * dpr), g = open();
  if (!g || !w || !h) return;
  const {c, gl, at} = g;
  if (c.width < w || c.height < h) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); }
  gl.viewport(0, 0, w, h);
  try { texture(g, img); } catch { drop(f); return; }
  if (el.width !== w || el.height !== h) { el.width = w; el.height = h; }
  const k = Math.max(w / img.naturalWidth, h / img.naturalHeight); // cut like object-fit: cover
  gl.uniform2f(at.size, w, h); gl.uniform2f(at.cut, w / k / img.naturalWidth, h / k / img.naturalHeight); gl.uniform2f(at.light, ...f.now); gl.uniform1f(at.bright, f.bright);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  el.getContext('2d').drawImage(c, 0, c.height - h, w, h, 0, 0, w, h);
}

/* ---------- the light ---------- */
/* where a card's streak lies when nobody moves it: somewhere about the middle, elsewhere on its neighbour */
function restOf(seed) { let h = 7; for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return [.2 + .6 * ((h % 97) / 96), .22 + .4 * ((h % 89) / 88)]; }
function goal(f, t) {
  if (still.matches) return {at:f.rest, bright:f.large ? 1 : REST, moves:false};
  if (hot && (hot.foil === f || (f.large && hot.foil.img.currentSrc === f.img.currentSrc))) return {at:hot.at, bright:1, moves:false};
  if (f.large) return {at:[.5 + .42 * Math.sin(t / 2600), .42 + .2 * Math.sin(t / 3700)], bright:1, moves:true};
  return {at:f.rest, bright:REST, moves:false};
}
function step(now) {
  frame = 0;
  const ease = 1 - Math.exp(-Math.min(.1, (now - last) / 1000) / .09);
  last = now;
  let fresh = 0, more = false, sways = true;
  for (const f of [...stale]) {
    if (!f.seen || !f.img.complete || !f.img.naturalWidth) { stale.delete(f); continue; }
    const to = goal(f, now), first = !f.el.width;
    if (first && ++fresh > MOST) { more = true; continue; }
    if (first && !f.large) { f.now = to.at; f.bright = to.bright; }
    f.now = [f.now[0] + (to.at[0] - f.now[0]) * ease, f.now[1] + (to.at[1] - f.now[1]) * ease];
    f.bright += (to.bright - f.bright) * ease;
    if (!to.moves && Math.abs(f.now[0] - to.at[0]) + Math.abs(f.now[1] - to.at[1]) + Math.abs(f.bright - to.bright) < .004) { f.now = to.at; f.bright = to.bright; stale.delete(f); }
    else more = true;
    if (!to.moves) sways = false;
    draw(f);
  }
  const took = performance.now() - now;
  pause = Math.min(80, Math.max(sways ? 20 : 0, took > 8 ? took * 1.5 : 0)); // the slow sway needs few frames, and a computer without a graphics chip needs time for the rest
  if (more) run();
}
function run() {
  if (frame || document.hidden) return;
  if (performance.now() - last > 200) last = performance.now();
  const go = () => { frame = requestAnimationFrame(step); };
  if (pause) frame = setTimeout(go, pause); else go();
}
function wake(...which) { for (const f of which) if (f && f.seen) stale.add(f); if (stale.size) run(); }
const larges = () => [...foils.values()].filter(f => f.large);

/* ---------- which pictures ---------- */
const io = new IntersectionObserver(list => { for (const e of list) { const f = foils.get(e.target); if (!f) continue; f.seen = e.isIntersecting; if (f.seen) wake(f); else f.el.width = f.el.height = 0; } }, {rootMargin:'80px'}); // out of view it keeps no memory
const ro = new ResizeObserver(list => wake(...list.map(e => foils.get(e.target))));
function drop(f) { io.unobserve(f.el); ro.unobserve(f.el); foils.delete(f.el); stale.delete(f); if (hot && hot.foil === f) hot = null; f.el.remove(); }
function look() {
  for (const f of [...foils.values()]) if (!f.el.isConnected || !f.img.isConnected) drop(f);
  for (const img of document.querySelectorAll('img[data-foil]:not([data-lit])')) {
    img.dataset.lit = '';
    const el = document.createElement('canvas'), large = !!img.closest('.mimg, #peek'), rest = restOf(img.dataset.foil);
    el.className = 'sheen'; el.width = el.height = 0; img.after(el);
    const f = {el, img, large, seen:false, rest, now:hot && large ? hot.at : rest, bright:large ? 1 : REST};
    foils.set(el, f);
    img.addEventListener('load', () => { el.width = el.height = 0; wake(f); });
    io.observe(el); ro.observe(el);
  }
}
new MutationObserver(look).observe(document.body, {childList:true, subtree:true});
look();
/* what is pointed at: a card, or a line of a list whose card is shown beside the mouse */
addEventListener('pointermove', e => {
  if (e.pointerType === 'touch' || still.matches) return;
  const box = e.target.closest && e.target.closest('.card'), f = box ? foils.get(box.querySelector('.sheen')) : undefined, was = hot && hot.foil;
  if (!f) { if (was) { hot = null; wake(was, ...larges()); } return; }
  const r = f.el.getBoundingClientRect();
  hot = {foil:f, at:[(e.clientX - r.left) / (r.width || 1), (e.clientY - r.top) / (r.height || 1)]};
  wake(was, f, ...larges());
}, {passive:true});
document.documentElement.addEventListener('pointerleave', () => { const was = hot && hot.foil; hot = null; wake(was, ...larges()); });
document.addEventListener('visibilitychange', () => wake(...stale));
})();
