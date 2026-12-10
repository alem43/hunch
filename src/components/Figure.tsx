import { useEffect, useState, type ReactNode } from 'react';
import { type WikiImage, wikiImage } from '../lib/images';

export type FigState = { status: 'none' } | { status: 'loading' } | { status: 'ready'; imgs: (WikiImage | null)[] };

/** Resolves a question's Wikipedia images; 'none' when there are none or the host blocks them. */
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

interface Props { state: FigState; captions?: string[]; children?: ReactNode; className?: string }

export default function Figure({ state, captions = [], children, className = '' }: Props) {
  if (state.status === 'none') return null;
  if (state.status === 'loading') return <figure className={`fig loading ${className}`} aria-busy="true">{children}</figure>;
  const imgs = state.imgs;
  const pair = imgs.length > 1;
  return (
    <figure className={`fig ${pair ? 'pair' : ''} ${className}`}>
      <div className="fig-frame">
        {imgs.map((img, i) => (
          <div key={i} className="fig-cell">
            {img ? <img src={img.src} alt={img.title} loading="eager" decoding="async" /> : <div className="fig-blank" />}
            {pair && captions[i] && <span className="fig-tag">{captions[i]}</span>}
          </div>
        ))}
        {children}
      </div>
      <figcaption>
        Photo{imgs.filter(Boolean).length > 1 ? 's' : ''}:{' '}
        {imgs.map((img, i) => img && <span key={i}>{i > 0 && imgs[0] ? ', ' : ''}<a href={img.page} target="_blank" rel="noreferrer">{img.title}</a></span>)} · Wikipedia
      </figcaption>
    </figure>
  );
}
