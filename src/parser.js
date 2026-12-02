export const TEMPLATES = {
  onboarding: {
    title: 'Client Onboarding Form',
    fields: [
      { id: 'company', name: 'company', label: 'Company Name', type: 'text', placeholder: 'Acme Corp', required: true },
      { id: 'email', name: 'email', label: 'Work Email', type: 'email', placeholder: 'alex@acme.com', required: true },
      { id: 'start_date', name: 'start_date', label: 'Kickoff Date', type: 'date', min: '2026-01-01', max: '2026-12-31', required: true },
      { id: 'plan', name: 'plan', label: 'Plan Tier', type: 'select', options: ['Starter', 'Pro', 'Enterprise'], required: true },
      { id: 'tags', name: 'tags', label: 'Project Tags', type: 'tags', options: ['Design System', 'Web Components', 'Migration', 'Accessibility', 'AI Agents'] },
      { id: 'contract', name: 'contract', label: 'Signed MSA / Brief', type: 'file' },
      { id: 'notes', name: 'notes', label: 'Project Goals', type: 'textarea', placeholder: 'Share key milestones...' },
    ],
  },
  bug: {
    title: 'Bug Report & Triage',
    fields: [
      { id: 'summary', name: 'summary', label: 'Summary', type: 'text', placeholder: 'Short description of the issue', required: true },
      { id: 'severity', name: 'severity', label: 'Severity', type: 'select', options: ['Critical', 'High', 'Medium', 'Low'], required: true },
      { id: 'detected_on', name: 'detected_on', label: 'Detected Date', type: 'date', min: '2025-01-01', max: '2026-12-31', required: true },
      { id: 'components', name: 'components', label: 'Affected Components', type: 'tags', options: ['el-table', 'el-datepicker', 'el-dialog', 'el-select', 'el-autocomplete', 'el-command'] },
      { id: 'repro', name: 'repro', label: 'Reproduction Steps', type: 'textarea', placeholder: '1. Open...\n2. Press...', required: true },
    ],
  },
  rsvp: {
    title: 'Event RSVP',
    fields: [
      { id: 'full_name', name: 'full_name', label: 'Full Name', type: 'text', placeholder: 'Jane Doe', required: true },
      { id: 'email', name: 'email', label: 'Email', type: 'email', placeholder: 'jane@example.com', required: true },
      { id: 'arrival', name: 'arrival', label: 'Arrival Date', type: 'date', min: '2026-06-01', max: '2026-06-15', required: true },
      { id: 'dietary', name: 'dietary', label: 'Dietary Preference', type: 'select', options: ['None', 'Vegetarian', 'Vegan', 'Gluten-Free'] },
      { id: 'plus_one', name: 'plus_one', label: 'Bringing a guest', type: 'checkbox' },
    ],
  },
  blank: {
    title: 'Untitled Form',
    fields: [],
  },
};

function slugify(str) {
  return String(str || 'field')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '') || 'field';
}

function titleCase(str) {
  return String(str || '')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Deterministic natural-language incremental form schema parser.
 * Understands commands like:
 * - "title: Vendor Intake"
 * - "add start date between 2026-01-01 and 2026-12-31"
 * - "add plan select (Starter, Pro, Enterprise)"
 * - "add country select"
 * - "add skills tags"
 * - "add contract upload"
 * - "require email" / "optional notes"
 * - "remove tags"
 */
export function applyPromptToSchema(current, rawPrompt) {
  const prompt = String(rawPrompt || '').trim();
  if (!prompt) return { schema: current, summary: '' };

  let title = current.title;
  let fields = current.fields.map((f) => ({ ...f, options: f.options ? [...f.options] : undefined }));
  const actions = [];

  // Split on commas or " and " outside parentheses
  const clauses = prompt
    .split(/,(?![^()]*\))|;|\n/)
    .map((s) => s.trim())
    .filter(Boolean);

  for (const clause of clauses) {
    const lower = clause.toLowerCase();

    // 1. Rename title
    const titleMatch = /^(?:title|rename(?:\s+form)?(?:\s+to)?)\s*[:\-]?\s*(.+)$/i.exec(clause);
    if (titleMatch) {
      title = titleCase(titleMatch[1]);
      actions.push(`renamed form to "${title}"`);
      continue;
    }

    // 2. Remove field
    const removeMatch = /^(?:remove|delete|drop)\s+(.+)$/i.exec(clause);
    if (removeMatch) {
      const target = removeMatch[1].trim().toLowerCase();
      const before = fields.length;
      fields = fields.filter(
        (f) => !f.label.toLowerCase().includes(target) && !f.name.toLowerCase().includes(target)
      );
      if (fields.length < before) actions.push(`removed "${removeMatch[1].trim()}"`);
      continue;
    }

    // 3. Toggle required / optional
    const reqMatch = /^(require|make\s+required|optional|make\s+optional)\s+(.+)$/i.exec(clause);
    if (reqMatch) {
      const isReq = !reqMatch[1].toLowerCase().includes('optional');
      const target = reqMatch[2].trim().toLowerCase();
      const hit = fields.find(
        (f) => f.label.toLowerCase().includes(target) || f.name.toLowerCase().includes(target)
      );
      if (hit) {
        hit.required = isReq;
        actions.push(`marked "${hit.label}" ${isReq ? 'required' : 'optional'}`);
      }
      continue;
    }

    // 4. Add field (explicit "add ..." or bare description)
    const stripped = clause.replace(/^(?:add|include|with|create)\s+(?:a\s+|an\s+)?/i, '').trim();
    const required = /\brequired\b/i.test(stripped);

    // Extract options in parentheses: "(Option A, Option B)"
    let options;
    const optMatch = /\(([^)]+)\)/.exec(stripped);
    if (optMatch) {
      options = optMatch[1].split(',').map((s) => s.trim()).filter(Boolean);
    }

    // Extract date range: "between YYYY-MM-DD and YYYY-MM-DD"
    let min = '';
    let max = '';
    const rangeMatch = /between\s+(\d{4}-\d{2}-\d{2})\s+(?:and|to|-)\s+(\d{4}-\d{2}-\d{2})/i.exec(stripped);
    if (rangeMatch) {
      min = rangeMatch[1];
      max = rangeMatch[2];
    }

    let cleanLabel = stripped
      .replace(/\([^)]*\)/g, '')
      .replace(/between\s+\d{4}-\d{2}-\d{2}\s+(?:and|to|-)\s+\d{4}-\d{2}-\d{2}/gi, '')
      .replace(/\b(?:required|optional|field|input|select|dropdown|picker|datepicker|textarea|upload|dropzone|checkbox|tags|autocomplete)\b/gi, '')
      .trim();

    let type = 'text';
    if (/\b(date|datepicker|deadline|birthday|launch|start|arrival)\b/i.test(stripped) || min || max) {
      type = 'date';
    } else if (/\b(email|e-mail)\b/i.test(stripped)) {
      type = 'email';
    } else if (/\b(select|dropdown|tier|plan|country|priority|status|severity)\b/i.test(stripped) || options) {
      type = 'select';
      if (!options) {
        if (/country/i.test(stripped)) options = ['Brazil', 'Cameroon', 'Canada', 'Germany', 'Japan', 'United States'];
        else if (/priority|severity/i.test(stripped)) options = ['Low', 'Medium', 'High', 'Critical'];
        else options = ['Option A', 'Option B', 'Option C'];
      }
    } else if (/\b(tags|skills|autocomplete|chips)\b/i.test(stripped)) {
      type = 'tags';
      options = options || ['Frontend', 'Backend', 'Design', 'DevOps', 'Security'];
    } else if (/\b(file|upload|attachment|contract|resume|dropzone|pdf)\b/i.test(stripped)) {
      type = 'file';
    } else if (/\b(notes|description|bio|comments|message|textarea|details|steps)\b/i.test(stripped)) {
      type = 'textarea';
    } else if (/\b(checkbox|agree|terms|consent|subscribe|guest)\b/i.test(stripped)) {
      type = 'checkbox';
    }

    if (!cleanLabel) cleanLabel = titleCase(type);
    const label = titleCase(cleanLabel);
    const baseName = slugify(label);
    let name = baseName;
    let suffix = 2;
    while (fields.some((f) => f.name === name)) {
      name = `${baseName}_${suffix++}`;
    }

    fields.push({
      id: name,
      name,
      label,
      type,
      required,
      min: min || undefined,
      max: max || undefined,
      options,
      placeholder: type === 'email' ? 'name@company.com' : type === 'text' ? `Enter ${label.toLowerCase()}...` : undefined,
    });
    actions.push(`added ${label} (${type})`);
  }

  return {
    schema: { title, fields },
    summary: actions.length > 0 ? actions.join(', ') : 'No changes detected',
  };
}
