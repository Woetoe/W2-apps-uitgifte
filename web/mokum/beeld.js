/* Mokum bij Nacht — de afwerking van het beeld: gloed om lampen, bewegingsscherpte bij snelheid, donkere randen, en de lucht als spiegeling in lak.
   Zwakke toestellen slaan dit over (spel.js kiest). */
import * as T from './three.js';
const VS = 'varying vec2 u; void main(){ u = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
export function afwerking(renderer) {
  const kan = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float'), rt = (o = {}) => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false, ...o });
  const vol = rt({ depthBuffer: true, samples: 4 }), a = rt(), b = rt(), c = rt(), d = rt(), driehoek = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), cam = new T.Camera(), sc = new T.Scene(), M = new T.Mesh(driehoek); M.frustumCulled = false; sc.add(M);
  const mat = (fs, un, o = {}) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: un, depthTest: false, depthWrite: false, toneMapped: false, ...o });
  const licht = mat('varying vec2 u; uniform sampler2D t; uniform vec2 p; void main(){ vec3 k = vec3(0.); for (int i = 0; i < 4; i++) { vec2 o = vec2(i % 2 == 0 ? -1. : 1., i < 2 ? -1. : 1.); k += min(texture2D(t, u + o * p).rgb, vec3(6.)); } k *= .25; float l = max(k.r, max(k.g, k.b)); gl_FragColor = vec4(k * smoothstep(.75, 1.7, l), 1.); }', { t: { value: null }, p: { value: new T.Vector2() } });
  const waas = mat('varying vec2 u; uniform sampler2D t; uniform vec2 p; void main(){ vec3 k = texture2D(t, u).rgb * .227; k += (texture2D(t, u + p * 1.385).rgb + texture2D(t, u - p * 1.385).rgb) * .316; k += (texture2D(t, u + p * 3.231).rgb + texture2D(t, u - p * 3.231).rgb) * .0703; gl_FragColor = vec4(k, 1.); }', { t: { value: null }, p: { value: new T.Vector2() } });
  const slot = mat(`varying vec2 u; uniform sampler2D t, g1, g2; uniform float vaart, gloed; uniform vec2 punt; uniform vec3 zon;
    void main(){ vec2 r = u - punt; float s = vaart * smoothstep(.16, .75, length(r * vec2(1., .9)));
      vec3 k = texture2D(t, u).rgb; if (s > .001) { for (int i = 1; i < 7; i++) k += texture2D(t, u - r * s * float(i) / 6.).rgb; k /= 7.; }
      k += (texture2D(g1, u).rgb * .55 + texture2D(g2, u).rgb * .75) * gloed;
      // zonnestralen: vanaf elk punt naar de zon kijken; huizen en bomen ertussen maken de strepen
      if (zon.z > .01) { vec2 d = (zon.xy - u) / 18., q = u; vec3 z = vec3(0.); float w = 1.; for (int i = 0; i < 16; i++) { q += d; z += texture2D(g1, clamp(q, .002, .998)).rgb * w; w *= .93; } k += z * zon.z * .034 * vec3(1., .72, .45); }
      vec2 v = u - .5; k *= 1. - dot(v, v) * .4; gl_FragColor = vec4(k, 1.);
      #include <tonemapping_fragment>
      float l = dot(gl_FragColor.rgb, vec3(.3, .59, .11)); gl_FragColor.rgb = max(vec3(0.), mix(vec3(l), gl_FragColor.rgb, 1.1)); gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * gl_FragColor.rgb * (3. - 2. * gl_FragColor.rgb), .06);
      #include <colorspace_fragment>
    }`, { t: { value: vol.texture }, g1: { value: b.texture }, g2: { value: d.texture }, vaart: { value: 0 }, gloed: { value: .5 }, zon: { value: new T.Vector3() }, punt: { value: new T.Vector2(.5, .55) } }, { toneMapped: true });
  const doe = (m, naar) => { M.material = m; renderer.setRenderTarget(naar); renderer.render(sc, cam); };
  return {
    kan, slot, maat(w, h) { vol.setSize(w, h); const f = Math.min(1, 480 / Math.max(w, h)), W = Math.max(8, Math.round(w * f)), H = Math.max(8, Math.round(h * f)); a.setSize(W, H); b.setSize(W, H); c.setSize(W >> 2, H >> 2); d.setSize(W >> 2, H >> 2); },
    teken(scene, camera, vaart, gloed, zon = [0, 0, 0]) {
      const sm = renderer.shadowMap.needsUpdate; renderer.setRenderTarget(vol); renderer.shadowMap.needsUpdate = sm; renderer.render(scene, camera);
      const U = licht.uniforms, V = waas.uniforms; U.t.value = vol.texture; U.p.value.set(.7 / a.width, .7 / a.height); doe(licht, a); V.t.value = a.texture; V.p.value.set(1 / a.width, 0); doe(waas, b); V.t.value = b.texture; V.p.value.set(0, 1 / a.height); doe(waas, a); U.t.value = a.texture; U.p.value.set(.5 / c.width, .5 / c.height);
      V.t.value = a.texture; V.p.value.set(1 / c.width, 0); doe(waas, c); V.t.value = c.texture; V.p.value.set(0, 1 / c.height); doe(waas, d); V.t.value = d.texture; V.p.value.set(1.6 / c.width, 1.6 / c.height); doe(waas, c);
      slot.uniforms.g1.value = a.texture; slot.uniforms.g2.value = c.texture; slot.uniforms.vaart.value = vaart; slot.uniforms.gloed.value = gloed; slot.uniforms.zon.value.set(...zon); doe(slot, null);
    }
  };
}
/** Maakt van de lucht een spiegelplaat voor lak en chroom. */
export function luchtspiegel(renderer, lucht) { const p = new T.PMREMGenerator(renderer), s = new T.Scene(); let oud = null; const m = new T.Mesh(lucht.geometry, lucht.material); m.scale.setScalar(.1); s.add(m); return () => { const n = p.fromScene(s, .02, .1, 200); if (oud) oud.dispose(); oud = n; return n.texture; }; }
