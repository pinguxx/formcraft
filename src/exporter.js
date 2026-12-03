function escAttr(s) {
  return String(s ?? '').replace(/"/g, '&quot;');
}

function tagToReactName(tag) {
  return String(tag || 'el-input')
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

function attrsToHtml(attrs = {}) {
  let out = '';
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === '' || v === false) continue;
    if (v === true) out += ` ${k}`;
    else out += ` ${k}="${escAttr(v)}"`;
  }
  return out;
}

function attrsToJsx(attrs = {}) {
  let out = '';
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === '' || v === false) continue;
    const prop = k.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    if (v === true) out += ` ${prop}`;
    else if (typeof v === 'number') out += ` ${prop}={${v}}`;
    else out += ` ${prop}="${escAttr(v)}"`;
  }
  return out;
}

function fieldToHtml(f) {
  const req = f.required ? ' required' : '';
  const ph = f.placeholder && !f.attrs?.placeholder ? ` placeholder="${escAttr(f.placeholder)}"` : '';
  const extra = attrsToHtml(f.attrs);
  if (f.type === 'dialog') {
    const title = escAttr(f.attrs?.title || f.label);
    return `  <el-button type="button" variant="secondary" onclick="document.getElementById('${f.id}-dlg').showModal()">${f.label}</el-button>\n  <el-dialog id="${f.id}-dlg" title="${title}">\n    <p>${f.content || ''}</p>\n  </el-dialog>`;
  }
  if (f.type === 'toast') {
    const variant = f.attrs?.variant || 'info';
    const title = escAttr(f.attrs?.title || f.label);
    const desc = escAttr(f.attrs?.description || '');
    return `  <el-button type="button" variant="secondary" onclick="toast.${variant}('${title}', { description: '${desc}' })">${f.label}</el-button>`;
  }
  if (f.type === 'element' && f.tag) {
    const inner = f.content ? f.content : '';
    return `  <label>${f.label}\n    <${f.tag} name="${f.name}"${req}${extra}>${inner}</${f.tag}>\n  </label>`;
  }
  if (f.type === 'date') {
    const min = f.min && !f.attrs?.min ? ` min="${escAttr(f.min)}"` : '';
    const max = f.max && !f.attrs?.max ? ` max="${escAttr(f.max)}"` : '';
    return `  <label>${f.label}\n    <el-datepicker name="${f.name}"${min}${max}${req}${extra}></el-datepicker>\n  </label>`;
  }
  if (f.type === 'select') {
    const opts = escAttr(JSON.stringify(f.options || []));
    return `  <label>${f.label}\n    <el-select name="${f.name}" options="${opts}"${req}${extra}></el-select>\n  </label>`;
  }
  if (f.type === 'tags') {
    const opts = escAttr(JSON.stringify(f.options || []));
    return `  <label>${f.label}\n    <el-autocomplete name="${f.name}" multiple options="${opts}" placeholder="Type to add tags..."${extra}></el-autocomplete>\n  </label>`;
  }
  if (f.type === 'textarea') {
    return `  <label>${f.label}\n    <el-textarea name="${f.name}"${ph}${req}${extra}></el-textarea>\n  </label>`;
  }
  if (f.type === 'file') {
    return `  <label>${f.label}\n    <el-dropzone name="${f.name}"${extra}></el-dropzone>\n  </label>`;
  }
  if (f.type === 'checkbox') {
    return `  <el-checkbox name="${f.name}"${req}${extra}>${f.label}</el-checkbox>`;
  }
  const inputType = f.type === 'email' && !f.attrs?.type ? ' type="email"' : '';
  return `  <label>${f.label}\n    <el-input name="${f.name}"${inputType}${ph}${req}${extra}></el-input>\n  </label>`;
}

export function exportFormCode(schema, format = 'html') {
  if (format === 'react') {
    const imports = new Set(['ElForm', 'ElButton']);
    const lines = schema.fields.map((f) => {
      const req = f.required ? ' required' : '';
      const extra = attrsToJsx(f.attrs);
      if (f.type === 'element' && f.tag) {
        const comp = tagToReactName(f.tag);
        imports.add(comp);
        return f.content
          ? `      <label>${f.label}<${comp} name="${f.name}"${req}${extra}>${f.content}</${comp}></label>`
          : `      <label>${f.label}<${comp} name="${f.name}"${req}${extra} /></label>`;
      }
      if (f.type === 'date') {
        imports.add('ElDatepicker');
        const min = f.min && !f.attrs?.min ? ` min="${f.min}"` : '';
        const max = f.max && !f.attrs?.max ? ` max="${f.max}"` : '';
        return `      <label>${f.label}<ElDatepicker name="${f.name}"${min}${max}${req}${extra} /></label>`;
      }
      if (f.type === 'select') {
        imports.add('ElSelect');
        return `      <label>${f.label}<ElSelect name="${f.name}" options={${JSON.stringify(f.options || [])}}${req}${extra} /></label>`;
      }
      if (f.type === 'tags') {
        imports.add('ElAutocomplete');
        return `      <label>${f.label}<ElAutocomplete name="${f.name}" multiple options={${JSON.stringify(f.options || [])}}${extra} /></label>`;
      }
      if (f.type === 'textarea') {
        imports.add('ElTextarea');
        return `      <label>${f.label}<ElTextarea name="${f.name}"${req}${extra} /></label>`;
      }
      if (f.type === 'file') {
        imports.add('ElDropzone');
        return `      <label>${f.label}<ElDropzone name="${f.name}"${extra} /></label>`;
      }
      if (f.type === 'checkbox') {
        imports.add('ElCheckbox');
        return `      <ElCheckbox name="${f.name}"${req}${extra}>${f.label}</ElCheckbox>`;
      }
      imports.add('ElInput');
      return `      <label>${f.label}<ElInput name="${f.name}" type="${f.attrs?.type || (f.type === 'email' ? 'email' : 'text')}"${req}${extra} /></label>`;
    });

    return `import '@wcomp/elementum/tokens.css';
import { ${Array.from(imports).join(', ')} } from '@wcomp/elementum/react';

export function GeneratedForm() {
  return (
    <ElForm onSubmit={(e) => console.log(Object.fromEntries(e.currentTarget.toFormData()))}>
      <h2>${schema.title}</h2>
${lines.join('\n')}
      <ElButton type="submit" variant="primary">Submit</ElButton>
    </ElForm>
  );
}`;
  }

  if (format === 'vue') {
    return `<script setup>
import '@wcomp/elementum/tokens.css';
import '@wcomp/elementum';
function onSubmit(e) {
  console.log(Object.fromEntries(e.currentTarget.toFormData()));
}
</script>

<template>
  <el-form @submit.prevent="onSubmit">
    <h2>${schema.title}</h2>
${schema.fields.map(fieldToHtml).join('\n')}
    <el-button type="submit" variant="primary">Submit</el-button>
  </el-form>
</template>`;
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${schema.title}</title>
  <link rel="stylesheet" href="https://unpkg.com/@wcomp/elementum@0.11.0/src/tokens.css" />
  <script type="module" src="https://unpkg.com/@wcomp/elementum@0.11.0"></script>
</head>
<body>
  <el-form id="app-form">
    <h2>${schema.title}</h2>
${schema.fields.map(fieldToHtml).join('\n')}
    <el-button type="submit" variant="primary">Submit</el-button>
  </el-form>
</body>
</html>`;
}
