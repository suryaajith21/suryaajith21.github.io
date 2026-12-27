# Portfolio maintenance

## Purpose and design

- Help recruiters and researchers assess Rishi Ajith’s work in machine learning and AI. Put the contribution, methods, and evidence within easy reach.
- Keep the introduction as a single text column in a restrained academic editorial style. Pair a serif display face with readable sans-serif prose, generous margins, and thin rules.
- Use the existing green-tinted paper and charcoal palettes. Give the sticky masthead a distinct green tone and keep the content margins aligned across the full-width section backgrounds.
- Reserve the pixel typeface for the navigation and homepage section headings. Carry the RA monogram’s stepped corners into the section headings and keep the project entries in their editorial layout. Use figures when they explain a method or show a verified result. Include alt text and a meaningful caption.
- Preserve the two-icon theme selector, first-visit system preference, saved explicit choice, visible focus, and a clear reading order at narrow widths.
- Keep the email address visible and clickable. Use the contact composer to prefill a draft in the visitor’s email application.
- Prefer static Astro and custom CSS. Keep JavaScript limited to behavior that needs it and keep fonts local.

## Content accuracy

- Use Rishi’s supplied résumé and subsequent approved updates for personal claims. Use publisher metadata to verify citations and original sources to verify public links.
- Preserve roles, author order, publication status, dates, attribution, dataset splits, evaluation scope, and qualifiers on metrics. Describe individual contributions only when supported.
- Omit absent details. Review each outbound URL and keep links to project repositories or demos only when confirmed public.
- Review the public résumé PDF for contact details, hidden content, and metadata before replacing it. Keep private sources, credentials, local configuration, and generated previews out of release commits.

## Workflow

- Follow [CONTENT_GUIDE.md](CONTENT_GUIDE.md) for project Markdown, featured ordering, and profile updates.
- Run `npm run check` and `npm run build`. Use the production preview to review the homepage, archive, changed project pages, and résumé. Check desktop and mobile in both themes, including keyboard navigation.
- Use Impeccable when available to review hierarchy, typography, responsiveness, and accessibility. Install it locally according to the README.
- Review routine releases through a pull request and merge approved changes into `main`. The GitHub Pages workflow publishes the static build to `https://suryaajith21.github.io/`.
