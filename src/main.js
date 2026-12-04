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
import '@wcomp/elementum/components/el-badge.js';
import { toast } from '@wcomp/elementum/components/el-toast.js';
import { createReorderBehavior } from '@wcomp/elementum/behaviors';
import { TEMPLATES, applyPromptToSchema } from './parser.js';
import { exportFormCode } from './exporter.js';
import { getFieldTag, getComponentSchema, parseAttrControl } from './schema-inspector.js';
import { DATA_SOURCES } from './data-sources.js';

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
  if (field.type === 'dialog') {
    const wrap = document.createElement('div');
    wrap.style.cssText = 'display:flex; align-items:center; gap:10px; flex-wrap:wrap;';
    const btn = document.createElement('el-button');
    btn.setAttribute('type', 'button');
    btn.setAttribute('variant', 'secondary');
    btn.setAttribute('size', 'sm');
    btn.textContent = field.label || 'Open Dialog';

    const dlg = document.createElement('el-dialog');
    dlg.setAttribute('title', field.attrs?.title || field.attrs?.heading || field.label || 'Dialog');
    const body = document.createElement('p');
    body.style.cssText = 'margin:0 0 12px; line-height:1.5;';
    body.textContent = field.content || 'Edit this dialog body by clicking Edit on the field row.';
    dlg.appendChild(body);

    const closeBtn = document.createElement('el-button');
    closeBtn.setAttribute('slot', 'footer');
    closeBtn.setAttribute('variant', 'primary');
    closeBtn.setAttribute('size', 'sm');
    closeBtn.textContent = 'Close';
    closeBtn.addEventListener('click', () => dlg.close());
    dlg.appendChild(closeBtn);

    btn.addEventListener('click', () => dlg.showModal());
    wrap.appendChild(btn);
    wrap.appendChild(dlg);
    return wrap;
  }
  if (field.type === 'toast') {
    const btn = document.createElement('el-button');
    btn.setAttribute('type', 'button');
    btn.setAttribute('variant', 'secondary');
    btn.setAttribute('size', 'sm');
    btn.textContent = field.label || 'Trigger Toast';
    btn.addEventListener('click', () => {
      const variant = field.attrs?.variant || 'info';
      const fn = typeof toast[variant] === 'function' ? toast[variant] : toast.info;
      fn(field.attrs?.title || field.label || 'Notification', {
        description: field.attrs?.description || field.content || '',
      });
    });
    return btn;
  }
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
    el.setAttribute('placeholder', field.attrs?.url ? 'Type to search live API...' : 'Type to filter tags...');
    if (Array.isArray(field.options) && field.options.length > 0) {
      el.setAttribute('options', JSON.stringify(field.options.map((o) => ({ label: o, value: o }))));
    }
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
  if (field.content) el.textContent = field.content;
  if (field.attrs && typeof field.attrs === 'object') {
    for (const [k, v] of Object.entries(field.attrs)) {
      if (v === undefined || v === null || v === '' || v === false) {
        el.removeAttribute(k);
      } else if (v === true) {
        el.setAttribute(k, '');
      } else {
        el.setAttribute(k, String(v));
      }
    }
  }
  return el;
}

let disposeReorder = null;
let pendingInsertIndex = null;

function moveField(fromIdx, toIdx) {
  if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || toIdx >= schema.fields.length) return;
  const next = [...schema.fields];
  const [moved] = next.splice(fromIdx, 1);
  next.splice(toIdx, 0, moved);
  schema.fields = next;
  renderAll();
}

function renderForm() {
  if (disposeReorder) {
    disposeReorder();
    disposeReorder = null;
  }
  titleEl.textContent = schema.title;
  fieldsMount.innerHTML = '';

  if (schema.fields.length === 0) {
    const empty = document.createElement('el-empty-state');
    empty.setAttribute('heading', 'No fields yet');
    empty.setAttribute('description', 'Type a prompt above like "el-input for name, el-rating for score, add start date" or press ⌘K.');
    fieldsMount.appendChild(empty);
    return;
  }

  schema.fields.forEach((field, idx) => {
    const row = document.createElement('div');
    row.className = 'field-row';
    row.setAttribute('draggable', 'true');
    row.dataset.fieldId = field.id;

    const head = document.createElement('div');
    head.className = 'field-row-head';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'field-row-title';

    const handle = document.createElement('span');
    handle.className = 'drag-handle';
    handle.textContent = '⋮⋮';
    handle.title = 'Drag to reorder';
    handle.setAttribute('aria-hidden', 'true');

    const label = document.createElement('label');
    label.textContent = field.label;
    if (field.required) {
      const star = document.createElement('span');
      star.className = 'req-star';
      star.textContent = '*';
      label.appendChild(star);
    }

    titleWrap.appendChild(handle);
    titleWrap.appendChild(label);

    const actions = document.createElement('div');
    actions.className = 'field-row-actions';

    const upBtn = document.createElement('el-button');
    upBtn.setAttribute('size', 'sm');
    upBtn.setAttribute('variant', 'ghost');
    upBtn.setAttribute('type', 'button');
    upBtn.setAttribute('aria-label', `Move ${field.label} up`);
    if (idx === 0) upBtn.setAttribute('disabled', '');
    upBtn.textContent = '↑';
    upBtn.addEventListener('click', () => moveField(idx, idx - 1));

    const downBtn = document.createElement('el-button');
    downBtn.setAttribute('size', 'sm');
    downBtn.setAttribute('variant', 'ghost');
    downBtn.setAttribute('type', 'button');
    downBtn.setAttribute('aria-label', `Move ${field.label} down`);
    if (idx === schema.fields.length - 1) downBtn.setAttribute('disabled', '');
    downBtn.textContent = '↓';
    downBtn.addEventListener('click', () => moveField(idx, idx + 1));

    const insertBtn = document.createElement('el-button');
    insertBtn.setAttribute('size', 'sm');
    insertBtn.setAttribute('variant', 'ghost');
    insertBtn.setAttribute('type', 'button');
    insertBtn.setAttribute('aria-label', `Insert field after ${field.label}`);
    insertBtn.title = 'Insert field below';
    insertBtn.textContent = '+';
    insertBtn.addEventListener('click', () => {
      pendingInsertIndex = idx + 1;
      cmdPalette.show();
      cmdPalette.pushPage('add-field');
    });

    const editBtn = document.createElement('el-button');
    editBtn.setAttribute('size', 'sm');
    editBtn.setAttribute('variant', 'ghost');
    editBtn.setAttribute('type', 'button');
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => openInspector(field.id));

    actions.appendChild(upBtn);
    actions.appendChild(downBtn);
    actions.appendChild(insertBtn);
    actions.appendChild(editBtn);

    head.appendChild(titleWrap);
    head.appendChild(actions);
    row.appendChild(head);
    row.appendChild(createFieldControl(field));
    fieldsMount.appendChild(row);
  });

  disposeReorder = createReorderBehavior(fieldsMount, {
    getItems: () => Array.from(fieldsMount.querySelectorAll('.field-row')),
    orientation: 'vertical',
    onReorder: ({ fromIndex, toIndex }) => {
      moveField(fromIndex, toIndex);
      toast.info('Reordered field');
    },
  });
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

async function openInspector(fieldId) {
  const field = schema.fields.find((f) => f.id === fieldId);
  if (!field) return;
  inspectingFieldId = fieldId;

  const tag = getFieldTag(field);
  const compSchema = await getComponentSchema(tag);

  inspectorBody.innerHTML = '';

  // 1. Component Meta Header (<el-*> tag + CEM description)
  const meta = document.createElement('div');
  meta.className = 'inspector-meta';
  const tagBadge = document.createElement('div');
  tagBadge.className = 'inspector-tag';
  tagBadge.textContent = `<${tag}>`;
  meta.appendChild(tagBadge);
  if (compSchema.description) {
    const desc = document.createElement('p');
    desc.className = 'inspector-desc';
    desc.textContent = compSchema.description;
    meta.appendChild(desc);
  }
  inspectorBody.appendChild(meta);

  // Helper to build labeled inspector rows
  const addRow = (labelText, controlEl, helpText = '') => {
    const wrap = document.createElement('label');
    wrap.className = 'inspector-field';
    const titleSpan = document.createElement('span');
    titleSpan.textContent = labelText;
    wrap.appendChild(titleSpan);
    wrap.appendChild(controlEl);
    if (helpText) {
      const help = document.createElement('span');
      help.className = 'inspector-help';
      help.textContent = helpText;
      wrap.appendChild(help);
    }
    inspectorBody.appendChild(wrap);
  };

  // 2. Core Field Basics
  const labelInput = document.createElement('el-input');
  labelInput.setAttribute('value', field.label || '');
  addRow('Label', labelInput);

  const nameInput = document.createElement('el-input');
  nameInput.setAttribute('value', field.name || '');
  addRow('Field Name', nameInput);

  const reqSwitch = document.createElement('el-switch');
  if (field.required) reqSwitch.setAttribute('checked', '');
  reqSwitch.textContent = 'Required field';
  inspectorBody.appendChild(reqSwitch);

  let optsInput = null;
  if (field.type === 'select' || field.type === 'tags') {
    optsInput = document.createElement('el-input');
    optsInput.setAttribute('value', (field.options || []).join(', '));
    addRow('Options (comma-separated)', optsInput);
  }

  let contentInput = null;
  if (field.type === 'element' || field.type === 'checkbox' || field.type === 'dialog') {
    contentInput = document.createElement('el-input');
    contentInput.setAttribute('value', field.content ?? '');
    contentInput.setAttribute('placeholder', field.type === 'dialog' ? 'Dialog body text...' : 'Optional slotted text...');
    addRow(field.type === 'dialog' ? 'Dialog Body Content' : 'Text Content (slot)', contentInput);
  }

  let toastVariantSel = null;
  let toastTitleInput = null;
  let toastDescInput = null;
  if (field.type === 'toast') {
    toastVariantSel = document.createElement('el-select');
    toastVariantSel.setAttribute('options', JSON.stringify(['info', 'success', 'warning', 'danger']));
    toastVariantSel.setAttribute('value', field.attrs?.variant || 'info');
    addRow('Toast Variant', toastVariantSel);

    toastTitleInput = document.createElement('el-input');
    toastTitleInput.setAttribute('value', field.attrs?.title || field.label || '');
    addRow('Toast Title', toastTitleInput);

    toastDescInput = document.createElement('el-input');
    toastDescInput.setAttribute('value', field.attrs?.description || '');
    toastDescInput.setAttribute('placeholder', 'Optional toast description...');
    addRow('Toast Description', toastDescInput);
  }

  let inputTypeSel = null;
  if (tag === 'el-input') {
    inputTypeSel = document.createElement('el-select');
    inputTypeSel.setAttribute('options', JSON.stringify(['text', 'email', 'password', 'tel', 'url', 'number', 'search', 'date', 'time']));
    inputTypeSel.setAttribute('value', field.attrs?.type || (field.type === 'email' ? 'email' : 'text'));
    addRow('Input Type', inputTypeSel, 'Native HTML input type (password masks input, tel opens phone keypad on mobile).');
  }

  // 3. Dynamic CEM Attributes for <tag>
  const skipAttrs = new Set(['name', 'required', 'options', ...(tag === 'el-input' ? ['type'] : [])]);
  const cemAttrs = (compSchema.attributes || []).filter((a) => !skipAttrs.has(a.name));
  const attrEditors = [];

  if (tag === 'el-autocomplete') {
    const presetSel = document.createElement('el-select');
    const remoteSources = DATA_SOURCES.filter((d) => d.kind === 'remote');
    presetSel.setAttribute('placeholder', 'Pick a free live API...');
    presetSel.setAttribute(
      'options',
      JSON.stringify(remoteSources.map((d) => ({ label: d.name, value: d.id })))
    );
    presetSel.addEventListener('change', (e) => {
      const ds = remoteSources.find((d) => d.id === e.detail?.value);
      if (!ds) return;
      const setEd = (attrName, val) => {
        const ed = attrEditors.find((x) => x.name === attrName);
        if (ed?.el?.value) ed.el.value.value = val;
      };
      setEd('url', ds.url);
      setEd('query-param', ds.queryParam);
      setEd('label-key', ds.labelKey);
      setEd('value-key', ds.valueKey);
      toast.info(`Filled ${ds.name} endpoint — click Apply`);
    });
    addRow('Quick Connect Remote API', presetSel, 'Or edit url / query-param / label-key / value-key below for any JSON API.');
  }

  if (cemAttrs.length > 0) {
    const secTitle = document.createElement('div');
    secTitle.className = 'inspector-section-title';
    secTitle.textContent = `Attributes (${cemAttrs.length})`;
    inspectorBody.appendChild(secTitle);

    for (const attr of cemAttrs) {
      const ctrl = parseAttrControl(attr);
      const existing =
        field.attrs?.[attr.name] ??
        (attr.name === 'min' ? field.min : undefined) ??
        (attr.name === 'max' ? field.max : undefined) ??
        (attr.name === 'placeholder' ? field.placeholder : undefined) ??
        (attr.name === 'type' && field.type === 'email' ? 'email' : undefined);

      if (ctrl.kind === 'boolean') {
        const sw = document.createElement('el-switch');
        const checked = existing !== undefined ? Boolean(existing) : ctrl.defaultValue;
        if (checked) sw.setAttribute('checked', '');
        sw.textContent = attr.name;
        inspectorBody.appendChild(sw);
        if (attr.description) {
          const help = document.createElement('span');
          help.className = 'inspector-help';
          help.textContent = attr.description;
          inspectorBody.appendChild(help);
        }
        attrEditors.push({ name: attr.name, kind: 'boolean', el: sw, defaultValue: ctrl.defaultValue });
      } else if (ctrl.kind === 'enum') {
        const sel = document.createElement('el-select');
        sel.setAttribute('options', JSON.stringify(ctrl.options));
        sel.setAttribute('value', existing != null && existing !== '' ? String(existing) : ctrl.defaultValue);
        addRow(attr.name, sel, attr.description || '');
        attrEditors.push({ name: attr.name, kind: 'enum', el: sel, defaultValue: ctrl.defaultValue });
      } else {
        const inp = document.createElement('el-input');
        if (ctrl.kind === 'number') inp.setAttribute('type', 'number');
        inp.setAttribute('value', existing != null ? String(existing) : '');
        if (ctrl.defaultValue) inp.setAttribute('placeholder', `Default: ${ctrl.defaultValue}`);
        addRow(attr.name, inp, attr.description || '');
        attrEditors.push({ name: attr.name, kind: ctrl.kind, el: inp, defaultValue: ctrl.defaultValue });
      }
    }
  }

  // 4. Events emitted by <tag>
  if (compSchema.events.length > 0) {
    const evTitle = document.createElement('div');
    evTitle.className = 'inspector-section-title';
    evTitle.textContent = `Events (${compSchema.events.length})`;
    inspectorBody.appendChild(evTitle);

    const evWrap = document.createElement('div');
    evWrap.className = 'inspector-events';
    for (const ev of compSchema.events) {
      const pill = document.createElement('span');
      pill.className = 'inspector-event-pill';
      pill.textContent = ev.name;
      if (ev.description) pill.title = ev.description;
      evWrap.appendChild(pill);
    }
    inspectorBody.appendChild(evWrap);
  }

  // 5. Actions
  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex; gap:8px; margin-top:12px;';

  const saveBtn = document.createElement('el-button');
  saveBtn.setAttribute('variant', 'primary');
  saveBtn.setAttribute('size', 'sm');
  saveBtn.textContent = 'Apply';
  saveBtn.addEventListener('click', () => {
    const f = schema.fields.find((x) => x.id === inspectingFieldId);
    if (!f) return;
    f.label = labelInput.value?.value || f.label;
    f.name = nameInput.value?.value || f.name;
    f.required = Boolean(reqSwitch.checked?.value);
    if (optsInput) {
      f.options = (optsInput.value?.value || '').split(',').map((s) => s.trim()).filter(Boolean);
    }
    if (contentInput) {
      f.content = contentInput.value?.value || undefined;
    }

    const nextAttrs = {};
    for (const ed of attrEditors) {
      if (ed.kind === 'boolean') {
        const val = Boolean(ed.el.checked?.value);
        if (val !== ed.defaultValue) nextAttrs[ed.name] = val;
      } else {
        const val = ed.el.value?.value ?? '';
        if (val !== '' && val !== ed.defaultValue) {
          nextAttrs[ed.name] = ed.kind === 'number' ? Number(val) : val;
        }
        if (ed.name === 'min') f.min = val || undefined;
        if (ed.name === 'max') f.max = val || undefined;
        if (ed.name === 'placeholder') f.placeholder = val || undefined;
      }
    }
    if (inputTypeSel) {
      const t = inputTypeSel.value?.value || 'text';
      if (t !== 'text') nextAttrs.type = t;
      if (f.type === 'email' && t !== 'email') f.type = 'text';
    }
    if (toastVariantSel) nextAttrs.variant = toastVariantSel.value?.value || 'info';
    if (toastTitleInput) nextAttrs.title = toastTitleInput.value?.value || f.label;
    if (toastDescInput && toastDescInput.value?.value) nextAttrs.description = toastDescInput.value.value;
    f.attrs = Object.keys(nextAttrs).length > 0 ? nextAttrs : undefined;

    renderAll();
    inspectorDrawer.close();
    toast.success(`Updated "${f.label}"`);
  });

  const delBtn = document.createElement('el-button');
  delBtn.setAttribute('variant', 'danger');
  delBtn.setAttribute('size', 'sm');
  delBtn.textContent = 'Delete Field';
  delBtn.addEventListener('click', () => {
    schema.fields = schema.fields.filter((x) => x.id !== inspectingFieldId);
    renderAll();
    inspectorDrawer.close();
    toast.info('Field removed');
  });

  actions.appendChild(saveBtn);
  actions.appendChild(delBtn);
  inspectorBody.appendChild(actions);

  inspectorDrawer.show();
}

function refreshExportModal() {
  const labels = { html: 'Vanilla HTML', react: 'React', vue: 'Vue 3 SFC' };
  exportFormatTrig.textContent = `Format: ${labels[exportFormat]} ▾`;
  exportCode.setAttribute('language', exportFormat === 'react' ? 'tsx' : 'html');
  exportCode.textContent = exportFormCode(schema, exportFormat);
}

function setPromptText(text) {
  requestAnimationFrame(() => {
    if (promptBar.value) promptBar.value.value = text;
    const ta = promptBar.shadowRoot?.querySelector('textarea');
    if (ta) ta.value = text;
  });
}

// 1. Prompt bar: write the form as you go (keep prompt text so users can refine it)
promptBar.addEventListener('submit', (e) => {
  const text = e.detail?.value || promptBar.value?.value || '';
  if (!text.trim()) return;
  const { schema: next, summary } = applyPromptToSchema(schema, text);
  schema = next;
  renderAll();
  toast.success(`Updated form: ${summary}`);
  setPromptText(text);
});

// 2. Starter template pills (also populate prompt bar with the generating prompt)
document.querySelectorAll('[data-template]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.getAttribute('data-template');
    const tmpl = TEMPLATES[key];
    schema = structuredClone(tmpl);
    renderAll();
    setPromptText(tmpl.prompt || '');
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
    const prevLen = schema.fields.length;
    const { schema: next, summary } = applyPromptToSchema(schema, `add ${type}`);
    if (pendingInsertIndex !== null && next.fields.length === prevLen + 1) {
      const added = next.fields.pop();
      next.fields.splice(Math.min(pendingInsertIndex, next.fields.length), 0, added);
    }
    pendingInsertIndex = null;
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

// 7. Data Sources tab: show available built-in & free live APIs with 1-click add
function addFieldFromDataSource(ds, multiple = true) {
  const baseName = ds.id.replace(/[^a-z0-9]+/g, '_');
  let name = baseName;
  let n = 2;
  while (schema.fields.some((f) => f.name === name)) name = `${baseName}_${n++}`;

  const field =
    ds.kind === 'remote'
      ? {
          id: name,
          name,
          label: ds.name,
          type: 'tags',
          attrs: {
            url: ds.url,
            'query-param': ds.queryParam,
            'label-key': ds.labelKey,
            'value-key': ds.valueKey,
            ...(multiple ? { multiple: true } : { multiple: false }),
          },
        }
      : {
          id: name,
          name,
          label: ds.name,
          type: multiple ? 'tags' : 'select',
          options: [...ds.options],
        };

  schema.fields = [...schema.fields, field];
  renderAll();
  const tabs = document.getElementById('main-tabs');
  if (tabs) tabs.setAttribute('value', 'live');
  toast.success(`Added "${ds.name}" (${ds.kind === 'remote' ? 'Live API' : 'Built-in'})`);
}

function renderDataSources() {
  const grid = document.getElementById('data-sources-grid');
  if (!grid) return;
  grid.innerHTML = '';

  for (const ds of DATA_SOURCES) {
    const card = document.createElement('div');
    card.className = 'source-card';

    const head = document.createElement('div');
    head.className = 'source-card-head';
    const h4 = document.createElement('h4');
    h4.textContent = ds.name;
    const badge = document.createElement('el-badge');
    badge.setAttribute('variant', ds.kind === 'remote' ? 'primary' : 'secondary');
    badge.textContent = ds.badge;
    head.appendChild(h4);
    head.appendChild(badge);

    const desc = document.createElement('p');
    desc.className = 'subtitle';
    desc.textContent = ds.description;

    const meta = document.createElement('div');
    meta.className = 'source-url';
    meta.textContent =
      ds.kind === 'remote'
        ? `${ds.url}?${ds.queryParam}={query}`
        : `${ds.options.slice(0, 5).join(', ')} (+${Math.max(0, ds.options.length - 5)} more)`;

    const actions = document.createElement('div');
    actions.className = 'source-actions';

    const multiBtn = document.createElement('el-button');
    multiBtn.setAttribute('size', 'sm');
    multiBtn.setAttribute('variant', 'primary');
    multiBtn.textContent = '+ Multi-Select';
    multiBtn.addEventListener('click', () => addFieldFromDataSource(ds, true));

    const singleBtn = document.createElement('el-button');
    singleBtn.setAttribute('size', 'sm');
    singleBtn.setAttribute('variant', 'ghost');
    singleBtn.textContent = ds.kind === 'remote' ? '+ Live Search' : '+ Select';
    singleBtn.addEventListener('click', () => addFieldFromDataSource(ds, false));

    actions.appendChild(multiBtn);
    actions.appendChild(singleBtn);

    card.appendChild(head);
    card.appendChild(desc);
    card.appendChild(meta);
    card.appendChild(actions);
    grid.appendChild(card);
  }
}

renderDataSources();
renderAll();
setPromptText(schema.prompt ?? TEMPLATES.onboarding.prompt);


