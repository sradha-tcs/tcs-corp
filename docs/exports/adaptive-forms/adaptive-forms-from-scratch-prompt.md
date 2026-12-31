# Prompt: build the Adaptive Forms (AEM Forms) block from scratch

Copy everything below the line into a new chat to rebuild the site's Adaptive Forms block (AEM Forms
for Edge Delivery Services in Universal Editor, theme TCS) on a new branch. It describes the
finished result of the branch `feature/html-to-eds-forms` (December 2026): every file, every
setting, the design and the checks. Section 13 is a shorter prompt for authoring a new form with
the finished block.

---

## 1. Goal

Build the **Adaptive Form** block for this AEM Edge Delivery Services site (xwalk, Universal
Editor): forms authored in Universal Editor with the AEM Forms components (fields, panels, rules,
validation), rendered by `blocks/form`, in the site's form design (theme **TCS**, Figma below),
sending their data as JSON `{ formTitle, data }` to an authored **Submit URL**. It replaces the
custom Form Variations block (KB-D-127).

Work on a **new feature branch** (e.g. `feature/adaptive-forms`), never on `main`. Don't open a pull
request, push or merge unless I ask. Ask me before every commit and push.

## 2. Inputs

| Input | Value |
|---|---|
| Design (Figma) | https://www.figma.com/design/SEMTwPjjpp6tDJihN9Majl/TCS-Design-System-V2?node-id=9068-14622 (TCS Design System V2, the Form frame). Read it first (structure, screenshot, variables) for desktop 1440px, tablet and mobile. If the Figma request fails (403), stop and tell me: the file must be shared with the account of the Figma token in Settings → Agent permissions |
| Earlier Form frames (reference, the values of section 8) | Form 4880-113 / 4880-115 (desktop 1440px; tablet 11976-12374; mobile 11976-14632), Form 7754-9802 (colours), Form 7809-30126 (Request for services), Select Region (the dropdown list) |
| Forms boilerplate (source of the vendored code) | `https://github.com/adobe-rnd/aem-boilerplate-forms`, the version used: commit `172a99f` (15 December 2026) |
| AEM author | Needs the **AEM Forms add-on** (`fd/franklin/components/form/v1/form`, `core/fd/components/form/*`). Read only: never create, change or publish content there |
| Example forms (drafts) | Request for services, Partnerships, Internship (section 11) |

## 3. Read first (in this order)

1. `docs/handover/knowledge-base/README.md` and `agent-guidelines.md`; `blocks.md`, `authoring.md`,
   `accessibility.md`, `data-layer-and-analytics.md`, `security-privacy-consent.md`.
2. `AGENTS.md`: the AEM delivery rules, the Additional tab, dialog tabs, item children, accessibility,
   performance and privacy rules. Where AEM Forms differs, follow section 5 of this prompt.
3. `blocks/README.md` (README structure) and `tools/docs/blocks.json`.
4. `decorators/README.md`, `utils/README.md` (`isSafeUrl`, `toPublishedPath`, `getPlaceholders`,
   `announceNewTab`).
5. `docs/handover/knowledge-base/decision-log.md` (KB-D-127 and the decisions it depends on).
6. The forms boilerplate's README and the Adobe docs: AEM Forms for Edge Delivery Services,
   WYSIWYG authoring in Universal Editor (experienceleague.adobe.com).

Code wins over documentation: record any difference you find.

## 4. Architecture (what to build)

```
Universal Editor ── Adaptive Form (fd/franklin/components/form/v1/form) + field components (core/fd/components/form/*)
        │  publish: the form is delivered as its own JSON (fields, rules, properties), not as block cells
        ▼
Page HTML ── <div class="form block"> with a link to the form JSON
        │  blocks/form/form.js decorate(): fetch the form JSON → render fields (util.js, mappings.js, components/*)
        │  rules engine (rules/index.js + model/afb-runtime) in a web worker: rules, validation, visibility
        │  site additions: tcs-theme.js (header, labels, counters), tcs-conditions.js (Show only if),
        │                  tcs-buttons.js, tcs-layout.js, tcs-calendar.js, tcs-dates.js, tcs-score.js, tcs-entries.js
        ▼
Submit ── tcs-submit.js: POST JSON { formTitle, data } to the Submit URL (https or a site path)
          → form:result event (detail.ok, detail.reason) → data layer cmp:formSuccess / cmp:formError
Universal Editor ── scripts/form-editor-support.js renders and annotates the fields for in-place editing
```

## 5. Rules that apply (and the exceptions for AEM Forms)

- **Vendored code:** copy `blocks/form` and `scripts/form-editor-support.js|css` from the
  boilerplate (`172a99f`) unchanged. Change vendored files only where section 6 marks a *site
  change*, each with a `// site change:` or `// site addition:` comment. Exclude the vendored files
  from lint (`.eslintignore`, `.stylelintignore`) but lint every site file.
- **Runtime dependency exception (KB-D-127):** the AEM Forms rules engine (about 1 MB) loads only on
  pages with a form, in a web worker. No other new dependency.
- **Never modify `scripts/aem.js`.** No secrets, tokens, AEM program / environment IDs or author or
  publish hosts anywhere (that's why the AEM submit action, which needs the publish host, is replaced
  by the Submit URL).
- **Model names:** the site has its own `accordion` and `modal` blocks, so the forms' models are
  renamed **`form-accordion`** and **`form-modal`** (`SITE_MODEL_IDS` in `scripts/form-editor-support.js`).
- **No Additional tab** on the Adaptive Form and its components (AEM Forms models; the Section around
  the form gives spacing and anchors).
- **Mobile first** with the device widths of section 5.1 (`width >= …` media queries only at 600px
  and 1200px), `rem` units (px only in comments), block-scoped
  selectors (`.form.theme-tcs …`), semantic tokens where they exist, UI text from placeholders with
  an English fallback.
- **WCAG 2.2 AA** (KB-D-075): labels for every field (visually hidden when shown inside the field),
  errors linked with `aria-describedby`, the first invalid field focused on submit, a keyboard
  focus ring, Escape closes the calendar and lists, contrast at least 4.5:1 for text and 3:1 for
  field lines and icons, no transitions for reduced motion.
- **Privacy:** field values never in the data layer or the console.
- **Decision log:** add or update the forms entry (Proposed until I approve).

### 5.1 Devices and breakpoints

| Device | Widths | Media query | Figma frame |
|---|---|---|---|
| Mobile | 0px to 599px | none (the base styles, mobile first) | the mobile frame |
| Tablet | 600px to 1199px | `@media (width >= 600px)` | the tablet frame |
| Desktop | 1200px and above | `@media (width >= 1200px)` | the desktop frame (1440px) |

Use only these two breakpoints in every site file (`themes/tcs/tcs.css`, the site components' CSS,
any width check in JavaScript such as the row sharing of Show only if or the one-column layout).
The finished theme of December 2026 used 641, 768 and 1024px: don't copy those; map its values to
these devices (its "tablet" values apply from 600px, its "desktop" values from 1200px).

## 6. Files to create (complete inventory)

### 6.1 Vendored from the boilerplate (copy as is, unless marked *site change*)

| File | Purpose |
|---|---|
| `blocks/form/form.js` | Block entry: fetches the form JSON, renders fields, panels and repeatables, wires the rules engine. *Site changes:* imports and calls `useSubmitUrl` (`tcs-submit.js`), `decorateTcsForm` (`tcs-theme.js`), `applyConditions` (`tcs-conditions.js`), `styleButton` (`tcs-buttons.js`), `alignField` (`tcs-layout.js`) in `decorate`; `announceNewTab` for links; `getPlaceholders` |
| `blocks/form/form.css` | The boilerplate's base form styles (theme Default) |
| `blocks/form/util.js` | Field wrappers, labels, help text (`createHelpText`: Help text under the field, replaced by the error, `aria-live`), tooltips (`title`), error messages |
| `blocks/form/mappings.js` | Which component decorator renders which field. *Site change:* `customComponents = ['range', 'date-range', 'score', 'saved-entries', 'contact-card']` |
| `blocks/form/transform.js` | Transforms the form JSON (document-based forms) |
| `blocks/form/constant.js` | Constants (submit URLs, field types) |
| `blocks/form/submit.js` | The boilerplate's submit (AEM submit action); `submitSuccess` / `submitFailure` reused by `tcs-submit.js` |
| `blocks/form/functions.js` | Shared custom functions for rules (`getFullName`, `days`, `submitFormArrayToString`); used when a form has no Custom Functions Path |
| `blocks/form/integrations/recaptcha.js` | reCAPTCHA integration (Captcha component) |
| `blocks/form/rules/index.js` | Rules engine bootstrap; loads `customFunctionsPath` (form property) or `functions.js` |
| `blocks/form/rules/RuleEngineWorker.js` | The web worker running the engine |
| `blocks/form/rules/functions.js` | Built-in rule functions (always loaded) |
| `blocks/form/rules/functionRegistration.js` | Registers the built-in and the custom functions, preloads them |
| `blocks/form/rules/model/afb-runtime(.min).js`, `afb-events(.min).js`, `afb-formatters(.min).js` | AEM Forms runtime (model, events, formatters) |
| `blocks/form/rules/formula/index(.min).js` | Formula engine |
| `blocks/form/rules-doc/*` | Rule compiler / engine for document-based forms |
| `blocks/form/models/form-common/_*.json` (11) | Shared model parts: `_basic-fields`, `_basic-input-fields`, `_basic-input-default-value-fields`, `_basic-input-placeholder-fields`, `_basic-select-fields`, `_basic-validation-fields`, `_date-validation-fields`, `_number-validation-fields`, `_string-validation-fields`, `_script-validation-fields`, `_help-container`. *Site change:* `dependsOn` ("Show only if dropdown value equals") in the Basic fields |
| `blocks/form/models/form-components/_*.json` (19) | Component definitions and models: button, checkbox, checkbox-group, date-input, drop-down, email, file-input, fragment, image, multiline-input, number-input, panel, radio-group, recaptcha, reset-button, submit-button, telephone-input, text-input, text. *Site changes:* the Button's Link / Open in a new tab / Button style; the Dropdown's Alignment; `dependsOn` in the Text |
| `blocks/form/components/{accordion,modal,password,rating,tnc,wizard}/` | Out-of-the-box components (`.js`, `.css`, `_*.json`). *Site change:* accordion and modal models named `form-accordion` / `form-modal` |
| `blocks/form/components/{file,repeat,toggleable-link}/*.js`, `components/range/` | Out-of-the-box decorators (file upload, repeatable panels, links, range) |
| `blocks/form/themes/dark/dark.css` | The boilerplate's Dark theme |
| `scripts/form-editor-support.js` / `.css` | Universal Editor support for forms. *Site changes (section 10):* `SITE_MODEL_IDS`, `SITE_TEXT_COMPONENTS`, `instrumentFormsIn`, `healForms`, `renderAgain`, `applyChanges` / `renderFormBlock` off-page swap, `decorateTcsForm` after updates, a `formDefs` WeakMap |

### 6.2 Site files (write them; lint them; unit test the pure parts)

| File | Purpose |
|---|---|
| `blocks/form/_form.json` | The Adaptive Form definition, model (section 7.1) and the `form` filter (the 29 components of section 7.2); spreads `models/form-components/_*.json` and `components/*/_*.json` |
| `blocks/form/tcs-theme.js` | TCS theme: the header (Back pill, title, description) from the form properties, labels inside the fields, the textarea counter (`charactersLeft`), Send grey until complete; `backButtonEnabled` (`backButtonOption`, still reads the older on / off `backButton`) |
| `blocks/form/themes/tcs/tcs.css` | The TCS design (section 8), `.form.theme-tcs`; the page, main, last section and form as a flex column so a form at the end of the page reaches the bottom of the window |
| `blocks/form/tcs-submit.js` | `formTitleOf`, `submitUrlOf` (safe https or site path only, `isSafeUrl`), `withoutHidden` (drops fields hidden by Show only if), Saved Entries as lists, score units; POST `{ formTitle, data }`; `form:result` (`detail.ok`, `detail.reason`); minimum Saved Entries (`repeaterMinimum`) |
| `blocks/form/tcs-conditions.js` | Show only if dropdown value equals (`dependsOn`; the Contact Card's `showWhen`): hides for the runtime (`visible`), disables controls, chains, shares a row with the dropdown (`spanOf`, `sharedSpan`); always shown in the editor |
| `blocks/form/tcs-buttons.js` | Button: Link (page or URL; AEM pages at their published path, `toPublishedPath`), Open in a new tab (announced), Button style (Default, Primary, Secondary, Tertiary, Outline; Disabled = Enable Component off) |
| `blocks/form/tcs-layout.js` | Dropdown List Alignment (Left, Center, Right) for a dropdown narrower than the row |
| `blocks/form/tcs-calendar.js` | The site calendar for date fields (round days, the chosen day a blue circle, today ringed, min / max, keyboard, Escape; placeholders `chooseDate`, `previousMonth`, `nextMonth`, `clearDate`, `today`, `dateUnavailable`) |
| `blocks/form/tcs-dates.js` | Date Range rules (Start today or later; End after the nearest Start above it in the same panel; `dateNotPast`, `dateAfterStart`) |
| `blocks/form/tcs-score.js` | Score rules (CGPA 0 to 10, Percentage 0 to 100; `fieldCgpa`, `fieldPercentage`) |
| `blocks/form/tcs-entries.js` | Save Details ready only when every required field of the panel is valid |
| `blocks/form/components/date-range/` | Date Range (Start / End): Date Input with `fd:viewType: date-range`, `dateRange` start / end (`.js`, `.css`, `_date-range.json`) |
| `blocks/form/components/score/` | Score (with unit): Number Input + unit selector, unit sent as `{Name}Unit`, `scoreUnits` (default `CGPA, Percentage`) |
| `blocks/form/components/saved-entries/` | Saved Entries (Save Details): Panel, `saveLabel`, `minEntries` (default 1); entries as grey cards with a delete (bin) button, sent as a list under the panel's Name (`saveDetails`, `savedEntries`, `entrySaved`, `entryDeleted`, `deleteEntry`) |
| `blocks/form/components/contact-card/` | Contact Card: Text with `fd:viewType: contact-card`; `showWhen`, `contactName`, `emails`, `phones` (comma separated; `mailto:` / `tel:`; `contactDetails`) |
| `blocks/form/README.md` | The block README in the structure of `blocks/README.md` (section 12) |
| `icons/trash.svg` | The Saved Entries delete icon (24px, stroke, `currentColor`) |

### 6.3 Site files to change

| File | Change |
|---|---|
| `models/_section.json`, `blocks/columns-container/_columns-container.json`, `blocks/tabs/_tabs.json` | Add `form` to their filters (the Adaptive Form is added in Sections, Columns Container columns and Tabs Container tabs); remove `form-variations` |
| `models/_component-definition.json` | A group **Custom Form Components** spreading `blocks/form/components/{range,date-range,score,saved-entries,contact-card}/_*.json#/definitions` |
| `scripts/editor-support.js` | Leave updates of a form (`data-aue-model="form"`) to the forms editor support; after a section or main is rendered again, `instrumentForms` (imports `instrumentFormsIn`); load `form-editor-support.js` `attachEventListners(main)` |
| `decorators/data-layer-decorator.js` | Listen to `form:result` and push `cmp:formSuccess` / `cmp:formError` (no field values) |
| `.eslintrc.js` | The forms models' cell limits (`form: 17`, `form-button: 11`, `form-fragment: 17`, …) and `xwalk/no-orphan-collapsible-fields` off for the forms models (as in the boilerplate) |
| `.eslintignore`, `.stylelintignore` | Ignore `blocks/form/*` and `scripts/form-editor-support.js` except the site files of section 6.2 |
| `component-definition.json`, `component-models.json`, `component-filters.json` | Generated: `npm run build:json` |
| `head.html`, `scripts/module-graph.js` | Generated: `npm run build:modules` |
| `blocks/README.md`, block READMEs | Generated sections: `npm run build:docs` |
| `tools/docs/blocks.json` | The `form` entry: status, type, purpose, variations, replaces Form Variations |
| `docs/handover/knowledge-base/*.md` | `blocks.md`, `authoring.md`, `architecture.md` (form back end, `form:result`), `decision-log.md` (KB-D-127) |
| Placeholders sheet (content, ask me) | The keys of section 9 with their English text |

## 7. Models

### 7.1 Adaptive Form properties (`_form.json`, model `form`, one dialog without tabs)

| Label | Property | Type | Default / options | Notes |
|---|---|---|---|---|
| Form Title / Heading | `formHeading` | text | | Shown above the form (TCS); sent as `formTitle` |
| Form Description | `formDescription` | text | | One or two sentences under the title |
| Back button | `backButtonOption` | select | Enabled (`enabled`, default), Disabled (`disabled`) | The blue Back pill, goes to the previous page |
| Back: page without history | `backUrl` | text | | Shown unless Back is Disabled; empty: the site's home page |
| Submit URL | `submitUrl` | text | | POST of JSON `{ formTitle, data }`; empty: the form's AEM submit action |
| Form Specific Custom Functions Path | `customFunctionsPath` | text | | A JS file in the code repository with the form's own rule functions (replaces `functions.js` for that form) |
| Theme | `theme` | select | TCS (`tcs`, default), Default (`""`), Dark (`dark`), Custom path… (`custom`) | |
| Form Specific styles path | `style` | text | | Shown for Custom path |
| Theme name | `themeName` | text | | Shown for Custom path; adds `theme-{name}` |

Definition template: `fieldType: form`, `fd:version: 2.1`; resource type `fd/franklin/components/form/v1/form`.

### 7.2 Components allowed in the form (filter `form`)

Out of the box: Captcha (Invisible), Checkbox, Checkbox group, Date Input, Dropdown List, Email,
File Attachment, Accordion (`form-accordion`), Button (`form-button`), Form Fragment, Image
(`form-image`), Modal (`form-modal`), Reset (`form-reset-button`), Submit (`form-submit-button`),
Number Input, Panel, Password, Text (`plain-text`), Radio Group, Rating, Telephone input, Text
Input, Terms and conditions (`tnc`), Wizard.
Custom Form Components: Range, Date Range (Start / End), Score (with unit), Saved Entries (Save
Details), Contact Card.

Every field component: tabs **Basic** (Name, Title, Hide title, Bind reference, Mark as Unbound Form
Element, Show Component, Enable Component, Read-only, Column Span 1 to 12 (12 full, 6 half), **Show
only if dropdown value equals**, then its own fields), **Validation** (Required, Error message,
script and min / max / length / pattern messages), **Help Content** (Help text, Short description),
plus Formats / Repeat / Units / Entries / Date range where the component has them. The full list
of fields is the sheet `docs/exports/adaptive-forms/adaptive-form-fields.xlsx`: build the models
to match it exactly.

## 8. TCS theme (the design)

Take every value from the Figma frame of section 2; where it is silent, these are the values of
the finished theme. Desktop is 1200px and above, tablet 600px to 1199px, mobile 0px to 599px
(section 5.1); where a cell has two values, the first is tablet and the second mobile:

| Part | Desktop | Tablet / mobile |
|---|---|---|
| Block | White; blue `#1853A0` and yellow `#E8B931` glows at 30%, blurred, at the bottom; title 193px below the top, 171px below Send | Title 190 / 162px; 185 / 87px below Send; sides 40 / 20px |
| Back pill | 106 x 50px `#1853A0` (Action Primary; `#011627` hover), 12px 24px padding, 16px arrow, 8px gap, 14px medium, at 80 / 37px | At 40 / 37px and 20 / 37px |
| Title / description | 846px centred; 40 / 56px semibold, -0.025em, upper case; 12px gap; 18 / 25px medium `#525252`; 40px to the first field | 32 / 45px and 28 / 39px; 16 / 22px and 14 / 20px; 24px |
| Field | 88px high, 12px inside; label inside (14 / 22px, 0.01em, `#0C0C0D`, `*` when required) 12px below the top; 1px `#626262` line 12px below it; a 12px row (10 / 12px, 0.4px) for the counter, the error (`#a32121`) or the help text; half width 413px, full 846px; rows 12px apart, columns 20px | Rows 24px apart; two columns on tablet, one column on mobile |
| Dropdown | Label as the first option; 24px chevron `#626262` 1.8px; open list as Figma Select Region (white, `#0C0C0D`, `#B2B2B2` border / dividers, options 16.848px padding, 18 / 26.32px, the chosen one highlighted with a tick; `appearance: base-select`, Chrome / Edge 135+) | Same |
| Text area | One line like the others; counter `0/150` under the line | Same |
| Consent | 40px below the fields; 13px box (1px `#0C0C0D`, 3px corners), 12px before the 14 / 20px text | 24px below |
| Text (privacy notice) | 40px below, at most 738px, 14 / 20px, links semibold underlined | 24px below |
| Buttons | 50px pills with the 24px arrow: Primary (brand blue, `#011627` hover), Secondary (`#F5F5F5`, `#767676` outline), Tertiary (text and arrow), Outline (`#949494` fill, dark text); Disabled at 48% | Same |
| Send | 107 x 50px (12px 16px 12px 24px; 8px to the 24px arrow); `#E6E6E6` at 70% with a `#949494` label until every required field is filled in, then the brand blue; 40px below the text | 58 / 51px below |
| Calendar | Round days, the chosen day a blue circle, today ringed | Same |
| Saved Entries | Grey cards, one column per value, a bin delete button; Save Details centred label, 24px each side | Same |

Convert px to rem in the CSS (1rem = 16px, at most 4 decimals); keep the Inter fallback faces.

## 9. Behaviour

- **Submit:** with a Submit URL, `tcs-submit.js` validates (the runtime), checks Saved Entries
  minimums, then POSTs `{"formTitle": "...", "data": {...}}` (`Content-Type: application/json`) from
  the browser; fields hidden by Show only if are left out; Saved Entries as arrays; Score units as
  `{Name}Unit`. Success: the thank-you message (or Redirect URL), `form:result` `{ ok: true }`;
  failure: the error message, the values kept, `form:result` `{ ok: false, reason }`. A Submit URL
  that isn't https or a site path is ignored.
- **Show only if dropdown value equals:** option text or value, case-insensitive; hidden: not
  required, not validated, not sent; chains; a field right after its dropdown shares the row on tablet
  and desktop (600px and above); on mobile they stay one below the other.
- **Back button:** previous page in history, else `backUrl`, else the site's home page.
- **Help Content:** Help text under the field (linked with `aria-describedby`, replaced by the error
  while invalid); Short description as the `title` tooltip.
- **Placeholders** (English fallbacks in code): `back`, `charactersLeft`, `chooseDate`, `clearDate`,
  `contactDetails`, `dateAfterStart`, `dateNotPast`, `dateUnavailable`, `deleteEntry`,
  `entryDeleted`, `entrySaved`, `fieldCgpa`, `fieldPercentage`, `formUnit`, `nextMonth`,
  `opensInNewTab`, `previousMonth`, `repeaterMinimum`, `saveDetails`, `savedEntries`, `startDate`,
  `today`, `yes`. The forms runtime's own messages stay English (record it).

## 10. Universal Editor

- Fields are edited in place; the forms editor support renders the form for editing and annotates
  every field (`data-aue-*`), panels, repeatables, fragments, wizard and accordion steps.
- After every update the form keeps its fields in the content tree: updated forms are rendered and
  annotated off the page and swapped in at once (`applyChanges`, `renderFormBlock`); forms of a
  re-rendered section or main are annotated again (`instrumentFormsIn`); fields that lost their
  annotations are healed once changes settle (`healForms`); a failed update renders the form again
  from its model (`renderAgain`).
- The TCS header, labels in fields and counters are applied after updates (`decorateTcsForm`).
- The Contact Card is annotated as "Contact Card: {Contact name}" with its dialog
  (`SITE_TEXT_COMPONENTS`), not as a rich text Text.
- Show only if: every field stays visible in the editor.

## 11. Example content (drafts for the local preview)

Create `drafts/form-aem-request.html` (Request for services: First / Last name half width, Email,
Organization, Region, Industry with Others → Other Industries, How can we help you? 1500
characters, Consent, privacy Text, Send), `drafts/form-aem-partnerships.html` (Sector Other →
"Please specify your sector") and `drafts/form-aem-internship.html` (Date Range, Score, Saved
Entries with a minimum, Contact Cards by region, Back button). Use only made-up data. Don't create
or change pages on the AEM author or in Document Authoring.

## 12. Tests, checks and documentation

1. Unit tests (`test/form/*.test.mjs`, Node's test runner): `tcs-buttons`, `tcs-conditions`,
   `tcs-dates`, `tcs-entries`, `tcs-layout`, `tcs-score`, `tcs-submit`, `tcs-theme`: every pure
   function (URLs, titles, hidden data, row spans, date and score rules, Back button option).
2. Run `npm run build:json`, `npm run build:modules`, `npm run build:docs`, `npm run lint`,
   `npm test`, `node docs/handover/knowledge-base/validate-knowledge-base.mjs`; report the real
   results (no invented numbers; write "Not recorded" where something wasn't measured).
3. Preview each draft on mobile (375 and 599px), tablet (600, 768 and 1199px) and desktop (1200 and
   1440px), each boundary included, and compare with the Figma frame of each device: field heights, lines,
   spacing, colours, the open dropdown, the calendar, Send grey / blue, errors, the thank-you message.
4. QA cases: FORM-QA-01 required fields (errors, focus, nothing sent); 02 Submit URL (one POST,
   thank-you, `cmp:formSuccess`); 03 failure (`cmp:formError`, values kept); 04 TCS theme at the
   three widths; 05 Universal Editor (add, edit, move fields; Accordion and Modal keep their dialogs);
   06 Show only if (hidden not sent); 07 Date Range and Score rules; 08 Saved Entries minimum.
5. Write `blocks/form/README.md` in the structure of `blocks/README.md` (purpose, fields generated,
   variations TCS / Default / Dark / Custom, site components, Show only if, authoring example,
   accessibility, data layer, responsive, developers (vendored vs site files), QA, troubleshooting,
   performance, security, limitations, change history); update `tools/docs/blocks.json`, the
   knowledge base files of section 6.3 and the decision log.
6. Ask me before committing; then commit on the feature branch and push only that branch.

## 13. Short prompt: author a new form with the finished block

> On the branch with the Adaptive Forms block, prepare the form "<name>" for Universal Editor:
> list each field in order with its component (Text Input, Email, Telephone input, Dropdown List,
> Date Input, Checkbox, Text, Submit, or a site component), its Name (camelCase, the data key, the
> same in every language), Title, Column Span (12 full / 6 half), Required, validation and error
> messages, Help text, and Show only if values; the form properties (Form Title / Heading, Form
> Description, Back button, Submit URL, Theme TCS). Build it as a draft in `drafts/` for the local
> preview, check it on mobile (0–599px, e.g. 375px), tablet (600–1199px, e.g. 768px) and desktop
> (1200px and above, e.g. 1440px) against the Figma frame
> https://www.figma.com/design/SEMTwPjjpp6tDJihN9Majl/TCS-Design-System-V2?node-id=9068-14622, and
> give me the authoring steps. Don't change the AEM author.

## 14. Done when

- An author can add an Adaptive Form in a Section, Columns Container or Tabs Container, add every
  component of section 7.2, and edit them in place without losing fields in the content tree.
- The drafts match the Figma frame at every width.
- A complete form posts `{ formTitle, data }` to its Submit URL and the data layer records the
  outcome; hidden fields are not sent.
- Lint has no new errors, every test passes, the knowledge base validator passes, the README and
  the knowledge base describe the result, and the decision log has the entry (Proposed).
