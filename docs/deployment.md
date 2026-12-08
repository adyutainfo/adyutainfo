# Build, audit, and deployment

This repository is an Astro static site. The production build is generated in `dist/`.

## Local validation

Use Node.js **22.22.0 or newer** (the minimum is declared in `package.json`).

```bash
npm install
npm test
npm run typecheck
npm run build
npm run preview
```

The build runs content integrity, date, TypeScript, Astro, internal-link, SEO metadata, image-alt, and published-copy checks. A successful build is required before publishing.

## Production settings

The canonical production domain is `https://adyuta.info`. Set this environment variable in the hosting project:

```text
SITE_URL=https://adyuta.info
```

The build also recognizes `VERCEL_PROJECT_PRODUCTION_URL`, but an explicit `SITE_URL` is recommended so canonical URLs, Open Graph metadata, `robots.txt`, and `sitemap.xml` use the intended public domain.

## Deploy with Vercel

1. Import `adyutainfo/adyutainfo` into Vercel and select the `main` branch.
2. Set the project framework preset to **Astro**.
3. Set the install command to `npm install`, build command to `npm run build`, and output directory to `dist`.
4. Add `SITE_URL=https://adyuta.info` to Production environment variables.
5. Deploy and attach `adyuta.info` (and optionally `www.adyuta.info`) in the project Domains settings.
6. Apply the DNS records shown by Vercel at the domain registrar. Wait for DNS verification and automatic HTTPS provisioning.

No hosting credentials or DNS access are stored in this repository, so deployment and domain changes must be completed in the hosting and registrar dashboards.

## Post-deployment smoke test

Check the homepage on desktop and mobile, navigation anchors, WhatsApp and email links, logo/favicon, and the address map link. Then verify:

- `https://adyuta.info/robots.txt`
- `https://adyuta.info/sitemap.xml`
- Canonical and Open Graph URLs use `https://adyuta.info`
- The browser reports a valid HTTPS certificate and no missing assets.
- The deployment's build log shows all validation checks passing.

## Current content boundary

The homepage copy is based on the company details and training catalogue already present in `src/config/site.ts` and `src/content/trainings/`. Please verify the public contact details, current class availability, and exact service scope before announcing the page. No unsupported company history, accreditation claim, customer count, or performance statistic has been added.
