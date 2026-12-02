# DESIGN.md — FormCraft

## Product Opinion
- **Who uses this:** Freelancers, agencies, and engineers who want to describe an intake/onboarding form in plain language, test real validation immediately, and copy production-ready HTML, React, or Vue code.
- **Core feeling:** Crisp editorial workbench — calm paper/ink contrast, zero visual noise, instant live feedback as you type.
- **What we refuse to look like:** Generic dark-mode neon/purple SaaS dashboards or drag-and-drop canvas clutter.
- **Primary action:** Typing a prompt into `<el-prompt-input>` or submitting the live `<el-form>`.

## Visual Tokens
- `--el-color-primary`: `#2563eb` (Cobalt Ink)
- `--el-radius-md`: `8px`
- `--el-font-sans`: `'Inter', system-ui, -apple-system, sans-serif`
- Light & dark modes handled exclusively via `@wcomp/elementum/tokens.css` and `<el-theme-switch>`.
