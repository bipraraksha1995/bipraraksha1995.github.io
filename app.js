const projects = [["Multi-tenant dashboard builder", "Observability", "Grafana, Kafka, InfluxDB, RBAC", "Built a proof of concept for tenant and warehouse scoped dashboards with configurable dashboard editing permissions.", "Kafka events \u2192 consumer \u2192 InfluxDB \u2192 Grafana", "Tenant-aware visualization, role-based access and configurable panel workflows."], ["OCI landing zone", "Cloud", "OCI, Terraform, IaC", "Worked on infrastructure automation for enterprise cloud environments.", "Terraform \u2192 OCI compartments \u2192 cloud resources", "Repeatable infrastructure provisioning and environment separation."], ["DevSecOps delivery pipelines", "Security", "Jenkins, GitHub Actions, SonarQube, Trivy, Snyk, Semgrep, ZAP", "Implemented security scanning stages in application delivery workflows.", "Source \u2192 build \u2192 security checks \u2192 deployment", "Integrated code, dependency, container and dynamic security checks."], ["Centralized observability", "Observability", "Prometheus, Grafana, Loki, Promtail", "Configured infrastructure metrics and application access-log monitoring.", "Exporters \u2192 Prometheus; access logs \u2192 Loki \u2192 Grafana", "Service health, request outcomes and operational visibility without exposing sensitive request data."], ["Enterprise network security", "Security", "FortiGate, NAT, SD-WAN", "Configured firewall policies, public-to-private mappings and internal access paths.", "Clients \u2192 firewall policies \u2192 application services", "Controlled connectivity, NAT troubleshooting and network access management."], ["Azure application migration", "Cloud", "Azure, Entra ID, Azure Functions, Bicep", "Worked on a cloud migration design involving identity, static web hosting and backend services.", "Static web app \u2192 identity provider \u2192 functions \u2192 SQL", "Cloud-native application design and infrastructure automation."], ["Containerized application delivery", "Delivery", "Docker, PostgreSQL, Nginx, Jenkins", "Deployed frontend, API and database services with persistent storage and health checks.", "Reverse proxy \u2192 frontend/API \u2192 database", "Repeatable deployment, service health validation and troubleshooting."], ["Industrial event monitoring", "Observability", "Kafka, InfluxDB, Grafana", "Developed event queries and dashboards for scan outcomes and lane-level monitoring.", "PLC events \u2192 Kafka \u2192 InfluxDB \u2192 Grafana", "Operational visibility into successful and failed scan events."], ["AI-assisted application prototyping", "Delivery", "JavaScript, APIs, Docker", "Worked on local application prototypes including resume analysis and job discovery workflows.", "Application UI \u2192 API \u2192 data processing", "Rapid prototyping with review of functionality and deployment configuration."]];
const skills = {"Cloud & IaC": "AWS, Azure, OCI, Terraform, Bicep", "Delivery & containers": "Jenkins, GitHub Actions, Azure DevOps, Docker, Kubernetes (lab)", "Observability": "Grafana, Prometheus, Loki, Promtail, Kafka, InfluxDB", "Security": "SonarQube, Trivy, Snyk, Semgrep, OWASP ZAP, FortiGate", "Systems & networking": "Linux, Nginx, Apache, SSH, TCP/IP, NAT", "Application platforms": "Node.js deployment, PostgreSQL, MariaDB, REST APIs"};
const profile = {email:"biprasng@gmail.com",phone:"8249277071",github:"https://github.com/bipraraksha1995",linkedin:"",resume:""};
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n};
const grid=document.querySelector('#project-grid'), filters=document.querySelector('#filters');
function tags(s){const d=el('div','','tags');s.split(', ').forEach(t=>d.append(el('span',t,'tag')));return d}
function slug(p){return p[0].toLowerCase().replace(/[^a-z0-9]+/g,'-')}
function visual(p){const v=el('div','','case-visual');const flow=el('div','','case-flow');p[4].split(' → ').forEach((n,i)=>{if(i)flow.append(el('span','→','case-arrow'));flow.append(el('span',n,'case-node'))});v.append(el('small','Architecture'),flow);return v}
function render(category){grid.replaceChildren();(category === 'Featured' ? projects.slice(0, 3) : projects.filter(p => category === 'All' || p[1] === category)).forEach(p=>{const a=el('article','','case-card');a.dataset.category=p[1];a.append(visual(p),el('small',p[1]),el('h3',p[0]),el('p',p[3]),tags(p[2]));const b=el('a','Explore case study ↗','case-link');b.href='#project/'+slug(p);b.setAttribute('aria-label','Explore case study: '+p[0]);a.append(b);grid.append(a)})}
const caseView = document.querySelector('#project-view');
const homeView = document.querySelector('#home-view');
const intro = homeView.querySelector('.intro-page');
const sectionViews = [...homeView.querySelectorAll(':scope > section')];
const labNavigation = document.querySelector('#lab-navigation');
const labSections = ['lab', 'kubernetes', 'docker', 'services', 'universe'];
const mainNavigation = document.querySelector('.site-header nav');

function setCurrentLink(navigation, id) {
  for (const link of navigation.querySelectorAll('a')) {
    if (link.hash === '#' + id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
}

function renderCase(project) {
  const back = el('a', '← All case studies', 'button secondary');
  back.href = '#projects';
  const heading = el('h1', project[0]);
  heading.id = 'project-title';
  caseView.replaceChildren(
    back, el('p', 'Case study / ' + project[1], 'eyebrow'), heading,
    el('p', project[3], 'lead'), visual(project),
    el('h2', 'Engineering focus'), el('p', project[5]),
    el('h2', 'Tools & technologies'), tags(project[2]),
    el('p', 'Architecture details are generalized to protect confidential information.')
  );
}

function route(event) {
  const hash = location.hash.slice(1);
  const project = projects.find(item => hash === 'project/' + slug(item));
  const anchor = document.getElementById(hash);
  const section = sectionViews.find(item => item.contains(anchor));
  const isLab = labSections.includes(section?.id);
  const activeView = project ? caseView : section ?? intro;

  homeView.hidden = Boolean(project);
  caseView.hidden = !project;
  intro.hidden = Boolean(section);
  for (const item of sectionViews) item.hidden = item !== section;
  labNavigation.hidden = !isLab;
  if (project) renderCase(project);

  const parentLinks = {about: 'experience', recruiter: 'contact'};
  setCurrentLink(mainNavigation, project ? 'projects' : isLab ? 'lab' : parentLinks[section?.id] ?? section?.id);
  setCurrentLink(labNavigation, section?.id);
  activeView.classList.add('view-enter');
  window.scrollTo({top: 0, behavior: 'instant'});

  const innerAnchor = section && anchor !== section ? anchor : null;
  if (innerAnchor) {
    innerAnchor.scrollIntoView({block: 'start', behavior: 'instant'});
    if (innerAnchor.matches('input,button,a')) innerAnchor.focus({preventScroll: true});
  } else if (event || project) {
    const heading = activeView.querySelector('h1,h2');
    heading.tabIndex = -1;
    heading.focus({preventScroll: true});
  }
}

window.addEventListener('hashchange', route);
route();

for (const category of ['Featured', 'All', ...new Set(projects.map(project => project[1]))]) {
  const button = el('button', category);
  button.setAttribute('aria-pressed', String(category === 'Featured'));
  button.onclick = () => {
    for (const filter of filters.children) filter.setAttribute('aria-pressed', String(filter === button));
    render(category);
  };
  filters.append(button);
}
render('Featured');

const portfolioCommand = document.querySelector('#portfolio-command');
const commandInput = document.querySelector('#portfolio-input');
const commandFeedback = document.querySelector('#portfolio-feedback');
const commandLinks = new Map(
  Array.from(document.querySelectorAll('.terminal-shortcuts a'), link => [link.textContent, link.hash])
);

portfolioCommand.addEventListener('submit', event => {
  event.preventDefault();
  const command = commandInput.value.trim().toLowerCase();
  const destination = commandLinks.get(command);
  if (destination) {
    portfolioCommand.reset();
    commandFeedback.hidden = true;
    location.hash = destination;
    return;
  }
  commandFeedback.hidden = false;
  const available = 'Try ' + Array.from(commandLinks.keys()).join(', ') + '.';
  commandFeedback.textContent = command && command !== 'help'
    ? 'Unknown command. ' + available
    : available;
});

function initMatrixBackground() {
  const canvas = document.querySelector('#matrix-background');
  const context = canvas.getContext('2d');
  if (!context) return;

  const toggle = document.querySelector('#motion-toggle');
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const symbols = '01ABCDEFｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿ';
  const cellSize = 19;
  let columns = [];
  let height = 0;
  let width = 0;
  let paused = false;
  let frame = 0;
  let previousTime = 0;

  function draw(elapsed = 0) {
    context.clearRect(0, 0, width, height);
    for (const column of columns) {
      column.y += elapsed * column.speed;
      if (column.y - column.tail * cellSize > height) column.y = -Math.random() * height * .35;

      for (let index = 0; index < column.tail; index++) {
        const y = Math.floor(column.y / cellSize) * cellSize - index * cellSize;
        if (y < -cellSize || y > height) continue;
        const intensity = index === 0 ? .72 : .51 * (1 - index / column.tail);
        const symbol = symbols[(column.seed + index * 7 + Math.floor(column.y / cellSize)) % symbols.length];
        context.fillStyle = index === 0 ? '#abffd8' : '#38e89a';
        context.globalAlpha = intensity;
        context.fillText(symbol, column.x, y);
      }
    }
    context.globalAlpha = 1;
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const scale = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.font = '13px monospace';
    context.textBaseline = 'top';
    columns = Array.from({length: Math.ceil(width / (cellSize * 1.7))}, (_, index) => ({
      x: index * cellSize * 1.7 + Math.random() * cellSize,
      y: Math.random() * height,
      tail: 6 + Math.floor(Math.random() * 12),
      speed: .045 + Math.random() * .085,
      seed: symbols.length + Math.floor(Math.random() * symbols.length),
    }));
    draw();
  }

  function advance(time) {
    if (time - previousTime >= 42) {
      draw(previousTime ? Math.min(time - previousTime, 80) : 0);
      previousTime = time;
    }
    frame = requestAnimationFrame(advance);
  }

  function updateMotion() {
    cancelAnimationFrame(frame);
    previousTime = 0;
    toggle.hidden = motionPreference.matches;
    if (!motionPreference.matches && !paused) frame = requestAnimationFrame(advance);
  }

  toggle.addEventListener('click', () => {
    paused = !paused;
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.textContent = paused ? 'Play FX' : 'Pause FX';
    updateMotion();
  });
  motionPreference.addEventListener('change', updateMotion);
  window.addEventListener('resize', resize);
  resize();
  updateMotion();
}

initMatrixBackground();
Object.entries(skills).forEach(([k,v])=>{const a=el('article');a.append(el('h3',k),tags(v));document.querySelector('#skill-grid').append(a)});
const contactLinks = document.querySelector('#contact-links');
const contactMethods = {
  email: {label: 'Email', value: profile.email, href: 'mailto:' + profile.email},
  phone: {label: 'Phone', value: profile.phone, href: 'tel:' + profile.phone},
  github: {label: 'GitHub', value: 'View repositories', href: profile.github},
  linkedin: {label: 'LinkedIn', value: 'View profile', href: profile.linkedin},
  resume: {label: 'Résumé', value: 'Open résumé', href: profile.resume},
};

for (const [key, {label, value, href}] of Object.entries(contactMethods)) {
  if (!profile[key]) continue;
  const link = el('a', '', 'contact-card');
  const arrow = el('span', '↗', 'contact-arrow');
  arrow.setAttribute('aria-hidden', 'true');
  link.href = href;
  link.append(el('small', label), el('strong', value), arrow);
  contactLinks.append(link);
}
document.querySelector('#year').textContent=new Date().getFullYear();
