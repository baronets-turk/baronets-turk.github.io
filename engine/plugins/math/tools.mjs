import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { modulePath } from '../../tools/load.mjs';

const MATH_RE = /\\begin\{(align\*|alignat\*|aligned|equation\*|gather\*)\}[\s\S]*?\\end\{\1\}|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\$[^$]+\$/g;
const unesc = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻', n: 'ⁿ', x: 'ˣ' };
const SYM = { epsilon: 'ε', pi: 'π', theta: 'θ', times: '×', cdot: '·', int: '∫', infty: '∞', pm: '±', le: '≤', ge: '≥', alpha: 'α', omega: 'ω', ldots: '…', dots: '…', sin: 'sin', cos: 'cos', tan: 'tan', log: 'log' };
/** A TeX formula as plain text for page descriptions: \frac{a}{b} → a/b, x^2 → x², \pi → π. */
const plainMath = s => s
  .replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1/$2')
  .replace(/\\(?:text|mathrm|operatorname)\{([^{}]*)\}/g, '$1')
  .replace(/\\sqrt\{([^{}]*)\}/g, '√$1')
  .replace(/\\log_\\epsilon/g, 'ln')
  .replace(/\\([a-zA-Z]+)/g, (m, w) => SYM[w] ?? (/^(left|right|displaystyle|quad|qquad)$/.test(w) ? '' : w))
  .replace(/\^\{?([0-9nx-]+)\}?/g, (m, d) => [...d].map(c => SUP[c] || c).join(''))
  .replace(/\\[,;!]/g, ' ').replace(/[{}]/g, '');

/** The build-time side of the maths plug-in: KaTeX and the answer parser inlined, formula checks, plain-text formulas for page descriptions. */
export default ({ engineDir }) => {
  const require = createRequire(import.meta.url);
  let katex = null, Expr = null;
  const lib = () => {
    if (!katex) katex = require(modulePath('katex'));
    if (!Expr) { require(join(engineDir, 'plugins', 'math', 'expr.js')); Expr = globalThis.Expr; }
    return { katex, Expr };
  };
  /** Reports every formula in `html` that KaTeX cannot render. */
  const checkMath = (err, where, html) => {
    for (const m of String(html).matchAll(MATH_RE)) {
      let src = m[0], display = true;
      if (src[0] === '$') { src = src.slice(1, -1); display = false; }
      else if (src.startsWith('\\(')) { src = src.slice(2, -2); display = false; }
      else if (src.startsWith('\\[')) src = src.slice(2, -2);
      try { lib().katex.renderToString(unesc(src), { displayMode: display, throwOnError: true, strict: 'ignore' }); }
      catch (e) { err(where, `KaTeX: ${e.message.split('\n')[0]} in ${src.slice(0, 80)}`); }
    }
  };
  return {
    types: ['check', 'build'],
    preScripts() {
      const dist = modulePath('katex', 'dist');
      return [readFileSync(join(dist, 'katex.min.js'), 'utf8'), readFileSync(join(engineDir, 'plugins', 'math', 'expr.js'), 'utf8')];
    },
    preStyles() {
      const dist = modulePath('katex', 'dist');
      return [readFileSync(join(dist, 'katex.min.css'), 'utf8').replace(/src:url\(fonts\/([^)]+)\.woff2\) format\("woff2"\)[^;}]*/g, (m, name) =>
        `src:url(data:font/woff2;base64,${readFileSync(join(dist, 'fonts', name + '.woff2')).toString('base64')}) format("woff2")`)];
    },
    strip: s => String(s).replace(MATH_RE, ''),
    plain: s => s.replace(/\$([^$]+)\$/g, (m, x) => plainMath(x)),
    checkMath,
    get Expr() { return lib().Expr; },
    verify({ lessons, glossary, err, walkStrings, allBlocks, selected, files }) {
      for (const k in glossary) walkStrings(glossary[k], s => checkMath(err, `glossary ${k}`, s));
      for (const l of selected) {
        const where = `${files[l.id]} (${l.id})`;
        walkStrings(l, (s, p) => checkMath(err, `${where} ${p}`, s));
        for (const { b, path } of allBlocks(l.blocks)) {
          const bw = `${where} block ${path} (${b.type})`;
          if (b.type === 'check') {
            if (!b.id) err(bw, 'a check needs an id (progress is saved under it)');
            const r = typeof b.answer === 'number' ? { ok: Number.isFinite(b.answer) } : lib().Expr.check(b.answer, b.answer);
            if (!r.ok) err(bw, `answer “${b.answer}” does not check against itself: ${r.msg}`);
          }
          if (b.type === 'build') {
            if (!b.id) err(bw, 'a build needs an id (progress is saved under it)');
            const r = lib().Expr.check(b.answer, b.answer, Object.assign({ tol: 1e-9, rel: true }, b.check || {}));
            if (!r.ok) err(bw, `answer “${b.answer}” does not check against itself: ${r.msg}`);
            const KEYS = ['sqrt', 'sq', 'pow', 'frac', 'left', 'right', 'back'];
            for (const k of b.keys || []) if (!KEYS.includes(k) && k.length !== 1) err(bw, `unknown key “${k}” (use ${KEYS.join(', ')} or one character)`);
          }
        }
      }
    },
  };
};
