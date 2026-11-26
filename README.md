# binodshresthaa.com.np

My personal portfolio site. I'm a backend engineer (Python, Django, DRF, Celery, PostgreSQL, AWS),
currently doing a full-time MRes in AI in London and open to part-time remote work.

Live at **https://binodshresthaa.com.np**

## What's in here

```
index.html          page markup
css/style.css       all styles
js/data.js          content: projects, diagrams, jobs, skills, links
js/diagram.js       small SVG renderer that draws and animates the system diagrams
js/main.js          page setup: tabs, timeline, skill filter, progress ring, time-zone overlap
assets/img/         photo, map image, favicon
CNAME               custom domain for GitHub Pages
```

No framework and no build step. Open `index.html` in a browser to run it locally.

## Updating content

Most changes only touch `js/data.js`:

- Add a project: add an entry to `SYSTEMS` with its boxes, edges and flows.
- Add a job: add an entry to `JOBS`.
- Add GitHub or LinkedIn: fill in `SITE.github` and `SITE.linkedin`.

## Deploying

Hosted on GitHub Pages from the `main` branch (root folder). Push to `main` and the site updates
in a minute or two.
