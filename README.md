# Rishi Ajith’s portfolio

A static Astro site for Rishi Ajith’s research and engineering work. It uses TypeScript, custom CSS, and Markdown project entries.

## Run locally

Use Node.js 24 LTS and npm. Install the locked dependencies and start the dev server.

```sh
npm ci
npm run dev
```

Open [http://localhost:4321](http://localhost:4321). To review the production build, stop the dev server and run the following commands.

```sh
npm run check
npm run build
npm run preview
```

Review the homepage, archive, individual projects, and résumé. Select the sun for light or the moon for dark in the masthead. The site follows the device preference until you choose a theme.

## Maintain the site

The [content guide](CONTENT_GUIDE.md) maps each section to its source files and includes the project Markdown template. The design and content standards live in [AGENTS.md](AGENTS.md).

To use the Impeccable skill in a fresh checkout, install it for the project and reload Codex. [Impeccable](https://github.com/pbakaus/impeccable)

```sh
npx impeccable install --providers=codex --scope=project
```

## Deploy to GitHub Pages

GitHub Pages uses **GitHub Actions** as its source in **Settings → Pages → Build and deployment**.

1. For routine updates, open a pull request to `main` and review the local production preview. The **Check and build** job validates the project data and builds the static site.
2. Merge the approved changes. The [Portfolio workflow](.github/workflows/pages.yml) builds and deploys `dist/` on pushes to `main`.
3. Check the **Portfolio** run in the Actions tab. Verify the deployed homepage and any changed pages at the [public site](https://suryaajith21.github.io/).

The site uses the root path of this user Pages repository. If the public hostname changes, update `site` in `astro.config.mjs` to keep canonical URLs and the sitemap in sync.
