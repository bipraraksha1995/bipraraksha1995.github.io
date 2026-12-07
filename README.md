# Bipra Raksha — Portfolio
Responsive, dependency-free HTML/CSS/JavaScript portfolio. No build tooling or external assets required.

## Run
```sh
docker compose up -d --build
```
Open http://localhost:8080. Override with `PORT=8081 docker compose up -d --build`.
Alternatively run `python3 -m http.server 8080` in this directory.

## Customize
Edit `profile` in app.js to add verified email, GitHub, LinkedIn and resume URL. Empty links are hidden. If hosting a local resume, add the PDF and a corresponding COPY instruction in Dockerfile. Edit projects and skills in app.js and career history in index.html. Review all case studies and employer names before publishing. Titles describe functional work rather than verified HR designations. No confidential IPs, credentials, customer names or invented impact metrics are included.

For public deployment, configure HTTPS at your reverse proxy. The Docker setup has not been runtime-tested in this environment.

## V2
Upload all root files and assets directory to your existing GitHub repository. Replace .github/workflows/static.yml with the included version. The portraits are original photos animated using CSS, not a rigged 3D avatar. The lab is simulated and the Q&A is predefined. No backend or build dependencies. Browser and Docker runtime not verified here.

## V3
Technology explorer and local keyword-based assistant. All labs are simulations; Ansible is a demonstration, Kubernetes is lab experience. Existing GitHub Pages workflow is unchanged.

## V4 additions
Cloud globe (schematic latitude/longitude grid), request topology, incident quizzes, on-demand public GitHub repositories, recruiter snapshot and browser speech controls. No live cloud operations. Voice recognition depends on browser support and permission; it may use an online browser service. Print profile is not a verified resume. GitHub API is unauthenticated and rate limited. Existing Pages workflow remains compatible. For Docker, rebuild with the updated nginx.conf. 

## V5
Sticky navigation, bento project cards, hash-based project detail views, About section and Space Grotesk headings (Google Fonts, with local fallback). Upload index.html, style.css and app.js to the existing V4 repository. For Docker also update nginx.conf. Browser testing pending.
