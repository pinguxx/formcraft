# FormCraft

**[Live Demo →](https://pinguxx.github.io/formcraft/)**

A zero-backend, **prompt-to-live form & intake builder** that assembles a real, validated form as you type — built as a real-world dogfooding app on [`@wcomp/elementum@^0.12.0`](https://github.com/pinguxx/Elementum).

## What It Exercises in `@wcomp/elementum`
- **`<el-prompt-input>`**: Incremental natural-language form editing with CJK IME composition guards.
- **`<el-form>` + FACE controls**: Real `checkValidity()`, `toFormData()`, and `reset()` across `<el-input>`, `<el-textarea>`, `<el-datepicker min max>`, `<el-select>` (multi-char typeahead), `<el-autocomplete multiple>`, `<el-dropzone>`, and `<el-checkbox>`.
- **`<el-table virtual>`**: Live Submissions log with 1-click **Seed 5,000 Rows** virtualization, `filter`, `aria-sort`, and `loading` skeleton simulation.
- **`<el-command>` (`⌘K`)**: Nested sub-page stack (`Templates`, `Add Field`) with `Backspace`/`Escape` popping.
- **`<el-dialog>` + nested `<el-dropdown>` + `<el-popover>` + `<el-drawer>`**: Export Code modal (Vanilla HTML / React / Vue 3) and Field Inspector slide-over with ref-counted scroll lock and nested `Escape` stacking.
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
