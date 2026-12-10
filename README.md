# Hunch

Daily estimation game in a Hokusai woodblock style. React + TypeScript + Vite.

```bash
npm install
npm run dev        # local dev server
npm run build      # outputs dist/, deploy anywhere static (Netlify, Vercel, GitHub Pages)
node scripts/build-data.mjs   # regenerate public/data/bank.json from the datasets + scripts/facts.mjs
```

- Rename the game: `APP_NAME` in `src/lib/i18n.ts`.
- Photos: each question names a Wikipedia article; `src/lib/images.ts` fetches its lead image at runtime and credits it. Edit the mapping in `scripts/facts.mjs` (`wiki`).
- Add facts: `scripts/facts.mjs`, then rerun the data script.
- Live Wikidata questions (`src/lib/wikidata.ts`) switch on automatically when the page can reach query.wikidata.org, which works on a normal host but not inside sandboxed previews.
