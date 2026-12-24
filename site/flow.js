// Turns the list of steps into buttons with one shared explanation below them.
// Without this script the page shows every explanation as a plain list.
const flow = document.querySelector('.flow');
const note = document.querySelector('.flow-note');

if (flow && note) {
  const steps = [...flow.querySelectorAll('li')].map((item) => {
    const heading = item.querySelector('h3');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = heading.textContent;
    heading.replaceChildren(button);
    return { button, text: item.querySelector('p').textContent };
  });

  const select = (chosen) => {
    steps.forEach(({ button }) => button.setAttribute('aria-pressed', String(button === chosen.button)));
    note.textContent = chosen.text;
  };

  steps.forEach((step) => step.button.addEventListener('click', () => select(step)));
  flow.classList.add('is-interactive');
  note.hidden = false;
  select(steps[0]);
}
