const preview = import.meta.env.PREVIEW === '1' || process.env.PREVIEW === '1';

/** Returns an href builder for the page at `pathname`.
 *  Production: clean absolute URLs (/pricing/). Preview: relative .html files. */
export function linker(pathname: string) {
  const segs = pathname.replace(/\.html$/, '').split('/').filter(Boolean);
  if (segs[segs.length - 1] === 'index') segs.pop();
  const depth = Math.max(0, segs.length - 1);
  const up = '../'.repeat(depth);
  return (target: string) => {
    const [path, hash] = target.split('#');
    const h = hash ? '#' + hash : '';
    if (!preview) return '/' + (path ? path + '/' : '') + h;
    return (path ? up + path + '.html' : up + 'index.html') + h;
  };
}
