# Bipra Raksha Portfolio

Static portfolio with engineering case studies, career history, and browser-based simulations. The site uses Google Fonts with local fallbacks and requires no build step.

## Preview

From this directory, run:

```sh
python -m http.server 8080
```

Open http://localhost:8080. You can also open index.html directly to preview the homepage.

## Customize

Set the email, phone, LinkedIn, and résumé URL in the profile object in app.js. Blank fields stay hidden. For a local résumé on Docker, place the PDF in assets and use its relative path. Project and skills content is in app.js, and career history is in index.html.

## Deploy

For GitHub Pages, copy the contents of this directory into the existing site repository, including assets and .github/workflows/static.yml.

For Docker, run:

```sh
docker compose up -d --build
```

Open http://localhost:8080, or set PORT to override the host port.

The lab runs simulations in the browser. GitHub repository loading uses the public GitHub API on demand. Voice features depend on browser support and permission.
