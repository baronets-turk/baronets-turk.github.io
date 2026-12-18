(() => {
'use strict';

const FUNCS = {
  sqrt: Math.sqrt, cbrt: Math.cbrt, sin: Math.sin, cos: Math.cos, tan: Math.tan,
  sec: x => 1 / Math.cos(x), csc: x => 1 / Math.sin(x), cosec: x => 1 / Math.sin(x), cot: x => 1 / Math.tan(x),
  arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan, asin: Math.asin, acos: Math.acos, atan: Math.atan,
  sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, ln: Math.log, log: Math.log, exp: Math.exp, abs: Math.abs,
};
const CONSTS = { pi: Math.PI, e: Math.E };
const FN_NAMES = Object.keys(FUNCS).sort((a, b) => b.length - a.length);
const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };

function normalize(src) {
  let s = String(src);
  const eq = s.lastIndexOf('=');
  if (eq >= 0) s = s.slice(eq + 1);
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, m => '^(' + [...m].map(c => SUP[c]).join('') + ')');
  return s.replace(/[−–—]/g, '-').replace(/[·×⋅∙]/g, '*').replace(/÷/g, '/').replace(/\*\*/g, '^')
    .replace(/π/g, 'pi').replace(/[εϵ]/g, 'e').replace(/θ/g, 'θ').replace(/√/g, ' sqrt ').replace(/∛/g, ' cbrt ').trim();
}

function tokenize(src) {
  const s = normalize(src), out = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/[0-9.]/.test(c)) {
      const m = s.slice(i).match(/^(\d+\.?\d*|\.\d+)/);
      if (!m) throw new Error(`I can't read the number near “${s.slice(i, i + 4)}”`);
      out.push({ t: 'num', v: parseFloat(m[1]), s: m[1] }); i += m[1].length; continue;
    }
    if (/[a-zA-Zα-ωΑ-Ω]/.test(c)) {
      const m = s.slice(i).match(/^[a-zA-Zα-ωΑ-Ω]+/)[0];
      let j = 0;
      while (j < m.length) {
        const rest = m.slice(j).toLowerCase();
        const fn = FN_NAMES.find(f => rest.startsWith(f));
        if (fn) { out.push({ t: 'fn', v: fn }); j += fn.length; continue; }
        if (rest.startsWith('pi')) { out.push({ t: 'const', v: 'pi' }); j += 2; continue; }
        const ch = m[j];
        if (ch === 'e') out.push({ t: 'const', v: 'e' });
        else out.push({ t: 'var', v: ch });
        j++;
      }
      i += m.length; continue;
    }
    if ('+-*/^(),'.includes(c)) { out.push({ t: c }); i++; continue; }
    if (c === '[' || c === '{') { out.push({ t: '(' }); i++; continue; }
    if (c === ']' || c === '}') { out.push({ t: ')' }); i++; continue; }
    throw new Error(`I don't know the symbol “${c}”`);
  }
  return out;
}

function parse(src) {
  const toks = tokenize(src);
  if (!toks.length) throw new Error('Type an expression first');
  let p = 0;
  const peek = () => toks[p], take = t => { if (toks[p] && toks[p].t === t) return toks[p++]; return null; };
  const startsFactor = k => k && (k.t === 'num' || k.t === 'var' || k.t === 'const' || k.t === 'fn' || k.t === '(');
  function expr() {
    let a = term();
    for (;;) {
      if (take('+')) a = { op: '+', a, b: term() };
      else if (take('-')) a = { op: '-', a, b: term() };
      else return a;
    }
  }
  function term() {
    let a = unary();
    for (;;) {
      if (take('*')) a = { op: '*', a, b: unary() };
      else if (take('/')) a = { op: '/', a, b: unary() };
      else if (startsFactor(peek())) a = { op: '*', a, b: power(), implicit: true };
      else return a;
    }
  }
  function unary() {
    if (take('-')) return { op: 'neg', a: unary() };
    if (take('+')) return unary();
    return power();
  }
  function power() {
    const base = atom();
    if (take('^')) {
      const e = take('-') ? { op: 'neg', a: powerRHS() } : powerRHS();
      return { op: '^', a: base, b: e };
    }
    return base;
  }
  function powerRHS() { return power(); }
  function atom() {
    const k = toks[p++];
    if (!k) throw new Error('The expression ends too early');
    if (k.t === 'num') return { num: k.v, s: k.s };
    if (k.t === 'var') return { v: k.v };
    if (k.t === 'const') return { c: k.v };
    if (k.t === '(') {
      const e = expr();
      if (!take(')')) throw new Error('A bracket is not closed');
      return e;
    }
    if (k.t === 'fn') {
      let pw = null;
      if (peek() && peek().t === '^') { p++; pw = take('-') ? { op: 'neg', a: atom() } : atom(); }
      let arg;
      if (take('(')) {
        arg = expr();
        if (take(',')) {
          const second = expr();
          if (!take(')')) throw new Error('A bracket is not closed');
          if (k.v === 'log') arg = { op: '/', a: { fn: 'ln', a: second }, b: { fn: 'ln', a: arg } };
          else throw new Error(`${k.v} takes one value`);
          return pw ? { op: '^', a: arg, b: pw } : arg;
        }
        if (!take(')')) throw new Error('A bracket is not closed');
      } else {
        arg = power();
        while (peek() && (peek().t === 'num' || peek().t === 'var' || peek().t === 'const')) arg = { op: '*', a: arg, b: power(), implicit: true };
      }
      const node = { fn: k.v, a: arg };
      return pw ? { op: '^', a: node, b: pw } : node;
    }
    throw new Error(k.t === ')' ? 'There is a closing bracket without an opening one' : `Something is missing before “${k.t}”`);
  }
  const tree = expr();
  if (p < toks.length) throw new Error(toks[p].t === ')' ? 'There is a closing bracket without an opening one' : 'I could not read the end of the expression');
  return tree;
}

function evaluate(n, env) {
  if ('num' in n) return n.num;
  if (n.v) { if (!(n.v in env)) throw new Error('unknown:' + n.v); return env[n.v]; }
  if (n.c) return CONSTS[n.c];
  if (n.fn) return FUNCS[n.fn](evaluate(n.a, env));
  const a = evaluate(n.a, env);
  switch (n.op) {
    case 'neg': return -a;
    case '+': return a + evaluate(n.b, env);
    case '-': return a - evaluate(n.b, env);
    case '*': return a * evaluate(n.b, env);
    case '/': return a / evaluate(n.b, env);
    case '^': return Math.pow(a, evaluate(n.b, env));
  }
  return NaN;
}

function vars(n, set = new Set()) {
  if (!n) return set;
  if (n.v) set.add(n.v);
  vars(n.a, set); vars(n.b, set);
  return set;
}

const PREC = { '+': 1, '-': 1, '*': 2, '/': 2, neg: 3, '^': 4 };
function tex(n, parent = 0, right = false) {
  if ('num' in n) return n.s || String(n.num);
  if (n.v) return n.v;
  if (n.c) return n.c === 'pi' ? '\\pi' : 'e';
  if (n.fn) {
    if (n.fn === 'sqrt') return `\\sqrt{${tex(n.a)}}`;
    if (n.fn === 'cbrt') return `\\sqrt[3]{${tex(n.a)}}`;
    if (n.fn === 'abs') return `\\left|${tex(n.a)}\\right|`;
    const name = ['sin', 'cos', 'tan', 'sec', 'cot', 'sinh', 'cosh', 'tanh', 'ln', 'log', 'exp'].includes(n.fn) ? `\\${n.fn}` : `\\operatorname{${n.fn}}`;
    return `${name}\\left(${tex(n.a)}\\right)`;
  }
  const my = PREC[n.op];
  let s;
  switch (n.op) {
    case 'neg': s = `-${tex(n.a, my)}`; break;
    case '+': s = `${tex(n.a, my)} + ${tex(n.b, my, true)}`; break;
    case '-': s = `${tex(n.a, my)} - ${tex(n.b, my + 0.5, true)}`; break;
    case '/':
      if (n.a.op === 'neg') return wrapIf(`-\\frac{${tex(n.a.a)}}{${tex(n.b)}}`, parent >= 3 || right);
      return wrapIf(`\\frac{${tex(n.a)}}{${tex(n.b)}}`, parent >= 4);
    case '*': {
      const l = tex(n.a, my), r = tex(n.b, my + 0.5, true);
      const numRight = 'num' in n.b || (n.b.op === '^' && 'num' in n.b.a) || n.b.op === 'neg';
      const loose = n.b.fn || r.startsWith('\\left(') || r.startsWith('\\frac') || l.endsWith('\\right)');
      s = numRight ? `${l} \\cdot ${r}` : loose ? `${l}\\,${r}` : `${l}${r}`;
      break;
    }
    case '^': s = `${tex(n.a, 5)}^{${tex(n.b)}}`; break;
  }
  return wrapIf(s, my < parent || (right && my === parent && n.op !== '^'));
}
const wrapIf = (s, c) => c ? `\\left(${s}\\right)` : s;

function rnd(seed) { let x = seed >>> 0 || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 1e9) / 1e9; }; }

/** Compares a typed expression with the expected one by evaluating both at random points. Returns { ok, msg, tex }. */
function check(input, expected, opt = {}) {
  let a;
  try { a = parse(input); } catch (e) { return { ok: false, parseError: true, msg: e.message }; }
  const b = typeof expected === 'number' ? { num: expected } : parse(expected);
  const want = vars(b), got = vars(a);
  if (want.has('C')) opt = Object.assign({ constant: true }, opt);
  const free = opt.constant ? ['C'] : [];
  for (const v of got) if (!want.has(v) && !(opt.vars || []).includes(v) && !free.includes(v)) {
    const list = [...want];
    return { ok: false, msg: list.length ? `Your answer uses ${v}, but the answer only needs ${list.join(', ')}` : `Your answer uses ${v}, but the answer is a plain number`, tex: tex(a) };
  }
  const names = [...new Set([...want, ...got, ...(opt.vars || [])])];
  const lo = opt.lo ?? 0.3, hi = opt.hi ?? 2.7;
  const tol = opt.tol ?? 1e-6;
  const r = rnd(opt.seed || 12345);
  let good = 0, shift = null;
  for (let k = 0; k < 40 && good < 10; k++) {
    const env = {};
    names.forEach(v => { env[v] = free.includes(v) ? 0 : (opt.range && opt.range[v]) ? opt.range[v][0] + r() * (opt.range[v][1] - opt.range[v][0]) : lo + r() * (hi - lo); });
    let x, y;
    try { y = evaluate(b, env); } catch (e) { continue; }
    if (!Number.isFinite(y)) continue;
    try { x = evaluate(a, env); } catch (e) { return { ok: false, msg: 'I could not compute your expression', tex: tex(a) }; }
    if (opt.constant && Number.isFinite(x)) { if (shift === null) shift = x - y; x -= shift; }
    const scale = opt.rel ? Math.abs(y) || 1e-12 : Math.max(1, Math.abs(y));
    if (!Number.isFinite(x) || Math.abs(x - y) > tol * scale) {
      const near = Number.isFinite(x) && Math.abs(x + y) <= tol * scale;
      return { ok: false, msg: near ? 'Close: the sign is wrong' : 'Not equal to the answer', tex: tex(a) };
    }
    good++;
  }
  if (good < 4) return { ok: false, msg: 'I could not test this answer', tex: tex(a) };
  return { ok: true, tex: tex(a) };
}

/** Renders a typed expression as TeX for the live preview; returns null when it does not parse. */
function preview(input) { try { return tex(parse(input)); } catch (e) { return null; } }

const Expr = { parse, evaluate, check, preview, tex, vars };
if (typeof window !== 'undefined') window.Expr = Expr;
if (typeof module !== 'undefined') module.exports = Expr;
if (typeof globalThis !== 'undefined') globalThis.Expr = Expr;
})();
