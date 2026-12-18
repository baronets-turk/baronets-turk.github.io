const DIFFERENCE = /\b(?:by|на)\s+(?:about |around |roughly |примерно |около )?\d[\d–.,]*\s*°C|\d\s*°C\s+(?:hotter|colder|warmer|cooler|higher|lower|more|less|выше|ниже|горячее|холоднее|больше|меньше)(?![\p{L}])/u;
const text = s => s.replace(/<[^>]+>/g, ' ').replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, '$1').replace(/ /g, ' ');
const numbers = s => (text(s).match(/\d+(?:[.,]\d+)?/g) || []).map(d => d.replace(',', '.')).sort();
const list = (s, re) => [...s.matchAll(re)].map(m => m[1]);
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

/** The metal book's own rules: in every English/Russian pair the same numbers, footnotes, links and element ids; no temperature difference written as "N °C"; widget strings with the same keys in both languages. */
export default function verifyBook({ selected, files, err }) {
  const pairs = (o, path, fn) => {
    if (!o || typeof o !== 'object') return;
    if (typeof o.en === 'string' && typeof o.ru === 'string') return fn(o.en, o.ru, path);
    for (const k in o) if (typeof o[k] !== 'function') pairs(o[k], `${path}.${k}`, fn);
  };
  for (const l of selected) {
    const where = `${files[l.id]} (${l.id})`;
    pairs(l.blocks, 'blocks', (en, ru, path) => {
      const w = `${where} ${path}`;
      for (const [lang, s] of [['en', en], ['ru', ru]]) {
        const m = text(s).match(DIFFERENCE);
        if (m) err(w, `${lang}: temperature difference written with °C (the Fahrenheit tooltip would be wrong, use words): “${m[0]}”`);
      }
      const ne = numbers(en), nr = numbers(ru);
      if (!/class="widget/.test(en) && !same(ne, nr)) err(w, `numbers differ: en ${ne.join(' ')} / ru ${nr.join(' ')}: “${text(en).trim().slice(0, 60)}”`);
      for (const [label, re] of [['footnotes', /class="fn" href="([^"]+)"/g], ['links', /href="(https?:[^"]+)"/g], ['ids', / id="([^"]+)"/g]]) {
        const a = list(en, re), b = list(ru, re);
        if (!same(a, b)) err(w, `${label} differ: en ${a.join(' ')} / ru ${b.join(' ')}`);
      }
    });
    if (l.strings) {
      const a = Object.keys(l.strings.en || {}).sort(), b = Object.keys(l.strings.ru || {}).sort();
      if (!same(a, b)) err(where, `widget strings differ: only en ${a.filter(k => !b.includes(k)).join(' ')}, only ru ${b.filter(k => !a.includes(k)).join(' ')}`);
    }
  }
}
