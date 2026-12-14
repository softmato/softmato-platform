/** The bullet lines of a Markdown section, each continuation joined to its bullet. */
export function listItems(body: string): string[] {
  const items: string[] = [];
  for (const line of body.split('\n')) {
    const bullet = /^\s*[-*]\s+(.*)$/.exec(line);
    if (bullet) items.push(bullet[1]!.trim());
    else if (line.trim() && items.length)
      items[items.length - 1] += ` ${line.trim()}`;
  }
  return items;
}

/** `**Lead.** rest` → the bold lead and the rest; no lead → all rest. */
export function splitLead(item: string): { lead: string; rest: string } {
  const m = /^\*\*(.+?)\*\*\s*(.*)$/.exec(item);
  return m ? { lead: m[1]!, rest: m[2]! } : { lead: '', rest: item };
}

/** `### Question` blocks with their answers, in order. */
export function qaPairs(body: string): { q: string; a: string }[] {
  return body
    .split(/^###\s+/m)
    .slice(1)
    .map((block) => {
      const [q = '', ...rest] = block.split('\n');
      return { q: q.trim(), a: rest.join(' ').replace(/\s+/g, ' ').trim() };
    });
}
