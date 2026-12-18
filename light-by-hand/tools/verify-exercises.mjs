import { join } from 'node:path';
import { createRequire } from 'node:module';
import vm from 'node:vm';

const require = createRequire(import.meta.url);

/** Runs JS learner code with the course runtime in Node ("fast mode": a 48×27 canvas, render computes 4 rows, progressive 1 frame); returns the checks it recorded, its log and its error. */
async function runJS(makeRuntime, b, code, withCheck) {
  const logs = [];
  const rt = makeRuntime({ width: 48, height: 27, fast: true, post: (t, d) => { if (t === 'log') logs.push(d); } });
  const g = Object.assign({}, rt.api, {
    __flush: () => rt.flush(),
    __phase: () => {},
    __checkErr: e => { rt.checks.push({ ok: false, msg: 'check crashed: ' + (e && e.message) }); },
    setTimeout, clearTimeout, console,
  });
  const c = vm.createContext(g);
  let body = (b.prelude ? b.prelude + '\n' : '') + code + '\n;await __flush();\n';
  if (withCheck && b.check) body += 'try {\n' + b.check + '\n;await __flush();\n} catch (__e) { __checkErr(__e); }\n';
  let error = null;
  try {
    const p = vm.runInContext('(async () => {\n' + body + '\n})()', c, { timeout: 20000 });
    await Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timed out after 30 s (fast mode renders only 4 rows and 1 frame; is there an endless loop?)')), 30000))]);
  } catch (e) { error = e; }
  return { checks: rt.checks, logs, error };
}

/** The program Assemble mode builds when `pick(k)` is chosen for every slot k. */
function assembleCode(starter, slots, pick) {
  let s = starter;
  slots.forEach((sl, k) => {
    const ind = (sl.find.match(/^[ \t]*/) || [''])[0];
    s = s.replace(sl.find, () => pick(k).split('\n').map(l => ind + l).join('\n'));
  });
  return s;
}
function checkSlots(err, w, b) {
  if (b.slots === undefined) return false;
  if (!Array.isArray(b.slots) || !b.slots.length) { err(w, 'slots must be a non-empty array'); return false; }
  let pos = 0, ok = true;
  for (const [k, sl] of b.slots.entries()) {
    const at = typeof sl.find === 'string' && sl.find ? b.starter.indexOf(sl.find, pos) : -1;
    if (at < 0) { err(w, `slot ${k + 1}: find text not found in the starter after the previous slot: ${JSON.stringify(sl.find)}`); ok = false; continue; }
    if (b.starter.indexOf(sl.find, at + 1) >= 0) { err(w, `slot ${k + 1}: find text occurs more than once in the starter`); ok = false; }
    pos = at + sl.find.length;
    if (sl.given) { if (!Array.isArray(sl.options) || sl.options.length !== 1) { err(w, `slot ${k + 1}: a given slot has exactly one option`); ok = false; } continue; }
    if (!Array.isArray(sl.options) || sl.options.length < 3 || sl.options.length > 4) { err(w, `slot ${k + 1}: needs 3 or 4 options (first one right)`); ok = false; continue; }
    if (new Set(sl.options.map(o => o.replace(/\s+/g, ''))).size !== sl.options.length) { err(w, `slot ${k + 1}: options repeat`); ok = false; }
    if (sl.options.some(o => /TODO/.test(o))) { err(w, `slot ${k + 1}: an option contains TODO`); ok = false; }
  }
  return ok;
}

/** The book's own verify rules (the engine's `check` hook): lesson fields, formulas, quizzes, and every code exercise — the JS solution passes its check, the starter does not, the right Assemble options pass and every wrong one fails; GLSL exercises have mainImage. */
export default async function verifyExercises({ root, lessons, selected, files, err, warn }) {
  const { makeRuntime } = require(join(root, 'src/runtime.js'));
  const nums = new Set();
  for (const l of lessons) {
    const where = `${files[l.id]} (${l.id})`;
    if (!l.part || !Array.isArray(l.blocks)) err(where, 'lesson needs part and blocks');
    if (nums.has(l.num)) err(where, `duplicate lesson num ${l.num}`);
    nums.add(l.num);
  }
  let ran = 0;
  for (const l of selected) {
    const where = `${files[l.id]} (${l.id})`;
    for (const [i, b] of l.blocks.entries()) {
      const w = `${where} block ${i}${b.id ? ' (' + b.id + ')' : ''}`;
      if (b.type === 'math' && typeof b.formula !== 'string') err(w, 'math needs formula');
      if (b.type === 'quiz' && !b.explain) warn(`${w}: quiz without explain`);
      if (b.type === 'steps' && (!Array.isArray(b.items) || !b.items.length)) err(w, 'steps needs items');
      if (b.type !== 'code') continue;
      if (!b.id) err(w, 'code block needs an id');
      if (typeof b.starter !== 'string') { err(w, 'code block needs starter'); continue; }
      if (!b.optional && typeof b.solution !== 'string') err(w, 'required code block needs a solution');
      const slotsOk = checkSlots(err, w, b);
      if (!b.optional && !b.slots && /TODO/.test(b.starter)) warn(`${w}: no slots: this exercise has no Assemble mode`);
      if (b.lang === 'glsl') {
        for (const k of ['starter', 'solution']) if (b[k] && !/void\s+mainImage\s*\(/.test(b[k])) err(w, `${k} has no mainImage()`);
        continue;
      }
      ran++;
      if (!b.optional && !b.check) warn(`${w}: required JS block without check: it passes on any run without error`);
      if (b.solution) {
        const r = await runJS(makeRuntime, b, b.solution, true);
        if (r.error) err(w, `solution throws: ${r.error.message}`);
        else if (b.check && !r.checks.length) err(w, 'check ran but recorded no expect() calls');
        const bad = r.checks.filter(c => !c.ok);
        if (bad.length) err(w, `solution fails checks: ${bad.map(c => c.msg).join(' | ')}`);
      }
      const r0 = await runJS(makeRuntime, b, b.starter, false);
      if (r0.error && /SyntaxError/.test(r0.error.name || '')) err(w, `starter has a syntax error: ${r0.error.message}`);
      else if (r0.error) warn(`${w}: starter throws when run: ${r0.error.message}`);
      if (b.check && b.solution) {
        const r2 = await runJS(makeRuntime, b, b.starter, true);
        if (!r2.error && r2.checks.length && r2.checks.every(c => c.ok)) warn(`${w}: starter already passes every check`);
      }
      if (slotsOk && b.check) {
        const good = assembleCode(b.starter, b.slots, k => b.slots[k].options[0]);
        const r = await runJS(makeRuntime, b, good, true);
        const bad = r.checks.filter(c => !c.ok);
        if (r.error) err(w, `assembled with the right options it throws: ${r.error.message}`);
        else if (!r.checks.length || bad.length) err(w, `assembled with the right options it fails: ${bad.map(c => c.msg).join(' | ') || 'no checks ran'}`);
        for (const [k, sl] of b.slots.entries()) for (let j = 1; j < sl.options.length; j++) {
          const code = assembleCode(b.starter, b.slots, q => b.slots[q].options[q === k ? j : 0]);
          const rr = await runJS(makeRuntime, b, code, true);
          if (rr.error && /SyntaxError/.test(rr.error.name || '')) err(w, `slot ${k + 1} option ${j + 1} is not valid JS: ${rr.error.message}`);
          else if (!rr.error && rr.checks.length && rr.checks.every(c => c.ok)) err(w, `slot ${k + 1} wrong option ${j + 1} passes every check: ${JSON.stringify(sl.options[j])}`);
        }
      }
    }
  }
  console.log(`Ran ${ran} JS exercises in Node (solutions, starters, Assemble options).`);
}
