// Lead images from Wikipedia articles, fetched at runtime with the REST summary API.
// Hosts that block outside requests (sandboxed previews) fail fast and the UI shows no image.

export interface WikiImage { src: string; width: number; height: number; page: string; title: string }

const cache = new Map<string, Promise<WikiImage | null>>();
let blocked = false;

function sized(thumb: { source: string; width: number; height: number }, original: { width: number; height: number } | undefined, want = 1280) {
  if (!original || original.width <= thumb.width) return thumb;
  const w = Math.min(want, original.width);
  // Thumbnail URLs look like …/320px-Name.jpg; ask for a larger rendition
  const source = thumb.source.replace(/\/\d+px-/, `/${w}px-`);
  return { source, width: w, height: Math.round((original.height / original.width) * w) };
}

async function fetchOne(title: string): Promise<WikiImage | null> {
  if (blocked) return null;
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 6000);
  try {
    const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`, { signal: ctl.signal });
    if (!res.ok) return null;
    const j = await res.json();
    if (!j.thumbnail) return null;
    const best = sized(j.thumbnail, j.originalimage);
    return { src: best.source, width: best.width, height: best.height, page: j.content_urls?.desktop?.page ?? `https://en.wikipedia.org/wiki/${title}`, title: j.title ?? title.replace(/_/g, ' ') };
  } catch (e) {
    if (e instanceof TypeError) blocked = true; // network or CSP refusal: stop trying
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export function wikiImage(title: string): Promise<WikiImage | null> {
  let p = cache.get(title);
  if (!p) {
    p = fetchOne(title);
    cache.set(title, p);
  }
  return p;
}

/** Warm the cache, including the browser image cache, for upcoming questions. */
export function prefetch(titles: string[]) {
  for (const t of titles) wikiImage(t).then((img) => { if (img) { const i = new Image(); i.src = img.src; } });
}
