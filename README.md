# gitfolio

A personal website template for GitHub Pages, focused on **education** and **projects**.
Plain HTML/CSS/JS, so there is no build step and no dependencies.

**Features**

- **Pages, not one long scroll.** The home page fits on one screen. Every other section is its own page with its own link, and pages scroll as they grow.
  - `#/` is the home page: intro, short bio, 1–2 highlighted projects and an index of the other pages
  - `#/education`, `#/projects` and so on, one per entry in `pages`
  - `#/projects/<slug>` is a page for a single project
  - `#/projects?tag=web` opens the projects page with a tag filter applied
- Editorial "lab notebook" design: serif display type, mono annotations, faint grid and one accent color
- Light/dark themes that follow the system setting, with a toggle that is remembered
- Generated cover art for projects that have no image
- ⌘K / Ctrl+K / `/` command menu for jumping to any page, project or link
- Breadcrumbs and previous/next links on every inner page; nav tabs scroll sideways on phones
- Respects `prefers-reduced-motion`; keyboard and screen-reader friendly

## Structure

```
index.html            page shell (rarely edited)
data/site.js          ← ALL your content lives here
assets/css/style.css  design tokens + styles
assets/js/app.js      renderer + hash router
assets/img/           your photos / project screenshots
.nojekyll             tells GitHub Pages to serve files as-is
```

## Editing content

Open `data/site.js`. Everything is documented inline.

- **`profile`**: name, role, tagline, rotating status, photo, résumé, links and interests.
- **`home`**: the bio and quick facts on the landing page. `highlights` lists the slugs of the 1–2 projects shown there.
- **`pages`**: one tab per entry, in order. Each has an `id` (its URL), a `title` and a `type`:

| type        | use it for                          | item fields |
|-------------|-------------------------------------|-------------|
| `education` | Degrees                             | `school, degree, field, start, end, location, gpa, advisor, summary, highlights[], courses[]` |
| `projects`  | Project grid + one page per project | `slug, title, year, status, role, featured, summary, description, tags[], stack[], image, images[], links[{label,url}]` |
| `timeline`  | Experience, research, teaching…     | `title, org, url, start, end, body, tags[]` |
| `list`      | Publications, awards, talks…        | `year, title, meta, url` |
| `contact`   | Contact page                        | `body` |
| `about`     | A longer bio page, if you want one  | `body, facts[{k,v}]` |

Optional on any page:
- `intro`: a paragraph under the title
- `digest`: the one-line summary shown in the home page index
- `nav: false`: hides the page from the tabs (it's still reachable by its link)

**Add a project:** copy one object in the projects page's `items` and edit it. `featured: true` makes it a full-width card.
Put screenshots in `assets/img/` and point `image` (the cover) or `images` (a gallery on the project page) at them.

**Add a page:** add an object to `pages`, for example `{ id: "teaching", type: "timeline", title: "Teaching", items: [...] }`.
The same type can be used more than once.

**Add a new page type:** add a function to `RENDERERS` in `assets/js/app.js`. It receives the page object and returns HTML.

**Change the look:** set `meta.accent` in `site.js`, or edit the color and font tokens at the top of `style.css`.

> Fields marked `(html)` in `site.js` are inserted as HTML, so you can use links and emphasis there. Everything else is escaped.

## Preview locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

(Opening `index.html` directly also works.)

## Deploy to GitHub Pages

1. Push to GitHub.
2. Go to **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, then `main` / `/ (root)`.
3. For a site at `https://<username>.github.io`, name the repository `<username>.github.io`.
