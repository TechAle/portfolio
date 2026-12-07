# Portfolio

Sito personale di Alessandro Condello, costruito con React, TypeScript e Vite.
Il repository contiene solo il front-end: le API resteranno nel backend
separato [`home-server`](https://github.com/TechAle/home-server).

## Sviluppo

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Deploy

Ogni push su `main` esegue `.github/workflows/deploy.yml`: build statica e
pubblicazione su GitHub Pages.

- Sito: <https://techale.github.io/portfolio/>
- Base path configurato in `vite.config.ts` (`/portfolio/` in build)
- Pages: **Settings → Pages → Source: GitHub Actions**

Per usare un dominio personalizzato, imposta `base: '/'` in `vite.config.ts` e
configura il dominio nelle impostazioni di Pages.
