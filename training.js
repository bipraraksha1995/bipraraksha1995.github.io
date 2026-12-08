function initTrainingLab(root, lessons, incidents) {
  const menu = root.querySelector('[data-training-menu]');
  const panel = root.querySelector('[data-training-panel]');
  const completed = new Set();
  const allTopics = [...lessons, ...incidents];
  let topic = lessons[0];

  function button(label, action, style = 'secondary') {
    const control = el('button', label, style);
    control.type = 'button';
    control.onclick = action;
    return control;
  }

  function select(nextTopic, moveFocus = true) {
    topic = nextTopic;
    for (const control of menu.querySelectorAll('button')) {
      control.setAttribute('aria-pressed', String(control.dataset.topic === topic.name));
    }
    const heading = el('h3', topic.name);
    heading.tabIndex = -1;
    panel.replaceChildren(heading);
    if (topic.flow) renderLesson(topic);
    else renderIncident(topic);
    if (moveFocus) heading.focus();
  }

  function renderLesson(lesson) {
    const diagram = el('ol', '', 'kube-flow');
    const nodes = lesson.flow.map(name => el('li', name));
    diagram.append(...nodes);
    const steps = el('div', '', 'kube-actions');
    const details = el('div', '', 'kube-details');
    details.setAttribute('aria-live', 'polite');
    const next = button('Next step', () => showStep(index + 1), '');
    let index = 0;
    const controls = lesson.steps.map(([, title], step) => button(title, () => showStep(step)));
    steps.append(...controls);
    panel.append(diagram, steps, details, next);

    function showStep(step) {
      index = step;
      const [node, title, content, command] = lesson.steps[index];
      nodes.forEach((item, i) => item.classList.toggle('active', i === node));
      controls.forEach((item, i) => item.setAttribute('aria-pressed', String(i === index)));
      details.replaceChildren(el('small', `Step ${index + 1} of ${lesson.steps.length} · ${lesson.flow[node]}`),
        el('h4', title), el('p', content), el('pre', '$ ' + command));
      const last = index === lesson.steps.length - 1;
      const nextTopic = allTopics[allTopics.indexOf(lesson) + 1];
      next.textContent = last ? 'Continue to ' + nextTopic.name : 'Next step';
      next.onclick = last ? () => select(nextTopic) : () => showStep(index + 1);
    }

    showStep(0);
  }

  function renderIncident(incident) {
    const status = el('span', 'Investigating', 'kube-state');
    status.setAttribute('role', 'status');
    const evidence = el('pre', 'Choose a check to inspect simulated output.');
    evidence.setAttribute('aria-live', 'polite');
    const actions = el('div', '', 'kube-actions');
    const choices = el('div', '', 'kube-actions');
    const feedback = el('p');
    feedback.setAttribute('role', 'status');
    const verification = el('pre');
    verification.setAttribute('aria-live', 'polite');
    verification.hidden = true;
    const followup = el('p', incident.followup);
    followup.hidden = true;
    const source = el('a', 'Official documentation ↗', 'case-link');
    source.href = incident.source;
    const verify = button('Verify simulated recovery', () => {
      status.textContent = 'Recovered';
      status.classList.add('recovered');
      verification.textContent = incident.verify;
      verification.hidden = false;
      followup.hidden = false;
      completed.add(incident.name);
      root.querySelector('[data-training-progress]').textContent = `${completed.size} of ${incidents.length} incidents verified`;
      verify.disabled = true;
    }, '');
    verify.hidden = true;
    for (const [label, command, output] of incident.evidence) {
      actions.append(button(label, () => {
        evidence.textContent = command + '\n\n' + output;
      }));
    }
    for (const [label, correct, explanation] of incident.fixes) {
      choices.append(button(label, () => {
        feedback.textContent = explanation;
        if (!correct) return;
        status.textContent = 'Fix staged';
        for (const option of choices.children) option.disabled = true;
        verify.hidden = false;
      }));
    }
    const reset = button('Reset scenario', () => select(incident));
    panel.append(status, el('p', incident.symptom), el('h4', '1. Inspect evidence'),
      actions, evidence, el('h4', '2. Choose a fix'), choices, feedback,
      verify, verification, followup, el('div', '', 'kube-actions'));
    panel.lastElementChild.append(reset, source);
  }

  for (const item of allTopics) {
    const control = button(item.name, () => select(item));
    control.dataset.topic = item.name;
    menu.querySelector(item.flow ? '[data-training-lessons]' : '[data-training-incidents]').append(control);
  }

  select(topic, false);
}
