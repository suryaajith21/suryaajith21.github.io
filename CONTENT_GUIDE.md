# Portfolio content guide

## Where to make changes

| Section or feature | Source |
| --- | --- |
| Introduction, name, social links, and site description | `profile` in [src/data/profile.ts](src/data/profile.ts) |
| Research role and publication | `research` and `publication` in [src/data/profile.ts](src/data/profile.ts) |
| Homepage Projects section | The entries with `featuredOrder` in [src/content/projects/](src/content/projects/). [src/pages/index.astro](src/pages/index.astro) sets the heading and the **View more Projects** link. |
| Full project archive | All Markdown entries in [src/content/projects/](src/content/projects/), listed by [src/pages/projects/index.astro](src/pages/projects/index.astro) |
| Individual project pages | The matching Markdown files, rendered by [src/pages/projects/[id].astro](src/pages/projects/%5Bid%5D.astro) |
| Experience | `experience` in [src/data/profile.ts](src/data/profile.ts) |
| Education | `education` in [src/data/profile.ts](src/data/profile.ts). The NYU entry reads from `profile.currentStudy` in the same file. |
| Contact and footer location | `profile.email` and `profile.location` in [src/data/profile.ts](src/data/profile.ts). The form is in [ContactComposer.astro](src/components/ContactComposer.astro). |
| Résumé | [public/resume.pdf](public/resume.pdf), linked from `profile.links` |
| Navigation and theme selector | [SiteHeader.astro](src/components/SiteHeader.astro) and [global.css](src/styles/global.css). The stored theme is applied on page load by [SiteLayout.astro](src/layouts/SiteLayout.astro). |
| Homepage layout, shared styles, and footer | [src/pages/index.astro](src/pages/index.astro), [global.css](src/styles/global.css), and [SiteLayout.astro](src/layouts/SiteLayout.astro) |

## Add, edit, remove, and feature projects

1. **Add.** Create a Markdown file in `src/content/projects/` and fill in the template below. A lowercase, hyphenated filename such as `example-project.md` gives the page URL `/projects/example-project/`. The archive lists every entry by end month, newest first, with title order as the tie-breaker.
2. **Edit.** Update the existing file and keep its filename stable to preserve the URL. The frontmatter supplies the listing and page header. The Markdown body supplies the detail page. Keep the evaluation scope and qualifications with any results you report.
3. **Remove.** Delete the matching Markdown file. The archive, homepage, and sitemap update at the next build. Check `experience` and the other Markdown entries for links to the deleted slug. Remove or update each reference before deploying.
4. **Feature.** Add a positive integer `featuredOrder`. The lowest number appears first and gets the lead position. Use distinct numbers for a predictable order. Remove the field to keep the entry in the archive only.

### Project Markdown template

Copy the block into a new Markdown file in `src/content/projects/`. Replace the example text and dates. Remove optional lines that do not apply. The required fields are `title`, `summary`, `field`, `start`, and `end`. Dates use quoted `YYYY-MM` values, and `end` must be the same month as or later than `start`. Use a verified public URL for `repository`. [Project schema](src/content.config.ts)

```markdown
---
title: Project name
summary: One sentence describing the project and its technical focus.
field: Machine learning
start: '2026-01'
end: '2026-04'
# Optional fields
context: Course, lab, or internship context
tools: [Python, PyTorch]
repository: https://github.com/your-account/your-repository
featuredOrder: 1
---

## Approach

Describe the problem, what you built, and your individual contribution.

## Evaluation

Describe the evaluation setup and supported results. Include the dataset split,
sample size, and metric qualifiers where applicable.
```

## Update research, experience, and education

- **Research role** uses the `research` object in `src/data/profile.ts`. Edit `institution`, `role`, `period`, and `description`.
- **Publication** uses the `publication` object. Copy the title, author order, journal, and volume, article number, and year from the publisher record. Update `url` with the verified DOI or publisher link.
- **Experience** follows the order of the `experience` array. Add, edit, or remove each record’s `institution`, `role`, `period`, and `description`. To add a project link, set `project` to the filename without `.md`. Omit the property when the role has no associated project page.
- **Education** follows the `education` array. Update the NYU institution, degree, and dates in `profile.currentStudy`. Edit the other entries directly.

## Replace the résumé or change contact details

- Replace `public/resume.pdf` with a PDF reviewed for public release. Keep the same filename to preserve the link. Check visible text, contact details, hyperlinks, and metadata. Keep private source documents outside the repository.
- Change `profile.email` to update the introduction’s Email link, the address shown in Contact, and the recipient in the draft composer. The composer opens a draft through the visitor’s configured email app. Update the address in the public résumé separately if needed.
- Edit `profile.links` for GitHub, LinkedIn, or other public profile URLs. Update `profile.location` for the footer location.

Run `npm run check` and `npm run build`, then open the changed pages in `npm run preview`. Check links, mobile layout, and both themes before deploying.
