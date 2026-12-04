# FormCraft

**[Live Demo →](https://pinguxx.github.io/formcraft/)**

A zero-backend, **prompt-to-live form & intake builder** that assembles a real, validated form as you type — built as a real-world dogfooding app on [`@wcomp/elementum@^0.12.0`](https://github.com/pinguxx/Elementum).

## Key Features
- **Prompt-Driven Builder (Sync + Incremental Edits)**: Edit a full form prompt and re-submit to update fields in place (preserving custom attributes), or issue incremental commands (`add ...`, `insert ... before/after ...`, `move ... up/down/to top`, `remove ...`, `require ...`, `rename ...`). Automatically infers `password`, `tel`, `email`, `url`, `date`, `select`, `tags`, `file`, `dialog`, `toast`, and any explicit `<el-*>` tag.
- **Starter Presets with Live Prompts**: One-click templates (**Client Onboarding**, **Enterprise Release & Security Intake**, **Bug Report & Triage**, **Event RSVP**, **Blank**) populate both the form and the prompt box so you can inspect and refine the generating prompt immediately.
- **CEM-Driven Field Inspector**: Slide-over `<el-drawer>` dynamically generated from `@wcomp/elementum/custom-elements.json` with an **Input Type** selector (`text`, `email`, `password`, `tel`, `url`, `number`, `search`, `date`, `time`), live attribute controls, emitted event badges, and editable `dialog` / `toast` blocks.
- **Drag, Button, & Inline Insertion**: Reorder fields with drag-and-drop (`createReorderBehavior`), `↑`/`↓` buttons, or prompt commands, and insert new fields anywhere with inline `+` dividers.
- **Live Data Sources Tab**: 4 zero-auth live REST APIs (GitHub Repositories, REST Countries, Open-Meteo Cities, Open Library Books) + 3 built-in datasets wired into `<el-autocomplete>` and `<el-select>`.
- **Connect Your Agent Tab**: Copy-ready snippets for Elementum **MCP**, **A2UI**, and **WebMCP** (`createAgentSession` with batch `act({ steps })`, `data-agent-confirm`, and 1-click Undo).
- **Code Export**: Export the live form to **Vanilla HTML (zero build)**, **React (`@wcomp/elementum/react`)**, or **Vue 3 SFC**.

## What It Exercises in `@wcomp/elementum`
- **`<el-prompt-input>`**: Natural-language form editing with CJK IME composition guards.
- **`<el-form>` + FACE controls**: Real `checkValidity()`, `toFormData()`, and `reset()` across `<el-input>`, `<el-textarea>`, `<el-datepicker min max>`, `<el-select>`, `<el-autocomplete multiple>`, `<el-slider>` (bounds + floating thumb tooltip), `<el-rating>`, `<el-otp-input>`, `<el-dropzone>`, `<el-checkbox>`, and `<el-switch>`, with lazy full-catalog loading for any of the 115 components.
- **`<el-table virtual>`**: Live Submissions log with 1-click **Seed 5,000 Rows** virtualization, `filter`, `aria-sort`, and `loading` skeleton simulation.
- **`<el-command>` (`⌘K`)**: Nested sub-page stack (`Templates`, `Add Field`) with `Backspace`/`Escape` popping.
- **`<el-dialog>` + nested `<el-dropdown>` + `<el-popover>` + `<el-drawer>`**: Export modal and Field Inspector with ref-counted scroll lock and nested `Escape` stacking.
- **`<el-tree-view>`**: Live form outline with first-letter typeahead.

## Run Locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```
