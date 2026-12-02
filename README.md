# React Portfolio

🌐 **Live Demo:** [https://thanhng224.github.io/react-portfolio](https://thanhng224.github.io/react-portfolio)

Simple personal portfolio built with React.

## Quick Start

1. Install dependencies

```bash
pnpm install
```

2. Run locally

```bash
pnpm start
```

3. Open http://localhost:3000

Note: `pnpm run dev` does not work here because this project has no `dev` script.

## Scripts

- `pnpm start` - start development server
- `pnpm run build` - create production build
- `pnpm test` - run tests
- `pnpm run deploy` - deploy to GitHub Pages

## CV Update (Important)

This project checks a centralized CV config to decide if CV is fresh.

- If older than ~60 days, the web CV and PDF actions are hidden on the resume page and the home download button is disabled.
- If you update the CV file but forget to update `CV_UPDATE_DATE`, the UI may treat it as outdated and not show it.

When updating CV:

1. Replace the original English PDF in `public/`.
2. Update the web CV in `src/pages/resume/content.en.json` and `src/pages/resume/content.vi.json` to match the new PDF.
3. Set `CV_UPDATE_DATE` in `src/config/cv.js`. Update `CV_FILE_NAME` if the filename changed.

Accepted date formats:

- `YYYY-MM-DD` (example: `2026-03-17`)
- `MM/YYYY` (example: `03/2026`)
- `YYYY/MM` (example: `2026/03`)
- `Mon YYYY` (example: `Mar 2026`)



