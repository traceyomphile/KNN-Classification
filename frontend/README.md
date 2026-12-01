# KNN Classification Frontend

The frontend is the React interface for exploring KNN classification experiments, dataset previews, model results, and custom predictions.

## Project Structure

- `src/pages/` — top-level application pages.
- `src/components/` — dashboard, dataset, result, chart, and classification components.
- `src/hooks/` — data-loading and analysis state hooks.
- `src/api/` — typed HTTP communication with the backend.
- `src/services/` — frontend service and data transformation logic.
- `src/types/` — shared TypeScript interfaces.
- `src/styles/` — application layout, component, and responsive styles.
- `public/` — static branding and icon assets.
- `vite.config.ts` — Vite configuration and backend development proxy.

## Responsibilities

- Select built-in datasets or upload CSV/TSV files.
- Preview datasets and their class distributions.
- Configure train/test and maximum-K options.
- Display K-accuracy charts, PCA visualisations, metrics, and confusion matrices.
- Explore nearest neighbours and submit custom feature values for classification.
- Present the complete workflow through animated, responsive interface components.

## Technologies

- React
- TypeScript
- Vite
- Tailwind CSS
- Recharts
- Framer Motion
- Lucide and Phosphor React icons
- ESLint

## Run

From the project root:

```bash
make install-frontend
make frontend
```

The development server is available at http://localhost:5173. Vite proxies `/api` requests to the backend at http://localhost:8000.

## Commands

```bash
npm run dev
npm run build
npm run lint
npm run preview
```
