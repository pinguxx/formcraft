import { matchDataSource } from './data-sources.js';

export const TEMPLATES = {
  onboarding: {
    title: 'Client Onboarding Form',
    prompt: 'title: Client Onboarding Form, company name, work email, kickoff date between 2026-01-01 and 2026-12-31, plan tier select (Starter, Pro, Enterprise), project tags (Design System, Web Components, Migration, Accessibility, AI Agents), signed MSA file upload, project goals textarea',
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
    prompt: 'title: Bug Report & Triage, summary, severity select (Critical, High, Medium, Low), detected date between 2025-01-01 and 2026-12-31, affected components tags (el-table, el-datepicker, el-dialog, el-select, el-autocomplete, el-command), reproduction steps textarea',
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
    prompt: 'title: Event RSVP, full name, email, arrival date between 2026-06-01 and 2026-06-15, dietary preference select (None, Vegetarian, Vegan, Gluten-Free), bringing a guest checkbox',
    fields: [
      { id: 'full_name', name: 'full_name', label: 'Full Name', type: 'text', placeholder: 'Jane Doe', required: true },
      { id: 'email', name: 'email', label: 'Email', type: 'email', placeholder: 'jane@example.com', required: true },
      { id: 'arrival', name: 'arrival', label: 'Arrival Date', type: 'date', min: '2026-06-01', max: '2026-06-15', required: true },
      { id: 'dietary', name: 'dietary', label: 'Dietary Preference', type: 'select', options: ['None', 'Vegetarian', 'Vegan', 'Gluten-Free'] },
      { id: 'plus_one', name: 'plus_one', label: 'Bringing a guest', type: 'checkbox' },
    ],
  },
  enterprise: {
    title: 'Enterprise Release & Security Intake',
    prompt: 'title: Enterprise Release & Security Intake, el-callout for SOC2 Pre-Release Check, release name, security owner email, target deploy date between 2026-01-01 and 2026-12-31, risk tier select (Tier 0 — Critical, Tier 1 — High, Tier 2 — Standard, Tier 3 — Low), affected github repositories, el-slider for Canary Rollout %, el-rating for Readiness Confidence, el-otp-input for Approval MFA Code, pen-test audit report file upload, dialog for Review Rollback & SLA Modal, toast for Fire Dry-Run Approval Toast, I confirm rollback playbooks are verified checkbox',
    fields: [
      { id: 'compliance_note', name: 'compliance_note', label: 'SOC2 Pre-Release Check', type: 'element', tag: 'el-callout', content: 'All Tier 0/1 releases require a target deploy window, GitHub repo link, and MFA sign-off code.', attrs: { variant: 'info' } },
      { id: 'release_name', name: 'release_name', label: 'Release Name', type: 'text', placeholder: 'v2.4.0 — Payments Cutover', required: true },
      { id: 'owner_email', name: 'owner_email', label: 'Security Owner Email', type: 'email', placeholder: 'secops@company.com', required: true },
      { id: 'deploy_date', name: 'deploy_date', label: 'Target Deploy Date', type: 'date', min: '2026-01-01', max: '2026-12-31', required: true },
      { id: 'risk_tier', name: 'risk_tier', label: 'Risk Tier', type: 'select', options: ['Tier 0 — Critical', 'Tier 1 — High', 'Tier 2 — Standard', 'Tier 3 — Low'], required: true },
      { id: 'github_repos', name: 'github_repos', label: 'Affected GitHub Repositories', type: 'tags', attrs: { url: 'https://api.github.com/search/repositories', 'query-param': 'q', 'label-key': 'full_name', 'value-key': 'html_url' } },
      { id: 'rollout_pct', name: 'rollout_pct', label: 'Canary Rollout %', type: 'element', tag: 'el-slider', attrs: { min: 0, max: 100, value: 25 } },
      { id: 'confidence', name: 'confidence', label: 'Readiness Confidence', type: 'element', tag: 'el-rating', attrs: { max: 5, value: 4 } },
      { id: 'mfa_code', name: 'mfa_code', label: 'Approval MFA Code', type: 'element', tag: 'el-otp-input', attrs: { length: 6 } },
      { id: 'audit_pdf', name: 'audit_pdf', label: 'Pen-Test / Audit Report', type: 'file' },
      { id: 'sla_dialog', name: 'sla_dialog', label: 'Review Rollback & SLA Modal', type: 'dialog', attrs: { title: 'Rollback & Incident SLA' }, content: 'If p99 latency exceeds 250ms or error rate exceeds 0.5% within 15 minutes of canary cutover, automated rollback must be triggered immediately.' },
      { id: 'dry_run_toast', name: 'dry_run_toast', label: 'Fire Dry-Run Approval Toast', type: 'toast', attrs: { variant: 'success', title: 'Dry-run passed', description: 'All 4 pre-flight security checks succeeded.' } },
      { id: 'attestation', name: 'attestation', label: 'I confirm rollback playbooks are verified', type: 'checkbox', required: true },
    ],
  },
  blank: {
    title: 'Dynamic Form',
    prompt: '',
    fields: [],
  },
};

const TAG_TO_FIELD_TYPE = {
  'el-input': 'text',
  'el-datepicker': 'date',
  'el-select': 'select',
  'el-autocomplete': 'tags',
  'el-textarea': 'textarea',
  'el-dropzone': 'file',
  'el-checkbox': 'checkbox',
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

function tagToLabel(tag) {
  return titleCase(tag.replace(/^el-/, '').replace(/-/g, ' '));
}

/**
 * Deterministic natural-language incremental form schema parser.
 * Understands both plain English AND any explicit Elementum tag (`el-*`):
 * - "el-input for name" -> <el-input name="name"> labeled "Name"
 * - "add el-rating for satisfaction" -> <el-rating> labeled "Satisfaction"
 * - "add el-slider for budget" / "add el-otp-input for verification code"
 * - "add start date between 2026-01-01 and 2026-12-31"
 * - "add plan select (Starter, Pro, Enterprise)"
 * - "require email" / "optional notes" / "remove tags" / "title: Vendor Intake"
 */
export function applyPromptToSchema(current, rawPrompt) {
  const prompt = String(rawPrompt || '').trim();
  if (!prompt) return { schema: current, summary: '' };

  let title = current.title;
  const previousByName = new Map(current.fields.map((f) => [f.name, f]));
  const clauses = prompt
    .split(/,(?![^()]*\))|;|\n/)
    .map((s) => s.trim())
    .filter(Boolean);

  const INCREMENTAL_VERB_RE = /^(?:add|insert|remove|delete|drop|move|require|make\s+required|optional|make\s+optional)\b/i;
  const TITLE_ONLY_RE = /^(?:title|rename(?:\s+form)?(?:\s+to)?)\s*[:\-]?\s*(.+)$/i;
  const isIncrementalEdit =
    clauses.every((c) => INCREMENTAL_VERB_RE.test(c)) ||
    (clauses.length === 1 && TITLE_ONLY_RE.test(clauses[0]));

  let fields = isIncrementalEdit
    ? current.fields.map((f) => ({ ...f, options: f.options ? [...f.options] : undefined }))
    : [];
  const actions = [];

  for (const clause of clauses) {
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
        (f) =>
          !f.label.toLowerCase().includes(target) &&
          !f.name.toLowerCase().includes(target) &&
          !(f.tag && f.tag.toLowerCase().includes(target))
      );
      if (fields.length < before) actions.push(`removed "${removeMatch[1].trim()}"`);
      continue;
    }

    // 3. Move field (move X up / down / to top / to bottom / before Y / after Y)
    const moveMatch = /^move\s+(.+?)\s+(up|down|to\s+top|to\s+bottom|before\s+.+|after\s+.+)$/i.exec(clause);
    if (moveMatch) {
      const target = moveMatch[1].trim().toLowerCase();
      const dir = moveMatch[2].trim().toLowerCase();
      const idx = fields.findIndex(
        (f) => f.label.toLowerCase().includes(target) || f.name.toLowerCase().includes(target)
      );
      if (idx !== -1) {
        const [item] = fields.splice(idx, 1);
        let nextIdx = idx;
        if (dir === 'up') nextIdx = Math.max(0, idx - 1);
        else if (dir === 'down') nextIdx = Math.min(fields.length, idx + 1);
        else if (dir === 'to top') nextIdx = 0;
        else if (dir === 'to bottom') nextIdx = fields.length;
        else if (dir.startsWith('before ') || dir.startsWith('after ')) {
          const isAfter = dir.startsWith('after ');
          const anchor = dir.replace(/^(?:before|after)\s+/, '').trim();
          const aIdx = fields.findIndex(
            (f) => f.label.toLowerCase().includes(anchor) || f.name.toLowerCase().includes(anchor)
          );
          nextIdx = aIdx === -1 ? idx : aIdx + (isAfter ? 1 : 0);
        }
        fields.splice(nextIdx, 0, item);
        actions.push(`moved "${item.label}" ${dir}`);
      }
      continue;
    }

    // 4. Toggle required / optional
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

    // 5. Add field or arbitrary <el-*> component (with optional "before X" / "after X" / "at top")
    let insertAt = null;
    let workingClause = clause;
    const posMatch = /\s+(before|after)\s+([a-z0-9 _-]+)$/i.exec(workingClause);
    if (posMatch) {
      const anchor = posMatch[2].trim().toLowerCase();
      const aIdx = fields.findIndex(
        (f) => f.label.toLowerCase().includes(anchor) || f.name.toLowerCase().includes(anchor)
      );
      if (aIdx !== -1) {
        insertAt = aIdx + (posMatch[1].toLowerCase() === 'after' ? 1 : 0);
        workingClause = workingClause.slice(0, posMatch.index).trim();
      }
    } else if (/\s+(?:at\s+top|at\s+the\s+top|first)$/i.test(workingClause)) {
      insertAt = 0;
      workingClause = workingClause.replace(/\s+(?:at\s+top|at\s+the\s+top|first)$/i, '').trim();
    }

    const stripped = workingClause.replace(/^(?:add|include|with|create|insert)\s+(?:a\s+|an\s+)?/i, '').trim();
    const required = /\brequired\b/i.test(stripped);

    // Extract explicit <el-*> tag first (before stripping keywords like "input" or "select")
    const tagMatch = /\b(el-[a-z][a-z0-9-]*)\b/i.exec(stripped);
    const explicitTag = tagMatch ? tagMatch[1].toLowerCase() : null;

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
      .replace(/\b(el-[a-z][a-z0-9-]*)\b/gi, '')
      .replace(/\([^)]*\)/g, '')
      .replace(/between\s+\d{4}-\d{2}-\d{2}\s+(?:and|to|-)\s+\d{4}-\d{2}-\d{2}/gi, '')
      .replace(/\b(?:required|optional|field|input|select|dropdown|picker|datepicker|textarea|upload|dropzone|checkbox|tags|autocomplete|switch|slider|rating|otp|number)\b/gi, '')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/^(?:for|called|named|labeled|labelled|with\s+label|of|:|-)\s+/i, '')
      .trim();

    let type = 'text';
    let tag;
    let attrs;
    const matchedSource = matchDataSource(stripped);
    const wantsMulti = /\b(multiselect|multi-select|multi\s+select|tags|chips)\b/i.test(stripped);

    if (explicitTag) {
      if (TAG_TO_FIELD_TYPE[explicitTag]) {
        type = TAG_TO_FIELD_TYPE[explicitTag];
        if (type === 'text' && /\b(email|e-mail)\b/i.test(stripped)) type = 'email';
        if (type === 'select' && !options) options = matchedSource?.options || ['Option A', 'Option B', 'Option C'];
        if (type === 'tags') {
          if (matchedSource?.kind === 'remote') {
            attrs = {
              url: matchedSource.url,
              'query-param': matchedSource.queryParam,
              'label-key': matchedSource.labelKey,
              'value-key': matchedSource.valueKey,
            };
          } else if (!options) {
            options = matchedSource?.options || ['Frontend', 'Backend', 'Design', 'DevOps'];
          }
        }
      } else {
        type = 'element';
        tag = explicitTag;
      }
    } else if (wantsMulti || (matchedSource?.kind === 'remote') || /\b(tags|skills|autocomplete|chips)\b/i.test(stripped)) {
      type = 'tags';
      if (matchedSource?.kind === 'remote') {
        attrs = {
          url: matchedSource.url,
          'query-param': matchedSource.queryParam,
          'label-key': matchedSource.labelKey,
          'value-key': matchedSource.valueKey,
        };
      } else {
        options = options || matchedSource?.options || ['Frontend', 'Backend', 'Design', 'DevOps', 'Security'];
      }
    } else if (/\b(date|datepicker|deadline|birthday|launch|start|arrival)\b/i.test(stripped) || min || max) {
      type = 'date';
    } else if (/\b(email|e-mail)\b/i.test(stripped)) {
      type = 'email';
    } else if (/\b(select|dropdown|tier|plan|country|priority|status|severity)\b/i.test(stripped) || options) {
      type = 'select';
      if (!options) {
        if (matchedSource?.options) options = [...matchedSource.options];
        else if (/priority|severity/i.test(stripped)) options = ['Low', 'Medium', 'High', 'Critical'];
        else options = ['Option A', 'Option B', 'Option C'];
      }
    } else if (/\b(file|upload|attachment|contract|resume|dropzone|pdf)\b/i.test(stripped)) {
      type = 'file';
    } else if (/\b(notes|description|bio|comments|message|textarea|details|steps)\b/i.test(stripped)) {
      type = 'textarea';
    } else if (/\b(checkbox|agree|terms|consent|subscribe|guest)\b/i.test(stripped)) {
      type = 'checkbox';
    } else if (/\b(switch|toggle)\b/i.test(stripped)) {
      type = 'element';
      tag = 'el-switch';
    } else if (/\b(slider|range)\b/i.test(stripped)) {
      type = 'element';
      tag = 'el-slider';
    } else if (/\b(rating|stars)\b/i.test(stripped)) {
      type = 'element';
      tag = 'el-rating';
    } else if (/\b(otp|verification\s+code|pin)\b/i.test(stripped)) {
      type = 'element';
      tag = 'el-otp-input';
    } else if (explicitTag === 'el-dialog' || /\b(dialog|modal)\b/i.test(stripped)) {
      type = 'dialog';
      attrs = { title: titleCase(cleanLabel || 'Dialog Title') };
    } else if (explicitTag === 'el-toast' || explicitTag === 'el-toaster' || /\b(toast|notification)\b/i.test(stripped)) {
      type = 'toast';
      attrs = { variant: 'info', title: titleCase(cleanLabel || 'Notification'), description: 'Triggered from form action.' };
    } else if (/\b(number|quantity|amount|budget)\b/i.test(stripped)) {
      type = 'element';
      tag = 'el-number-field';
    } else if (/\b(password|passcode|secret)\b/i.test(stripped)) {
      type = 'text';
      attrs = { ...(attrs || {}), type: 'password' };
    } else if (/\b(phone|tel|mobile)\b/i.test(stripped)) {
      type = 'text';
      attrs = { ...(attrs || {}), type: 'tel' };
    } else if (/\b(url|website|homepage)\b/i.test(stripped)) {
      type = 'text';
      attrs = { ...(attrs || {}), type: 'url' };
    }

    cleanLabel = cleanLabel.replace(/\b(?:multiselect|multi-select|multi\s+select)\b/gi, '').replace(/\s+/g, ' ').trim();
    if (!cleanLabel) {
      cleanLabel = matchedSource ? matchedSource.name : tag ? tagToLabel(tag) : titleCase(type);
    }
    const label = titleCase(cleanLabel);
    const baseName = slugify(label);
    let name = baseName;
    let suffix = 2;
    while (fields.some((f) => f.name === name)) {
      name = `${baseName}_${suffix++}`;
    }

    const prev = !isIncrementalEdit ? previousByName.get(name) : null;
    const mergedAttrs = prev?.attrs || attrs ? { ...(prev?.attrs || {}), ...(attrs || {}) } : undefined;
    const newField = {
      id: name,
      name,
      label,
      type,
      tag,
      content: prev?.content,
      attrs: mergedAttrs,
      required: required || Boolean(prev?.required),
      min: min || prev?.min || undefined,
      max: max || prev?.max || undefined,
      options: options || prev?.options,
      placeholder: prev?.placeholder || (type === 'email' ? 'name@company.com' : type === 'text' ? `Enter ${label.toLowerCase()}...` : undefined),
    };
    if (insertAt !== null) {
      fields.splice(insertAt, 0, newField);
    } else {
      fields.push(newField);
    }
    actions.push(`${isIncrementalEdit ? 'added' : 'synced'} ${label} (${matchedSource?.kind === 'remote' ? `live API: ${matchedSource.name}` : tag || type})`);
  }

  return {
    schema: { title, fields },
    summary: isIncrementalEdit
      ? (actions.length > 0 ? actions.join(', ') : 'No changes detected')
      : `updated ${fields.length} field${fields.length === 1 ? '' : 's'}`,
  };
}
