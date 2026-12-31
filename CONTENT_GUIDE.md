# Portfolio content guide

## Edit in the browser

Run `npm run dev` and open the localhost URL Astro prints. The **Edit** buttons appear beside editable content on the development site. Select **Save locally** to write the change to the working copy. The production build and preview have no editing controls.

The overview editor changes the same project title, summary, and metadata wherever they appear. On a case study, use **Edit** beside a heading to work on that section, or use **Edit full case study text** to work on all its Markdown. The editor preserves figures and links represented in that Markdown. A save can be reviewed in Git before release.

## Where to make changes

| Section or feature | Source |
| --- | --- |
| Introduction, name, social links, and site description | `profile` in [site-copy.json](src/data/site-copy.json) |
| Research role and publication | The Macquarie role is in `experience` and its paper is in `publication` in [site-copy.json](src/data/site-copy.json). Entries marked `section: research` appear in Research. |
| Homepage Projects section | Project entries with `featuredOrder` in [src/content/projects/](src/content/projects/). The heading and archive link are in [site-copy.json](src/data/site-copy.json). |
| Full project archive | Markdown entries with the default `projects` section, grouped using [project-categories.ts](src/data/project-categories.ts) and rendered by [the archive page](src/pages/projects/index.astro) |
| Individual case studies | The matching Markdown files, rendered by [CaseStudy.astro](src/components/CaseStudy.astro) on the projects or research route |
| Project previews | Image paths, captions, and alt text in [project-previews.json](src/data/project-previews.json). The preview strips under `public/figures/projects/previews/` are crops of the existing F1, neuron, constellation, penalty, and street-view report figures. |
| Case-study examples | Editable captions and headings in [showcase-copy.json](src/data/showcase-copy.json), with saved experimental output and controls in `src/components/showcase/` |
| Experience and education | `experience`, `education`, and `profile.currentStudy` in [site-copy.json](src/data/site-copy.json) |
| Contact and footer location | `contact`, `profile.email`, and `profile.location` in [site-copy.json](src/data/site-copy.json). The form is in [ContactComposer.astro](src/components/ContactComposer.astro). |
| Résumé | [public/resume.pdf](public/resume.pdf), linked from `profile.links` |
| Navigation and theme selector | [SiteHeader.astro](src/components/SiteHeader.astro) and [global.css](src/styles/global.css). The stored theme is applied on page load by [SiteLayout.astro](src/layouts/SiteLayout.astro). |
| Homepage layout, shared styles, and footer | [src/pages/index.astro](src/pages/index.astro), [global.css](src/styles/global.css), and [SiteLayout.astro](src/layouts/SiteLayout.astro) |

## Add, edit, remove, and feature projects

1. **Add.** Create a Markdown file in `src/content/projects/` and fill in the template below. A lowercase, hyphenated filename such as `example-project.md` gives the page URL `/projects/example-project/`. Within each archive category, featured entries appear first, followed by dated entries newest first. Titles break ties and order undated entries.
2. **Edit.** Update the existing file and keep its filename stable to preserve the URL. The frontmatter supplies the listing and page header. The Markdown body supplies the detail page. Keep the evaluation scope and qualifications with any results you report.
3. **Remove.** Delete the matching Markdown file. The archive, homepage, and sitemap update at the next build. Check `experience` and the other Markdown entries for links to the deleted slug. Remove or update each reference before deploying.
4. **Feature.** Add a positive integer `featuredOrder`. The lowest number appears first. Use distinct numbers for a predictable order. Remove the field to keep the entry in the archive only. Add a preview in [project-previews.json](src/data/project-previews.json) when you have a useful image from the work.
5. **Move to Research.** Set `section: research` to list the case study in Research and serve it under `/research/`. Add a redirect in [astro.config.mjs](astro.config.mjs) when moving a published case study to another section.

### Project Markdown template

Copy the block into a new Markdown file in `src/content/projects/`. The required fields are `title`, `summary`, `field`, and `category`. Use a category ID from [the archive categories](src/data/project-categories.ts). Include a `period` when the project dates are documented. Use quoted `YYYY-MM` values with `end` on or after `start`. Use verified public URLs for repository and evidence links. Level-two headings generate the page’s reading links. [Project schema](src/content.config.ts)

```markdown
---
title: Project name
summary: One sentence describing the project and its technical focus.
field: Machine learning
category: retrieval-and-sequences
# Optional fields
period: { start: '2026-01', end: '2026-04' }
context: Course, lab, or internship context
authors: [Author One, Author Two]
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

For an inline figure, use a `<figure>` with an image, descriptive `alt` text, explicit dimensions, and a `<figcaption>`. Credit saved experimental output and identify illustrative or synthetic figures in the caption. Use a lead figure when it helps readers understand the case study before reading the methods. Store only the public artifact in `public/figures/projects/`. Keep raw inputs and review files local.

For replays, store the smallest data extract needed for playback in `src/data/`. Caption the source and describe how it was transformed, including any cropping, digitization, or reuse of stored outputs. Native video controls should start paused and provide a poster. Include a text equivalent for information conveyed by motion.

The trial replay combines repository probabilities with the team’s presentation, and the RAG answer viewer uses recorded evaluation rows. The F1 sweep uses digitized speed traces from the project report. Its circuit plots, as well as the street-view, microscopy, kick, and constellation figures, are excerpts from the corresponding reports. The LipNet clips use grayscale crops from GRID and predictions rerun through the released checkpoint. The music charts use saved notebook outputs and logged validation values. The computer vision gallery uses outputs saved in the supplied notebooks. Retain source credits and scope when replacing these assets.

## Update research, experience, and education

- **Publication** uses the `publication` object. Copy the title, author order, journal, and volume, article number, and year from the publisher record. Update `url` with the verified DOI or publisher link.
- **Experience** follows the order of the `experience` array. Use one line in `description` for each highlight. Set `project` to the filename without `.md` to link to a case study. The Macquarie entry uses `publication: true` to link to the survey.
- **Education** follows the `education` array. Update the NYU institution, degree, and dates in `profile.currentStudy`. Edit the other entries directly.

## Replace the résumé or change contact details

- Replace `public/resume.pdf` with a PDF reviewed for public release. Keep the same filename to preserve the link. Check visible text, contact details, hyperlinks, and metadata. Keep private source documents outside the repository.
- Change `profile.email` to update the introduction’s Email link, the address shown in Contact, and the recipient in the draft composer. The composer opens a draft through the visitor’s configured email app. Update the address in the public résumé separately if needed.
- Edit `profile.links` for GitHub, LinkedIn, or other public profile URLs. Update `profile.location` for the footer location.

Run `npm run check` and `npm run build`, then open the changed pages in `npm run preview`. Check links, mobile layout, and both themes before deploying.
