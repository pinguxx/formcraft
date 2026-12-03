let manifestMapPromise = null;

export function getFieldTag(field) {
  if (field.type === 'element' && field.tag) return field.tag;
  const map = {
    text: 'el-input',
    email: 'el-input',
    date: 'el-datepicker',
    select: 'el-select',
    tags: 'el-autocomplete',
    textarea: 'el-textarea',
    file: 'el-dropzone',
    checkbox: 'el-checkbox',
    dialog: 'el-dialog',
    toast: 'el-toast',
  };
  return map[field.type] || 'el-input';
}

export async function getComponentSchema(tagName) {
  if (!manifestMapPromise) {
    manifestMapPromise = import('@wcomp/elementum/custom-elements.json')
      .then((mod) => {
        const manifest = mod.default || mod;
        const map = new Map();
        for (const m of manifest.modules || []) {
          for (const decl of m.declarations || []) {
            if (decl.tagName) {
              map.set(decl.tagName.toLowerCase(), {
                tagName: decl.tagName,
                description: decl.description || '',
                attributes: Array.isArray(decl.attributes) ? decl.attributes : [],
                events: Array.isArray(decl.events) ? decl.events : [],
              });
            }
          }
        }
        return map;
      })
      .catch(() => new Map());
  }
  const map = await manifestMapPromise;
  return map.get(String(tagName || '').toLowerCase()) || {
    tagName,
    description: '',
    attributes: [],
    events: [],
  };
}

/**
 * Parse a CEM attribute type text (e.g. "boolean", "number", "'sm' | 'md' | 'lg'", "string")
 * into a UI control descriptor for the inspector drawer.
 */
export function parseAttrControl(attr) {
  const raw = String(attr?.type?.text || 'string').trim();
  const cleanDefault = attr?.default != null ? String(attr.default).replace(/^['"]|['"]$/g, '') : '';

  if (raw === 'boolean') {
    return { kind: 'boolean', defaultValue: cleanDefault === 'true' };
  }

  // Closed string union: e.g. "'sm' | 'md' | 'lg'"
  if (raw.includes('|')) {
    const parts = raw
      .split('|')
      .map((s) => s.trim())
      .filter((s) => /^['"].*['"]$/.test(s))
      .map((s) => s.slice(1, -1));
    if (parts.length > 0) {
      return { kind: 'enum', options: parts, defaultValue: cleanDefault || parts[0] };
    }
  }

  if (raw === 'number') {
    return { kind: 'number', defaultValue: cleanDefault };
  }

  return { kind: 'string', defaultValue: cleanDefault };
}
