const dialog = document.querySelector('#local-editor');
const form = dialog.querySelector('form');
const title = dialog.querySelector('#local-editor-title');
const fields = form.querySelector('[data-edit-fields]');
const feedback = form.querySelector('[data-edit-status]');
const save = form.querySelector('[type="submit"]');
let editing;

for (const region of document.querySelectorAll('[data-edit-markdown]')) {
  const headings = region.querySelectorAll(':scope > h2');
  headings.forEach((heading, index) => {
    const label = heading.textContent.trim();
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'local-edit';
    Object.assign(button.dataset, {
      editSource: 'markdown',
      editKey: region.dataset.editMarkdown,
      editSection: String(index),
      editLabel: label,
    });
    button.setAttribute('aria-label', `Edit ${label}`);
    button.textContent = 'Edit';
    heading.append(' ', button);
  });
}

async function request(data) {
  const response = await fetch('/__portfolio/edit/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error ?? 'The local editor could not complete this request.');
  return result;
}

document.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-edit-source]');
  if (!button) return;
  const { editSource: source, editKey: key, editSection: section, editLabel: label } = button.dataset;
  const target = { source, key, section };
  const current = { target, button, version: null };
  editing = current;
  title.textContent = `Edit ${label}`;
  fields.replaceChildren();
  feedback.textContent = 'Loading text…';
  save.disabled = true;
  dialog.showModal();
  try {
    const data = await request({ action: 'load', target });
    if (editing !== current) return;
    for (const field of data.fields) {
      const wrapper = document.createElement('label');
      const name = document.createElement('span');
      name.textContent = field.label;
      const multiline = field.value.includes('\n');
      const long = source === 'markdown' || multiline || field.value.length > 85 || field.label.includes('one per line');
      const input = document.createElement(long ? 'textarea' : 'input');
      if (long) input.rows = source === 'markdown' ? 13 : multiline ? 6 : 3;
      input.value = field.value;
      input.name = 'value';
      wrapper.append(name, input);
      fields.append(wrapper);
    }
    current.version = data.version;
    save.disabled = false;
    feedback.textContent = source === 'markdown' ? 'Use Markdown for headings, links, and formatting.' : '';
    fields.querySelector('[name="value"]')?.focus();
  } catch (error) {
    if (editing === current) feedback.textContent = error.message;
  }
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!editing?.version || save.disabled) return;
  const current = editing;
  save.disabled = true;
  feedback.textContent = 'Saving…';
  try {
    await request({
      action: 'save',
      target: current.target,
      version: current.version,
      values: new FormData(form).getAll('value'),
    });
    feedback.textContent = 'Saved. Refreshing the page…';
    location.reload();
  } catch (error) {
    if (editing !== current) return;
    save.disabled = false;
    feedback.textContent = error.message;
  }
});

form.querySelector('[data-edit-cancel]').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  editing?.button.focus();
  editing = null;
});
