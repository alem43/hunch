import { useEffect, useState, type ReactNode } from 'react';
import { type WikiImage, wikiImage } from '../lib/images';

export type FigState = { status: 'none' } | { status: 'loading' } | { status: 'ready'; imgs: (WikiImage | null)[] };

/** Resolves Wikipedia lead images; 'none' when there are none or the host blocks them. */
export function useWikiImages(titles: string[]): FigState {
  const key = titles.join('|');
  const [state, setState] = useState<{ key: string; s: FigState }>({ key: '', s: { status: 'loading' } });
  useEffect(() => {
    if (!key) return;
    let live = true;
    Promise.all(key.split('|').map(wikiImage)).then((imgs) => {
      if (live) setState({ key, s: imgs.some(Boolean) ? { status: 'ready', imgs } : { status: 'none' } });
    });
    return () => { live = false; };
  }, [key]);
  if (!key) return { status: 'none' };
  return state.key === key ? state.s : { status: 'loading' };
}

interface Props { state: FigState; captions?: string[]; children?: ReactNode }

/** Edge-to-edge photo (or a pair side by side) with a small credit chip. */
export default function Figure({ state, captions = [], children }: Props) {
  if (state.status === 'none') return null;
  if (state.status === 'loading') return <figure className="fig loading" aria-busy="true">{children}</figure>;
  const imgs = state.imgs;
  const credits = imgs.filter((x): x is WikiImage => !!x);
  return (
    <figure className={`fig${imgs.length > 1 ? ' pair' : ''}`}>
      {imgs.map((img, i) => (
        <div key={i} className="fig-cell">
          {img ? <img src={img.src} alt={img.title} decoding="async" /> : <div className="fig-blank" />}
          {imgs.length > 1 && captions[i] && <span className="fig-tag">{captions[i]}</span>}
        </div>
      ))}
      {children}
      <figcaption>
        {credits.map((c, i) => <span key={i}>{i > 0 ? ' · ' : ''}<a href={c.page} target="_blank" rel="noreferrer">{c.title}</a></span>)} · Wikipedia
      </figcaption>
    </figure>
  );
}
