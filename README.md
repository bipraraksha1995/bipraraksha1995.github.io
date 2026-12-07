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
