// wereldprik: de kaart op de bol tekenen met de grafische chip (WebGL2). Zo draait en zoomt de bol vloeiend en blijft hij ook
// tijdens het draaien scherp. Kan een toestel dit niet (of alleen traag), dan tekent pagina-bol.js hem zelf, zoals eerst.
// Wordt vóór pagina-bol.js geladen.
/* exported AardeGL -- gebruikt door de andere scripts van deze pagina */
'use strict';
const AardeGL = (() => {
  const HOEK = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;
  // Voor elke pixel terugrekenen naar lengte en breedte en de kleur uit de kaart halen. De kaart is rond: op de naad bij 180°
  // springt u van 1 naar 0. Daarom nemen we van twee tellingen de rustigste, anders zie je daar een streep.
  const KLEUR = `#version 300 es
precision highp float; precision highp sampler2D;
uniform sampler2D kaart; uniform vec2 midden; uniform float R, lon0, sf, cf; out vec4 kl;
const float PI = 3.141592653589793;
vec3 vloeiend(vec2 uv, vec2 maat) {
  vec2 p = uv * maat - 0.5, i = floor(p), f = p - i, g = 1.0 - f;
  vec2 w0 = g * g * g / 6.0, w1 = (4.0 - 6.0 * f * f + 3.0 * f * f * f) / 6.0, w3 = f * f * f / 6.0, w2 = 1.0 - w0 - w1 - w3;
  vec2 s0 = w0 + w1, s1 = w2 + w3, a = (i - 0.5 + w1 / s0) / maat, b = (i + 1.5 + w3 / s1) / maat;
  return (textureLod(kaart, a, 0.0).rgb * s0.x + textureLod(kaart, vec2(b.x, a.y), 0.0).rgb * s1.x) * s0.y
       + (textureLod(kaart, vec2(a.x, b.y), 0.0).rgb * s0.x + textureLod(kaart, b, 0.0).rgb * s1.x) * s1.y;
}
void main() {
  vec2 q = (gl_FragCoord.xy - midden) / R; float r2 = dot(q, q);
  float rand = (1.0 - sqrt(r2)) * R; if (rand < -1.0) discard;
  float z = sqrt(max(0.0, 1.0 - r2));
  float lat = asin(clamp(z * sf + q.y * cf, -1.0, 1.0)), lon = lon0 + atan(q.x, z * cf - q.y * sf);
  float u = lon / (2.0 * PI) + 0.5, v = 0.5 - lat / PI, a = fract(u), b = fract(u + 0.5) - 0.5;
  vec2 da = vec2(dFdx(a), dFdy(a)), db = vec2(dFdx(b), dFdy(b)), d = abs(da.x) + abs(da.y) <= abs(db.x) + abs(db.y) ? da : db;
  vec3 c = textureGrad(kaart, vec2(u, v), vec2(d.x, dFdx(v)), vec2(d.y, dFdy(v))).rgb;
  // ingezoomd is een punt van de foto groter dan een beeldpunt: dan vloeiend mengen, anders zie je blokjes
  vec2 maat = vec2(textureSize(kaart, 0)); float per = maat.x / (2.0 * PI * R);      // punten van de foto per beeldpunt
  if (per < 0.7) c = mix(vloeiend(vec2(u, v), maat), c, smoothstep(0.4, 0.7, per));
  float dekt = clamp(rand + 0.5, 0.0, 1.0); kl = vec4(c * dekt, dekt);
}`;
  // De tegels van OpenStreetMap (pagina-osm.js): gewoon een plaatje op een raster dat al op de goede plek ligt.
  const TEGEL_HOEK = `#version 300 es
in vec2 p; in vec2 uv; out vec2 t; void main() { t = uv; gl_Position = vec4(p, 0.0, 1.0); }`;
  const TEGEL_KLEUR = `#version 300 es
precision highp float; uniform sampler2D kaart; in vec2 t; out vec4 kl; void main() { kl = texture(kaart, t); }`;
  let bolPr = null, tegelPr = null, bolBuf = null, tegelBuf = null, foto = null, beurt = 0;
  let terug = null, cv = null, gl = null, plek = {}, klaar = false, kapot = false, naKapot = null, plaatje = null, wacht = 0;

  function shader(soort, bron) {
    const s = gl.createShader(soort); gl.shaderSource(s, bron); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
    return s;
  }
  /** Rekent de processor het stiekem zelf uit? Dan is de eigen tekenwijze van pagina-bol.js sneller. */
  function nep() {
    if (window.W2_GL_TEST) return false;
    const i = gl.getExtension('WEBGL_debug_renderer_info');
    return !!i && /swiftshader|llvmpipe|software/i.test(String(gl.getParameter(i.UNMASKED_RENDERER_WEBGL)));
  }
  function bouw(hoek, kleur, plekken) {
    const pr = gl.createProgram();
    gl.attachShader(pr, shader(gl.VERTEX_SHADER, hoek)); gl.attachShader(pr, shader(gl.FRAGMENT_SHADER, kleur));
    plekken.forEach((n, i) => gl.bindAttribLocation(pr, i, n)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('programma');
    return pr;
  }
  function programma() {
    beurt++;
    bolPr = bouw(HOEK, KLEUR, ['p']); tegelPr = bouw(TEGEL_HOEK, TEGEL_KLEUR, ['p', 'uv']); plek = {};
    for (const n of ['midden', 'R', 'lon0', 'sf', 'cf']) plek[n] = gl.getUniformLocation(bolPr, n);
    bolBuf = gl.createBuffer(); tegelBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, bolBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  /** Kan dit toestel het (vlot genoeg)? De browsertest zet W2_GL_TEST aan, want daar is geen grafische chip. */
  function kan() {
    if (gl || kapot) return !kapot;
    try {
      cv = document.createElement('canvas'); cv.className = 'aarde'; cv.setAttribute('aria-hidden', 'true');
      gl = cv.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false, failIfMajorPerformanceCaveat: !window.W2_GL_TEST });
      if (!gl || nep()) { kapot = true; gl = null; return false; }
      programma();
      // Android kan de chip even afpakken (andere app ervoor): meestal krijgen we hem meteen terug
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); klaar = false; clearTimeout(wacht); wacht = setTimeout(stuk, 1500); });
      cv.addEventListener('webglcontextrestored', () => { if (kapot) return; clearTimeout(wacht); try { programma(); kaart(plaatje, naKapot).then(goed => { if (goed && terug) terug(); }); } catch (e) { stuk(e); } });
      return true;
    } catch (e) { stuk(e); return false; }
  }
  /** Het lukt niet (meer): de pagina tekent de bol voortaan zelf. */
  function stuk(e) {
    if (kapot) return;
    kapot = true; klaar = false; if (cv) cv.remove();
    if (e && window.W2 && W2.stil) W2.stil(e, 'bol tekenen');
    if (naKapot) naKapot();
  }
  /** De kaart (een geladen plaatje) naar de grafische chip. Geeft false als dat niet lukt. */
  async function kaart(im, bijKapot, bijTerug) {
    if (!kan()) return false;
    if (klaar) return true;
    naKapot = bijKapot; plaatje = im; if (bijTerug) terug = bijTerug;
    try {
      const max = gl.getParameter(gl.MAX_TEXTURE_SIZE), w = Math.min(im.naturalWidth, max), h = Math.round(im.naturalHeight * w / im.naturalWidth);
      let bron = im;
      if (w < im.naturalWidth) { bron = document.createElement('canvas'); bron.width = w; bron.height = h; bron.getContext('2d').drawImage(im, 0, 0, w, h); }
      else if (window.createImageBitmap) bron = await createImageBitmap(im).catch(() => im);
      if (kapot) return false;
      foto = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, foto);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, bron);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      const scherp = gl.getExtension('EXT_texture_filter_anisotropic');
      if (scherp) gl.texParameterf(gl.TEXTURE_2D, scherp.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, gl.getParameter(scherp.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      if (bron.close) bron.close();
      if (gl.isContextLost()) return false;
      if (gl.getError()) throw new Error('kaart te groot voor de grafische chip');
      klaar = true; return true;
    } catch (e) { stuk(e); return false; }
  }
  /** Het doek achter het tekendoek van de bol hangen (er is er één, voor alle rondes). */
  function hang(boven) { if (klaar && cv.nextSibling !== boven) boven.parentNode.insertBefore(cv, boven); }
  function teken(boven, st, R, cx, cy) {
    if (!klaar) return false;
    hang(boven);
    const w = boven.width, h = boven.height, q = st.dpr, f = st.lat * Math.PI / 180;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(bolPr); gl.bindTexture(gl.TEXTURE_2D, foto); gl.disable(gl.BLEND);
    gl.bindBuffer(gl.ARRAY_BUFFER, bolBuf); gl.disableVertexAttribArray(1); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(plek.midden, cx * q, h - cy * q); gl.uniform1f(plek.R, R * q); gl.uniform1f(plek.lon0, st.lon * Math.PI / 180);
    gl.uniform1f(plek.sf, Math.sin(f)); gl.uniform1f(plek.cf, Math.cos(f));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return true;
  }
  /** Een getekende tegel naar de grafische chip. */
  function tegel(doek) {
    if (!klaar || gl.isContextLost()) return null;
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, doek);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    doek.width = doek.height = 0;               // geheugen meteen teruggeven
    return t;
  }
  const tegelWeg = t => { if (gl) gl.deleteTexture(t); };
  /** Tegels over de bol heen, na teken(). Per tegel: het plaatje en de driehoeken [x, y, u, v, …]. */
  function tekenTegels(lijst) {
    gl.useProgram(tegelPr); gl.enable(gl.BLEND); gl.bindBuffer(gl.ARRAY_BUFFER, tegelBuf); gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8);
    for (const { tex, punten } of lijst) {
      gl.bindTexture(gl.TEXTURE_2D, tex); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(punten), gl.STREAM_DRAW);
      gl.drawArrays(gl.TRIANGLES, 0, punten.length / 4);
    }
  }
  return { kaart, teken, tegel, tegelWeg, tekenTegels, get klaar() { return klaar; }, get beurt() { return beurt; } };
})();
