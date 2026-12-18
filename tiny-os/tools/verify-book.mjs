const FUTURE = /\b(?:chapters? \d+[a-d]?(?:[–-]\d+[a-d]?)? (?:will|turns?|adds?|brings?)|later we|later chapters?|in a later chapter|next chapter)\b|в (?:следующ\p{L}*|одн\p{L}* из следующих|будущ\p{L}*) глав\p{L}*|позже мы/iu;
const KINDS = ['phone', 'code', 'more'];

/** The OS book's own rules: no words about later chapters (outside quoted code), spoilers are only "On your phone", "Code" or "More detail". */
export default function verifyBook({ selected, files, err, walkStrings, allBlocks }) {
  for (const l of selected) {
    const where = `${files[l.id]} (${l.id})`;
    walkStrings(l, (s, p) => {
      if (!/\.(?:from|code)$/.test(p) && FUTURE.test(s.replace(/<code>[\s\S]*?<\/code>/g, ''))) err(`${where} ${p}`, `talks about later chapters: “${s.match(FUTURE)[0]}”`);
    });
    for (const { b, path } of allBlocks(l.blocks)) if (b.type === 'details' && !KINDS.includes(b.kind)) err(`${where} block ${path} (details)`, `details.kind must be ${KINDS.join(', ')}`);
  }
}
