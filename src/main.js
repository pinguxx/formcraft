import '@wcomp/elementum/tokens.css';
import '@wcomp/elementum/components/el-navbar.js';
import '@wcomp/elementum/components/el-button.js';
import '@wcomp/elementum/components/el-theme-switch.js';
import '@wcomp/elementum/components/el-prompt-input.js';
import '@wcomp/elementum/components/el-tree-view.js';
import '@wcomp/elementum/components/el-tabs.js';
import '@wcomp/elementum/components/el-form.js';
import '@wcomp/elementum/components/el-input.js';
import '@wcomp/elementum/components/el-textarea.js';
import '@wcomp/elementum/components/el-datepicker.js';
import '@wcomp/elementum/components/el-select.js';
import '@wcomp/elementum/components/el-autocomplete.js';
import '@wcomp/elementum/components/el-dropzone.js';
import '@wcomp/elementum/components/el-checkbox.js';
import '@wcomp/elementum/components/el-switch.js';
import '@wcomp/elementum/components/el-empty-state.js';
import '@wcomp/elementum/components/el-table.js';
import '@wcomp/elementum/components/el-drawer.js';
import '@wcomp/elementum/components/el-dialog.js';
import '@wcomp/elementum/components/el-dropdown.js';
import '@wcomp/elementum/components/el-popover.js';
import '@wcomp/elementum/components/el-code-block.js';
import '@wcomp/elementum/components/el-command.js';
import { toast } from '@wcomp/elementum/components/el-toast.js';
import { TEMPLATES, applyPromptToSchema } from './parser.js';
import { exportFormCode } from './exporter.js';

const STORAGE_SCHEMA = 'formcraft:schema:v1';
const STORAGE_SUBS = 'formcraft:subs:v1';

let schema = loadJSON(STORAGE_SCHEMA, TEMPLATES.onboarding);
let submissions = loadJSON(STORAGE_SUBS, [
  { submitted_at: '2026-12-01 09:14', company: 'Northwind Labs', email: 'maya@northwind.io', start_date: '2026-03-15', plan: 'Enterprise' },
  { submitted_at: '2026-12-01 11:42', company: 'Kestrel Studio', email: 'dev@kestrel.design', start_date: '2026-04-01', plan: 'Pro' },
]);
let exportFormat = 'html';
let inspectingFieldId = null;

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : structuredClone(fallback);
  } catch {
    return structuredClone(fallback);
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_SCHEMA, JSON.stringify(schema));
    localStorage.setItem(STORAGE_SUBS, JSON.stringify(submissions.slice(0, 200)));
  } catch {
    // Ignore quota errors when 5,000 synthetic rows are seeded
  }
}

const titleEl = document.getElementById('form-title');
const promptBar = document.getElementById('prompt-bar');
const outlineTree = document.getElementById('outline-tree');
const fieldsMount = document.getElementById('fields-mount');
const liveForm = document.getElementById('live-form');
const subsTable = document.getElementById('subs-table');
const subFilter = document.getElementById('sub-filter');
const inspectorDrawer = document.getElementById('inspector-drawer');
const inspectorBody = document.getElementById('inspector-body');
const exportDialog = document.getElementById('export-dialog');
const exportCode = document.getElementById('export-code');
const exportFormatDD = document.getElementById('export-format-dd');
const exportFormatTrig = document.getElementById('export-format-trig');
const cmdPalette = document.getElementById('cmd-palette');

function renderOutline() {
  outlineTree.innerHTML = '';
  const rootNode = document.createElement('el-tree-item');
  rootNode.setAttribute('label', schema.title);
  rootNode.setAttribute('expanded', '');

  for (const field of schema.fields) {
    const node = document.createElement('el-tree-item');
    node.setAttribute('label', `${field.label}${field.required ? ' *' : ''}`);
    node.dataset.fieldId = field.id;
    node.addEventListener('select', (e) => {
      e.stopPropagation();
      openInspector(field.id);
    });
    rootNode.appendChild(node);
  }
  outlineTree.appendChild(rootNode);
}

let fullCatalogPromise = null;
function ensureElementRegistered(tag) {
  if (!tag || customElements.get(tag)) return;
  if (!fullCatalogPromise) {
    fullCatalogPromise = import('@wcomp/elementum').catch(() => {});
  }
}

function createFieldControl(field) {
  let el;
  if (field.type === 'element' && field.tag) {
    ensureElementRegistered(field.tag);
    el = document.createElement(field.tag);
    if (field.tag === 'el-slider') {
      el.setAttribute('min', '0');
      el.setAttribute('max', '100');
      el.setAttribute('value', '50');
    } else if (field.tag === 'el-rating') {
      el.setAttribute('max', '5');
      el.setAttribute('value', '4');
    } else if (field.tag === 'el-progress') {
      el.setAttribute('value', '65');
    } else if (field.tag === 'el-switch') {
      el.textContent = field.label;
    } else if (field.tag === 'el-callout' || field.tag === 'el-alert') {
      el.setAttribute('variant', 'info');
      el.textContent = field.label;
    } else if (field.tag === 'el-badge' || field.tag === 'el-chip' || field.tag === 'el-button') {
      el.textContent = field.label;
    } else if (field.tag === 'el-number-field') {
      el.setAttribute('value', '1');
    } else if (field.tag === 'el-otp-input') {
      el.setAttribute('length', '6');
    }
  } else if (field.type === 'date') {
    el = document.createElement('el-datepicker');
    if (field.min) el.setAttribute('min', field.min);
    if (field.max) el.setAttribute('max', field.max);
    el.setAttribute('placeholder', field.min && field.max ? `${field.min} to ${field.max}` : 'YYYY-MM-DD');
  } else if (field.type === 'select') {
    el = document.createElement('el-select');
    el.setAttribute('options', JSON.stringify(field.options || []));
  } else if (field.type === 'tags') {
    el = document.createElement('el-autocomplete');
    el.setAttribute('multiple', '');
    el.setAttribute('placeholder', 'Type to filter tags...');
    el.setAttribute('options', JSON.stringify((field.options || []).map((o) => ({ label: o, value: o }))));
  } else if (field.type === 'textarea') {
    el = document.createElement('el-textarea');
    if (field.placeholder) el.setAttribute('placeholder', field.placeholder);
  } else if (field.type === 'file') {
    el = document.createElement('el-dropzone');
  } else if (field.type === 'checkbox') {
    el = document.createElement('el-checkbox');
    el.textContent = field.label;
  } else {
    el = document.createElement('el-input');
    if (field.type === 'email') el.setAttribute('type', 'email');
    if (field.placeholder) el.setAttribute('placeholder', field.placeholder);
  }

  el.setAttribute('name', field.name);
  if (field.required) el.setAttribute('required', '');
  return el;
}

function renderForm() {
  titleEl.textContent = schema.title;
  fieldsMount.innerHTML = '';

  if (schema.fields.length === 0) {
    const empty = document.createElement('el-empty-state');
    empty.setAttribute('heading', 'No fields yet');
    empty.setAttribute('description', 'Type a prompt above like "add company name, start date, plan select (Starter, Pro)" or press ⌘K.');
    fieldsMount.appendChild(empty);
    return;
  }

  for (const field of schema.fields) {
    const row = document.createElement('div');
    row.className = 'field-row';

    const head = document.createElement('div');
    head.className = 'field-row-head';

    const label = document.createElement('label');
    label.textContent = field.label;
    if (field.required) {
      const star = document.createElement('span');
      star.className = 'req-star';
      star.textContent = '*';
      label.appendChild(star);
    }

    const editBtn = document.createElement('el-button');
    editBtn.setAttribute('size', 'sm');
    editBtn.setAttribute('variant', 'ghost');
    editBtn.setAttribute('type', 'button');
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => openInspector(field.id));

    head.appendChild(label);
    head.appendChild(editBtn);
    row.appendChild(head);
    row.appendChild(createFieldControl(field));
    fieldsMount.appendChild(row);
  }
}

function renderSubmissions() {
  const fieldCols = schema.fields
    .filter((f) => f.type !== 'file')
    .slice(0, 4)
    .map((f) => ({ key: f.name, label: f.label, sortable: true }));

  subsTable.columns = [
    { key: 'submitted_at', label: 'Submitted', sortable: true },
    ...fieldCols,
  ];
  subsTable.data = submissions;
}

function renderAll() {
  renderOutline();
  renderForm();
  renderSubmissions();
  saveState();
}

function openInspector(fieldId) {
  const field = schema.fields.find((f) => f.id === fieldId);
  if (!field) return;
  inspectingFieldId = fieldId;
  inspectorBody.innerHTML = `
    <label>Label<el-input id="ins-label" value="${field.label}"></el-input></label>
    <label>Field Name<el-input id="ins-name" value="${field.name}"></el-input></label>
    <el-switch id="ins-req" ${field.required ? 'checked' : ''}>Required field</el-switch>
    ${field.type === 'date' ? `
      <label>Min Date (YYYY-MM-DD)<el-input id="ins-min" value="${field.min || ''}"></el-input></label>
      <label>Max Date (YYYY-MM-DD)<el-input id="ins-max" value="${field.max || ''}"></el-input></label>
    ` : ''}
    ${field.type === 'select' || field.type === 'tags' ? `
      <label>Options (comma-separated)<el-input id="ins-opts" value="${(field.options || []).join(', ')}"></el-input></label>
    ` : ''}
    <div style="display:flex; gap:8px; margin-top:8px;">
      <el-button id="ins-save" variant="primary" size="sm">Apply</el-button>
      <el-button id="ins-delete" variant="danger" size="sm">Delete Field</el-button>
    </div>
  `;

  inspectorBody.querySelector('#ins-save').addEventListener('click', () => {
    const f = schema.fields.find((x) => x.id === inspectingFieldId);
    if (!f) return;
    f.label = inspectorBody.querySelector('#ins-label').value.value || f.label;
    f.name = inspectorBody.querySelector('#ins-name').value.value || f.name;
    f.required = Boolean(inspectorBody.querySelector('#ins-req').checked.value);
    const minEl = inspectorBody.querySelector('#ins-min');
    const maxEl = inspectorBody.querySelector('#ins-max');
    if (minEl) f.min = minEl.value.value || undefined;
    if (maxEl) f.max = maxEl.value.value || undefined;
    const optsEl = inspectorBody.querySelector('#ins-opts');
    if (optsEl) f.options = optsEl.value.value.split(',').map((s) => s.trim()).filter(Boolean);
    renderAll();
    inspectorDrawer.close();
    toast.success(`Updated "${f.label}"`);
  });

  inspectorBody.querySelector('#ins-delete').addEventListener('click', () => {
    schema.fields = schema.fields.filter((x) => x.id !== inspectingFieldId);
    renderAll();
    inspectorDrawer.close();
    toast.info('Field removed');
  });

  inspectorDrawer.show();
}

function refreshExportModal() {
  const labels = { html: 'Vanilla HTML', react: 'React', vue: 'Vue 3 SFC' };
  exportFormatTrig.textContent = `Format: ${labels[exportFormat]} ▾`;
  exportCode.setAttribute('language', exportFormat === 'react' ? 'tsx' : 'html');
  exportCode.textContent = exportFormCode(schema, exportFormat);
}

// 1. Prompt bar: write the form as you go
promptBar.addEventListener('submit', (e) => {
  const text = e.detail?.value || promptBar.value?.value || '';
  if (!text.trim()) return;
  const { schema: next, summary } = applyPromptToSchema(schema, text);
  schema = next;
  renderAll();
  toast.success(`Updated form: ${summary}`);
});

// 2. Starter template pills
document.querySelectorAll('[data-template]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.getAttribute('data-template');
    schema = structuredClone(TEMPLATES[key]);
    renderAll();
    toast.info(`Loaded ${schema.title}`);
  });
});

// 3. Live Form submission
liveForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!liveForm.checkValidity()) {
    toast.danger('Please fix validation errors before submitting.');
    return;
  }
  const fd = liveForm.toFormData();
  const entry = {
    submitted_at: new Date().toISOString().slice(0, 16).replace('T', ' '),
  };
  for (const [k, v] of fd.entries()) {
    entry[k] = typeof v === 'string' ? v : v?.name || '';
  }
  submissions = [entry, ...submissions];
  renderSubmissions();
  saveState();
  toast.success('Submission saved! Check the Submissions tab.');
});

document.getElementById('reset-form-btn').addEventListener('click', () => {
  liveForm.reset();
  toast.info('Form reset');
});

// 4. Submissions toolbar: filter, seed 5,000 rows, simulate loading
subFilter.addEventListener('input', (e) => {
  const q = e.detail?.value ?? subFilter.value?.value ?? '';
  subsTable.setAttribute('filter', q);
});

function seed5000Rows() {
  const plans = ['Starter', 'Pro', 'Enterprise'];
  const t0 = performance.now();
  submissions = Array.from({ length: 5000 }, (_, i) => ({
    submitted_at: `2026-12-02 ${String(i % 24).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}`,
    company: `Company ${String(i + 1).padStart(4, '0')}`,
    email: `team${i + 1}@company${i + 1}.test`,
    start_date: `2026-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 28) + 1).padStart(2, '0')}`,
    plan: plans[i % 3],
  }));
  renderSubmissions();
  const ms = Math.round(performance.now() - t0);
  toast.success(`Rendered 5,000 virtualized rows in ${ms}ms`);
}

document.getElementById('seed-5k-btn').addEventListener('click', seed5000Rows);
document.getElementById('toggle-loading-btn').addEventListener('click', () => {
  subsTable.setAttribute('loading', '');
  setTimeout(() => subsTable.removeAttribute('loading'), 900);
});
document.getElementById('clear-subs-btn').addEventListener('click', () => {
  submissions = [];
  renderSubmissions();
  saveState();
});

// 5. Export Code modal (nested Dropdown + Popover inside Dialog)
document.getElementById('export-btn').addEventListener('click', () => {
  refreshExportModal();
  exportDialog.showModal();
});

exportFormatDD.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-format]');
  if (!btn) return;
  exportFormat = btn.getAttribute('data-format');
  refreshExportModal();
  exportFormatDD.close();
});

document.getElementById('copy-code-btn').addEventListener('click', async () => {
  const code = exportFormCode(schema, exportFormat);
  try {
    await navigator.clipboard.writeText(code);
    toast.success('Copied snippet to clipboard');
  } catch {
    toast.info('Code ready to copy');
  }
});

// 6. Command Palette with nested sub-pages
document.getElementById('cmd-btn').addEventListener('click', () => cmdPalette.show());
document.getElementById('add-field-btn').addEventListener('click', () => {
  cmdPalette.show();
  cmdPalette.pushPage('add-field');
});

cmdPalette.addEventListener('select', (e) => {
  const val = e.detail?.value || '';
  if (val.startsWith('page:')) {
    cmdPalette.show();
    cmdPalette.pushPage(val.slice(5));
  } else if (val.startsWith('tpl:')) {
    schema = structuredClone(TEMPLATES[val.slice(4)]);
    renderAll();
    toast.info(`Loaded ${schema.title}`);
  } else if (val.startsWith('add:')) {
    const type = val.slice(4);
    const { schema: next, summary } = applyPromptToSchema(schema, `add ${type}`);
    schema = next;
    renderAll();
    toast.success(`Updated form: ${summary}`);
  } else if (val === 'action:export') {
    refreshExportModal();
    exportDialog.showModal();
  } else if (val === 'action:seed-5k') {
    seed5000Rows();
  }
});

renderAll();
