/* Mokum bij Nacht — samen rijden: de afspraken over berichten (zonder beeld, dus ook in node te testen).
   Wat van een andere telefoon komt is nooit zomaar goed: alles gaat eerst door deze functies. */
export const MAX = 6, SPEL = 'mokum';
export const VERF = ['#e8b51e', '#1f8ad8', '#c2185b', '#3a9a5a', '#8a4ad8', '#e8702a'];
const tal = (v, a, b, anders = 0) => (Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : anders);
export const schoneNaam = n => Array.from(String(n == null ? '' : n)).map(c => (c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127 ? ' ' : c)).join('').replace(/\s+/g, ' ').trim().slice(0, 14) || 'Koerier';
export const schoneKleur = (k, anders) => (/^#[0-9a-f]{6}$/i.test(k) ? k : anders);
const r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;
/** Waar iemand is: [x, z, richting, snelheid, manier (0 scooter, 1 boot, 2 ergens binnen, 3 tot en met 6 een auto), poort, meters tot die poort]. */
export const pakPlek = p => [r1(p.x), r1(p.z), r2(Math.atan2(Math.sin(p.yaw), Math.cos(p.yaw))), r1(p.v), p.m | 0, p.r | 0, Math.round(tal(p.d, 0, 9999, 9999))];
export function leesPlek(l) { if (!Array.isArray(l) || l.length < 5 || ![l[0], l[1], l[2]].every(Number.isFinite)) return null; return { x: tal(l[0], -930, 1800), z: tal(l[1], -2136, 1248), yaw: tal(l[2], -4, 4), v: tal(l[3], -8, 32), m: [0, 1, 2, 3, 4, 5, 6].includes(l[4]) ? l[4] : 0, r: Math.round(tal(l[5], 0, 9)), d: tal(l[6], 0, 9999, 9999) }; }
/** Waar iemand nu ongeveer is, een paar tellen na zijn laatste bericht. */
export const voorspel = (p, s) => { const t = Math.max(0, Math.min(1.1, s)); return [p.x + Math.sin(p.yaw) * p.v * t, p.z + Math.cos(p.yaw) * p.v * t]; };
/** De poorten van een race: drie tot vijf plekken op de kaart, of null als het bericht niet klopt. */
export function leesRace(o) { const p = o && Array.isArray(o.p) ? o.p.filter(q => Array.isArray(q) && q.length === 2 && q.every(Number.isFinite)).slice(0, 5).map(q => [tal(q[0], -930, 1800), tal(q[1], -2136, 1248)]) : [], s = leesPlek(o && o.s); return p.length >= 3 && s ? { p, s } : null; }
/** Je plaats in de race: verder is wie meer poorten had, of dichter bij dezelfde poort is. */
export const plaats = (r, d, anderen) => 1 + anderen.filter(a => a.r > r || a.r === r && a.d < d).length;
export const klok = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')},${Math.floor(s * 10 % 10)}`;
/** De eindstand: [[naam, seconden]] van snel naar traag. */
export const uitslag = l => l.filter(q => Number.isFinite(q[1]) && q[1] > 0).sort((a, b) => a[1] - b[1]);
