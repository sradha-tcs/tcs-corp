# Form (AEM Forms)

Forms built with **AEM Forms for Edge Delivery Services** in Universal Editor: an **Adaptive Form** container holding field components (text, email, telephone, number, date, dropdown, checkbox, radio group, file, panels, repeatable panels and buttons) with rules and validation, in the site's form design (theme **TCS**). It replaced the custom HTML forms of the Form Variations block, removed on this branch (KB-D-127, Proposed); the form properties Title, Description and Back button and the site components Date Range, Saved Entries and Contact Card carry its features.

| Attribute | Value |
| --------- | ----- |
| Technical name | `form` (model `form`, definition "Adaptive Form", resource type `fd/franklin/components/form/v1/form`) |
| Display name | Adaptive Form |
| Block type | AEM Forms container: the form is published as its own JSON (fields, rules, properties) and rendered by `form.js`; not a block table |
| Status | Active (Proposed, KB-D-127); replaced Form Variations (removed) |
| Parent / children | Parents: Section, Columns Container, Tabs Container (filters `section`, `columns-container`, `tabs`). Children: the AEM Forms field components (filter `form`) |
| Source | Vendored from `adobe-rnd/aem-boilerplate-forms` (commit `172a99f`, 15 December 2026), with the site additions listed under For Developers |
| Owner / version / date | Not recorded / Not recorded / 15 December 2026 |

## Overview

- **Business purpose:** contact, enquiry, request-for-services and application forms (e.g. an internship form) authored in Universal Editor with AEM Forms' components, rules and validation, without developer work per form.
- **User experience:** the fields in authored order with captions, mandatory markers and errors under each field; the submit button sends the form; a message above the form reports the outcome (or the form opens its Redirect URL).
- **Templates / page types:** any page; no template adds it.
- **Data source:** authored content only: the form's definition (its fields, rules and properties) from AEM; UI messages of the forms block.
- **Related blocks:** none; the Form Variations block it replaced is removed (pages authored with it are re-authored as Adaptive Forms).
- **When to use:** every new form.
- **When not to use:** content without input (Teaser, Cards); search or questions (Conversation Canvas).

## Visual Reference

<!-- BEGIN GENERATED: screenshots (npm run build:docs) -->

No handover screenshot of this block was identified.

Universal Editor dialogs (no screenshot exists yet; to be captured on AEM author):

```text
[Screenshot Placeholder]

File name:
form-dialog-fields-desktop.png

Purpose:
The dialog of the Adaptive Form properties in Universal Editor, with the fields of the table "Fields — Adaptive Form" in Authorable Fields below.

Annotations:
A = Form Title / Heading
B = Form Description
C = Back button
D = Back: page without history
E = Submit URL
F = Form Specific Custom Functions Path
G = Theme
H = Form Specific styles path
I = Theme name
```

<!-- END GENERATED: screenshots -->

## For Content Authors

1. **Add the form.** In Universal Editor select a Section (or a Columns Container column, or a Tabs Container) and choose Add › **Adaptive Form**.
2. **Set its properties.** Select the form: **Form Title / Heading** and **Form Description** (shown centred above the fields), **Back button** (**Enabled**, the default: the blue Back pill; **Disabled**: no Back button; **Back: page without history**, shown while it's enabled), **Submit URL** (where the data is sent, ask the development team), **Theme** (TCS, the site design, by default).
3. **Add the fields.** With the form selected use Add and pick the components in the order visitors fill them in (Text Input, Email Input, Telephone Input, Date Input, Drop-down, Check Box, Panel, Submit Button, ...). Set each field's **Name** (the data key, e.g. `firstName`, the same in every language), **Title** (the caption), **Required** and its validation.
4. **Preview and publish**, then test the published page: an empty submit shows the errors; a complete form is sent and shows the thank-you message.

### Common field settings

Every field component has these settings (Basic tab unless noted):

| Setting | Property | What it does | Use on this site |
| ------- | -------- | ------------ | ---------------- |
| Name | `name` | The key of the value in the submitted data (`data.firstName`) | Required: camelCase, unique in the form, the same in every language |
| Bind reference | `dataRef` | Where the value goes in the data (e.g. `$.applicant.firstName` nests it) and where prefill data is read from; a data model picker | Leave empty: the forms have no data model and send a flat `data` object under the Names |
| Mark as Unbound Form Element | `unboundFormElement` | The field works (rules, validation) but its value isn't sent (no data binding) | Only for helper fields (e.g. Confirm email) |
| Show Component | `visible` | Off: the field is hidden, not validated (even if Required); a value it has (a default) is still sent | Fields a rule shows later, hidden values |
| Enable Component | `enabled` | Off: shown greyed out, can't be changed; its value is still sent | Values to show but not edit |
| Read-only | `readOnly` | Shown normally, can't be changed | Prefilled values |
| Show only if dropdown value equals | `dependsOn` | Site: shown only for a dropdown / radio value; hidden: not required, not validated and **not sent** (`tcs-submit.js` `withoutHidden`) | Conditional fields (Other → Please specify) |
| Help text (Help Content tab) | `description` | Text under the field, read with it by screen readers (`aria-describedby`); replaced by the error while the field is invalid | Formats, examples, limits |
| Short description (Help Content tab) | `tooltip` | The browser's hover tooltip (`title`, plain text); not shown on touch screens or reliably read by screen readers | Leave empty, or only nice-to-have details |

The form's **Form Specific Custom Functions Path** names a JavaScript file in the site's code (e.g. `/blocks/form/functions-internship.js`) whose exported functions the form's rules can call; it replaces the shared `blocks/form/functions.js` for that form (the built-in AEM Forms functions stay), so a form that also needs the shared functions re-exports them (`export * from './functions.js';`). Empty: `blocks/form/functions.js`.

Every field of every component (labels, types, options, defaults, conditions, property names): [adaptive-form-fields.xlsx](../../docs/exports/adaptive-forms/adaptive-form-fields.xlsx), with a sheet mapping the Form Variations fields to them.

## Authorable Fields

<!-- BEGIN GENERATED: fields (npm run build:docs) -->

### Adaptive Form (`form`)

Model `form`.

Stored on a new component (definition template): `fieldType` = `"form"`, `fd:version` = `"2.1"`.

#### Fields — Adaptive Form

| Field label | Property | Type | Required | Default | Allowed values | Author guidance | Example |
| ----------- | -------- | ---- | -------- | ------- | -------------- | --------------- | ------- |
| Form Title / Heading | `formHeading` | text | No | — | — | Shown above the form (TCS theme), e.g. Partnerships; also sent as formTitle with the data. | — |
| Form Description | `formDescription` | text | No | — | — | One or two sentences under the title (TCS theme). | — |
| Back button | `backButtonOption` | select | No | `enabled` | Enabled (`enabled`), Disabled (`disabled`) | Enabled: the blue Back pill at the top left (TCS theme), it goes to the previous page. Disabled: no Back button. | — |
| Back: page without history | `backUrl` | text | No | — | — | The page Back opens when there is no previous page. Empty: the site's home page. Shown when `backButtonOption` is not `disabled`. | — |
| Submit URL | `submitUrl` | text | No | — | — | Where the form data is sent: a POST of JSON { formTitle, data } (e.g. your endpoint). Empty: the form's AEM submit action. | — |
| Form Specific Custom Functions Path | `customFunctionsPath` | text | No | — | — | — | — |
| Theme | `theme` | select | No | `tcs` | TCS (site design) (`tcs`), Default (""), Dark (`dark`), Custom path… (`custom`) | TCS: the site's form design (blocks/form/themes/tcs). Or a theme from blocks/form/themes, or 'Custom path' to load your own stylesheet. | — |
| Form Specific styles path | `style` | text | No | — | — | Shown when `theme` is `custom` or (`theme` is off or empty and `style` is set). | — |
| Theme name | `themeName` | text | No | — | — | Optional. Adds the class theme-{name} to the form so your stylesheet can be scoped to .form.theme-{name}. Use lowercase letters, numbers and hyphens. Shown when `theme` is `custom`. | — |

<!-- END GENERATED: fields -->

## Screenshot-Based Authoring Steps

No screenshots were captured yet: Blocked: screenshots of the Adaptive Form in Universal Editor on the AEM author.

## Variations

### Theme TCS (default)

Purpose: the site's form design, Figma TCS Design System V2 (Form, node 9068-14622; [link](https://www.figma.com/design/SEMTwPjjpp6tDJihN9Majl/TCS-Design-System-V2?node-id=9068-14622): not read when this README was updated, 31 December 2026, the file wasn't shared with the agent's Figma account) and the earlier Figma Form 4880-113 (desktop 1440px; tablet 11976-12374, mobile 11976-14632), as the Form Variations block had it. `themes/tcs/tcs.css` (`.form.theme-tcs`) with `tcs-theme.js`:

| Part | Desktop (Figma) | Tablet / mobile |
| ---- | --------------- | --------------- |
| Block | White, the blue (`#1853A0`, Figma bg › blue) and yellow (`#E8B931`) glows at 30% blurred at the bottom (a form at the end of the page reaches the bottom of the window, so the glows fill it); the title 193px below the top, 171px below Send | Title 190 / 162px below the top; 185 / 87px below Send; sides 40 / 20px |
| Back (form property Back button) | 106 x 50px `#1853A0` pill (Figma Action Primary; `#011627` on hover) (12px 24px, 16px arrow, 8px gap, 14px medium) at 80 / 37px | At 40 / 37px and 20 / 37px |
| Title / description (Form Title / Heading, Form Description) | 846px centred; 40 / 56px semibold, -0.025em, upper case; 12px; 18 / 25px medium `#525252` (Figma Form 7754-9802); 40px to the first field | 32 / 45px and 28 / 39px; 16 / 22px and 14 / 20px; 24px |
| Field (Form Fill) | 88px high, 12px inside: the label in the field (Body 3, 14 / 22px, 0.01em, `#0C0C0D`, `*` when required) 12px below its top, the 1px `#626262` line 12px below it (Figma Form 7754-9802), a 12px row (10 / 12px, 0.4px) for the counter or the error; half width 413px, full 846px; rows 12px apart, columns 20px | Rows 24px apart; one column below 768px |
| Dropdown | The label as its first option, the 24px chevron (`#626262`, 1.8px) at the end; Alignment (Left, Center, Right; `dropdownAlignment`, `tcs-layout.js`): a dropdown narrower than the row (its Column Span, e.g. 6 columns: 413px) on the left as before, or on a row of its own centred or at the end (from 768px; one column below); the open list (Figma Select Region, in the form's colours: white, `#0C0C0D` text, `#B2B2B2` border and dividers): each option 16.848px all round with an 18px / 26.32px label, a 0.667px divider between options, the chosen one highlighted (`--color-bg-secondary-hover`, medium) with a tick at the end; the customizable select (`appearance: base-select`, Chrome / Edge 135+; Firefox and Safari keep their own list) | Same (the list as wide as the field) |
| Text area | One line as the other fields, the counter `0/150` below the line (its Maximum length) | Same |
| Consent | 40px below the fields; 13px box (1px `#0C0C0D`, 3px corners), 12px before the 14 / 20px text (0.6px) | 24px below |
| Text (privacy notice) | 40px below, at most 738px, 14 / 20px, 0.6px, links semibold underlined | 24px below |
| Button (Button style) | Primary (brand blue, `#011627` on hover), Secondary (`#F5F5F5` with a `#767676` outline), Tertiary (text and arrow), Outline (`#949494` fill, dark text), all 50px pills with the 24px arrow; Disabled (Enable Component off) at 48%; Default: as Send | Same |
| Send | 107 x 50px pill (12px 16px 12px 24px, 8px to the 24px arrow), `#E6E6E6` at 70% with a `#949494` label until every required field is filled in, then the brand blue; 40px below the text | 58 / 51px below |

The labels stay in the page for assistive technology (visually hidden); a date field shows its label too and opens the date picker when focused.

### Site components (Custom Form Components)

Added with Add inside the form, like the AEM Forms components (Universal Editor group Custom Form Components):

| Component | Based on | Properties (besides the base component's) | Behaviour |
| --------- | -------- | ----------------------------------------- | --------- |
| **Date Range (Start / End)** (`date-range`) | Date Input | Date range: Start date / End date | A Start date is today or later; an End date after the nearest Start date above it (in the same panel), else today or later; the date picker starts at the first allowed day, an earlier date shows "Choose today or a later date." (`dateNotPast`) or "Choose a date after {start}." (`dateAfterStart`); a changed Start date re-checks its End date |
| **Score (with unit)** (`score`) | Number Input | Units (comma separated, `scoreUnits`, default CGPA, Percentage) | The number on the left half, the unit selector (upper case) on the right half, one line under both; CGPA checked from 0 to 10, Percentage from 0 to 100 ("Enter a CGPA from 0 to 10." / "Enter a percentage from 0 to 100.", `fieldCgpa` / `fieldPercentage`), checked again when the unit changes; the unit is sent as `{Name}Unit` (in a Saved Entries panel with each entry, shown as `9.2 CGPA` / `93.1%` on its card) |
| **Saved Entries (Save Details)** (`saved-entries`) | Panel | Save button label (`saveLabel`, empty: Save Details), Minimum entries (`minEntries`, default 1) | The panel's fields are checked by Save Details (not on submit), saved as a grey card above them (one column per value, a delete button with a bin icon) and emptied; Save Details turns blue only once every required field is filled in with a valid value (a score within its unit's range) and grey again after saving; the entries are sent as a list under the panel's Name; the form can't be sent with fewer than Minimum entries ("Save at least {count} entries.", `repeaterMinimum`) |
| **Contact Card** (`contact-card`) | Text | Show when dropdown value equals (`showWhen`), Contact name, Emails, Phones (comma separated) | A regional contact (name in the brand colour, `mailto:` / `tel:` links) shown while a dropdown or radio group of the form has the Show when value, its option text or value, upper / lower case ignored (the form's Show only if, `tcs-conditions.js`: hidden for the runtime too; always shown in the editor); in Universal Editor a component named "Contact Card: {Contact name}" with its dialog (not a rich text "Text") |

Code: `components/<name>/<name>.js|css|_<name>.json`, registered in `mappings.js` (`customComponents`) and the `form` filter (`_form.json`); the date rules in `tcs-dates.js`, the score rules in `tcs-score.js` (unit tested).

### Show only if dropdown value equals (every field)

Every field component has **Show only if dropdown value equals** in its Basic tab (`dependsOn`, the shared Basic fields of `models/form-common`, and the Text component): the field is shown only while a dropdown or radio group of the form has that value (the option's text or value; upper / lower case doesn't matter), e.g. "Please specify your sector" with `Other`. While hidden it isn't required, checked or sent (the runtime's `visible`, its controls disabled, its data left out by `tcs-submit.js`); conditions can be chained (a hidden dropdown's value doesn't count). In Universal Editor every field stays shown. A shown field placed right after the dropdown whose value shows it shares that dropdown's row from 768px: the dropdown narrows to the columns the field leaves (e.g. Industry `Others` and Other Industries with Column Span 6 side by side) and takes its own width back when another value is chosen; below 768px they stay one below the other. Code: `tcs-conditions.js` (unit tested), called in `form.js` `decorate`; the Contact Card has its own Show when dropdown value equals.

### Default, Dark and Custom path

The forms boilerplate's own looks (`form.css`, `themes/dark/dark.css`) or an authored stylesheet path; not the site design.

## Complete Authoring Example

Scenario: the "Request for services" form (Figma Form 7809-30126).

| Field | Component | Name | Settings |
| ----- | --------- | ---- | -------- |
| First name / Last name | Text Input (two, half width) | `firstName`, `lastName` | Required |
| Email / Organization | Email Input, Text Input | `email`, `organization` | Required |
| Region / Industry | Drop-down | `region`, `industry` | Required, options |
| How can we help you? | Text Area (multiline) | `message` | Required, maximum 1500 characters |
| Consent | Check Box | `consent` | Required |
| Privacy notice | Text | | Link to the TCS Privacy Notice |
| Send | Submit Button | | |

Form properties: Submit URL (the endpoint), Theme TCS.

## Content and Asset Guidelines

- Field Names: letters and digits, camelCase, unique in the form and the same in every language (the receiver reads them).
- Titles visible on every field; required fields marked with Required (the asterisk is added).
- Consent and privacy texts approved for each language.

## Accessibility

- Every field has its caption (label) and its error linked to it by the forms runtime; a wrong field gets the focus on submit.
- The TCS theme uses the design's `#626262` field line and chevron (Figma Form 7754-9802, 22 December 2026: about 5.9:1 on white, above the 3:1 of WCAG 1.4.11; before, `#B2B2B2` at about 2.1:1 by the user's choice of 15 December 2026), the error text at 7.5:1 (`#a32121`), a keyboard focus ring on the checkbox and the buttons; for reduced motion there are no transitions.
- WCAG 2.2 AA review of the AEM Forms components: Not recorded.

## Data Layer and Analytics

A form sent to its Submit URL announces its outcome with a bubbling `form:result` event (`detail.ok`, `detail.reason`), which the data layer records as `cmp:formSuccess` / `cmp:formError` (`decorators/data-layer-decorator.js`), as Form Variations did. Field values are never in the data layer.

## Personalization

None; the authored form renders.

## Responsive Behavior

The forms block's 12-column grid (field widths from the components' layout); the TCS theme: rows 24px apart below 1024px, 12px from 1024px; the form at most 846px wide, centred.

## For Developers

- **Vendored code:** `blocks/form` (form.js, components, models, rules, runtime) and `scripts/form-editor-support.js` / `.css` come from `adobe-rnd/aem-boilerplate-forms` (commit `172a99f`); they are excluded from the repository's lint (`.eslintignore`, `.stylelintignore`) and are updated from the boilerplate, not edited by hand, except for the site changes below.
- **Site changes:** `tcs-submit.js` (Submit URL: JSON `{ formTitle, data }` POST, `form:result`), its call in `form.js` `decorate`; the **Submit URL** field and the **TCS** theme option (default) in `_form.json`; `themes/tcs/tcs.css`; the form accordion and modal models named `form-accordion` / `form-modal` (`components/*/_*.json`, `SITE_MODEL_IDS` in `scripts/form-editor-support.js`) because `accordion` and `modal` are the site's own blocks; `scripts/editor-support.js` leaves form updates to the forms editor support and, after it renders a section or the main again, annotates their forms again (`instrumentFormsIn` in `scripts/form-editor-support.js`, so the fields stay in the content tree); the forms editor support applies the TCS theme (`tcs-theme.js`) to a form it updated. It also keeps the forms' fields in the content tree whatever rendered them last (`healForms`: a form rendered for the site is rendered for editing, fields that lost their annotations are annotated again, once the page's changes settle) and renders a form again from its model when an update fails half way (`renderAgain`); `tcs-theme.js` leaves a form that was replaced meanwhile. Updated fields and re-rendered forms are rendered and annotated off the page and swapped in at once (`applyChanges`, `renderFormBlock`), as the site's editor support swaps other blocks: the page never holds a form without its fields while Universal Editor rebuilds its content tree on save.
- **Model limits:** the forms components' cell limits in `.eslintrc.js` (the boilerplate's), `xwalk/no-orphan-collapsible-fields` off (the forms properties need it, as in the boilerplate).
- **AEM author:** needs the AEM Forms add-on (`fd/franklin/components/form/v1/form`, `core/fd/components/form/*`; present on the author, checked 15 December 2026).

<!-- BEGIN GENERATED: files (npm run build:docs) -->

```text
blocks/form/
├── README.md
├── _form.json
├── components
├── constant.js
├── form.css
├── form.js
├── functions.js
├── integrations
├── mappings.js
├── models
├── rules
├── rules-doc
├── submit.js
├── tcs-buttons.js
├── tcs-calendar.js
├── tcs-conditions.js
├── tcs-dates.js
├── tcs-entries.js
├── tcs-layout.js
├── tcs-score.js
├── tcs-submit.js
├── tcs-theme.js
├── themes
├── transform.js
└── util.js
```

| Decorator/Utility | Purpose | Execution or dependency point |
| ----------------- | ------- | ----------------------------- |
| [`scripts/aem.js`](../../scripts/aem.js) | Edge Delivery core library (block loading, CSS, metadata, optimized pictures) | `form.js`: { createOptimizedPicture, loadCSS } |
| [`utils/placeholders.js`](../../utils/placeholders.js) | `getPlaceholders`, `loadPlaceholders`, `fillPlaceholder` (UI text from the locale's placeholders, with English fallbacks) | `form.js`: { getPlaceholders } |
| [`decorators/link-decorator.js`](../../decorators/link-decorator.js) | `setLinkTarget` (open in a new window), `announceNewTab` (tells screen reader users a link opens in a new tab: hidden text, or added to its aria-label) | `form.js`: { announceNewTab } |
| [`scripts/aem.js`](../../scripts/aem.js) | Edge Delivery core library (block loading, CSS, metadata, optimized pictures) | `mappings.js`: { loadCSS } |
| [`utils/links.js`](../../utils/links.js) | `NEW_WINDOW`, `linkOf`, `linkPathsOf` (the paths of a page property, one or many), `readLinkItems` (CTA lists with Link Type and the items' other select values), `readLinkRows` (the same from link item rows, e.g. Hero CT | `tcs-buttons.js`: { isSafeUrl } |
| [`utils/site.js`](../../utils/site.js) | `LOCALES`, `DEFAULT_LOCALE`, `getLocale`, `indexRoot`, `REVIEW_ROOTS` and `REVIEW_SHEETS` (the three review roots, KB-D-068: /language-master/en for testing, /language-masters/en the language master, /design-block-master | `tcs-buttons.js`: { toPublishedPath } |
| [`utils/links.js`](../../utils/links.js) | `NEW_WINDOW`, `linkOf`, `linkPathsOf` (the paths of a page property, one or many), `readLinkItems` (CTA lists with Link Type and the items' other select values), `readLinkRows` (the same from link item rows, e.g. Hero CT | `tcs-submit.js`: { isSafeUrl } |
| [`utils/placeholders.js`](../../utils/placeholders.js) | `getPlaceholders`, `loadPlaceholders`, `fillPlaceholder` (UI text from the locale's placeholders, with English fallbacks) | `tcs-submit.js`: { getPlaceholders } |
| [`utils/placeholders.js`](../../utils/placeholders.js) | `getPlaceholders`, `loadPlaceholders`, `fillPlaceholder` (UI text from the locale's placeholders, with English fallbacks) | `tcs-theme.js`: { getPlaceholders } |
| [`utils/links.js`](../../utils/links.js) | `NEW_WINDOW`, `linkOf`, `linkPathsOf` (the paths of a page property, one or many), `readLinkItems` (CTA lists with Link Type and the items' other select values), `readLinkRows` (the same from link item rows, e.g. Hero CT | `tcs-theme.js`: { isSafeUrl } |

<!-- END GENERATED: files -->

## Extending the Block

Custom field components with the boilerplate's scaffolder in its own repository (`npm run create:custom-component`), then copied here; custom rule functions in `functions.js` or a form's Custom Functions Path.

**Rebuilding the block from scratch:** [adaptive-forms-from-scratch-prompt.md](../../docs/exports/adaptive-forms/adaptive-forms-from-scratch-prompt.md) is a complete prompt for the agent: inputs (Figma, the boilerplate commit), the rules and exceptions, every file (vendored, site files, files changed elsewhere), the models, the TCS design values, the behaviour, Universal Editor support, drafts, tests, checks and documentation; its last part is a short prompt for authoring a new form.

## For Site Administrators

- The AEM Forms add-on must stay enabled on the author.
- Placeholders: the site additions read the locale's placeholders sheet (English fallbacks in code): `back`, `charactersLeft`, `chooseDate`, `clearDate`, `contactDetails`, `dateAfterStart`, `dateNotPast`, `dateUnavailable`, `deleteEntry`, `entryDeleted`, `entrySaved`, `fieldCgpa`, `fieldPercentage`, `formUnit`, `nextMonth`, `opensInNewTab`, `previousMonth`, `repeaterMinimum`, `saveDetails`, `savedEntries`, `startDate`, `today`, `yes`. The forms runtime's own messages (required field, invalid value) are English: Not recorded for translation.

## For Architects

KB-D-127 (Proposed): AEM Forms replaces the custom Form Variations block; a vendored runtime (the AEM Forms rules engine, about 1 MB, loaded only on pages with a form) is an exception to "no new runtime dependencies"; submissions go to the form's Submit URL from the browser (no AEM publish host in code).

## For QA and Support Teams

| ID | Scenario | Steps | Expected |
| -- | -------- | ----- | -------- |
| FORM-QA-01 | Required fields | Submit an empty form | Errors under the required fields, the first one focused, nothing sent |
| FORM-QA-02 | Submit URL | Fill the form, submit (Submit URL set) | One POST of JSON `{ formTitle, data }` to the Submit URL; the thank-you message; `cmp:formSuccess` in the data layer |
| FORM-QA-03 | Failure | Submit URL answering an error | The error message, values kept, `cmp:formError` |
| FORM-QA-04 | TCS theme | 402 / 768 / 1440px | Underlined fields, captions, rows 24 / 24 / 12px apart, pill buttons, the form at most 846px wide |
| FORM-QA-05 | Universal Editor | Add an Adaptive Form, its fields, edit them | Fields added, edited and moved in place; the site's Accordion and Modal blocks keep their own dialogs |

## Troubleshooting

| Symptom | Cause | Check | Fix |
| ------- | ----- | ----- | --- |
| Adaptive Form missing in Add | The AEM Forms add-on is off, or the section filter lacks `form` | The author's components | Enable the add-on; `npm run build:json` |
| Nothing sent on submit | No Submit URL and no AEM submit action | The form's properties | Set the Submit URL |
| The default look instead of the TCS design | Theme other than TCS (forms created before the TCS default) | The form's Theme | Set Theme TCS |
| Fields missing below Adaptive Form in the content tree after an update (shown after a refresh) | The fields were rendered again without their editor annotations | The browser console (`Failed to apply the change to the form`) | Self-healing since 21 December 2026 (`healForms` in `scripts/form-editor-support.js`); refresh the editor if it persists and report the console error |

## Performance Considerations

The forms block and its rules engine load only on pages with a form (the block is loaded with the section that holds it); the rules engine runs in a worker. PageSpeed score of a form page: Not recorded.

## Security and Privacy

The Submit URL must be a site path or an https endpoint (others are ignored); the data is sent from the visitor's browser to it; no field values in the data layer or the console.

## Known Limitations

- The site components work with the Submit URL: Saved Entries are sent only by it (the AEM submit action sends the panel's fields), and their summary cards show the values as typed (an option's label for a dropdown).
- The forms block's UI messages are English only (Not recorded for translation).

## Related Documentation

- [Prompt: build the Adaptive Forms block from scratch](../../docs/exports/adaptive-forms/adaptive-forms-from-scratch-prompt.md) and [the field sheet](../../docs/exports/adaptive-forms/adaptive-form-fields.xlsx) (every component's fields, Form Variations mapping).
- Design: [Figma TCS Design System V2, Form (9068-14622)](https://www.figma.com/design/SEMTwPjjpp6tDJihN9Majl/TCS-Design-System-V2?node-id=9068-14622).
- [AEM Forms for Edge Delivery Services in Universal Editor](https://experienceleague.adobe.com/en/docs/experience-manager-cloud-service/content/edge-delivery/wysiwyg-authoring/authoring) and `adobe-rnd/aem-boilerplate-forms`.

<!-- BEGIN GENERATED: usage (npm run build:docs) -->

No block library or curated design page using this block was recorded in the library snapshot.

Project-wide standards: [knowledge base](../../docs/handover/knowledge-base/README.md) ([block governance](../../docs/handover/knowledge-base/blocks.md)).

<!-- END GENERATED: usage -->

## Change History

| Version | Change | Source | Date |
| ------- | ------ | ------ | ---- |
| Branch `feature/html-to-eds-forms` | AEM Forms block added from `adobe-rnd/aem-boilerplate-forms` (`172a99f`) with the TCS theme (Form Variations design), the Submit URL (`{ formTitle, data }`), the form accordion / modal models renamed; offered in Sections, Columns Container and Tabs instead of Form Variations | User request; KB-D-127 (Proposed) | 15 December 2026 |
| Branch `feature/html-to-eds-forms` | Form Variations removed; its features as site components: Date Range, Back Button, Saved Entries (sent as a list with the Submit URL), Contact Card; draft `drafts/form-aem-internship.html` | User request | 15 December 2026 |
| Branch `feature/html-to-eds-forms` | Form Title / Heading, Form Description and Back button as form properties (the Back Button component removed); the TCS theme rebuilt to Figma Form 4880-113: labels in the fields, the 88px fields with the `#B2B2B2` line, the 12px counter / error row, the dropdown chevron, the 13px consent box, Send grey until the form is complete; `tcs-theme.js`; draft `drafts/form-aem-partnerships.html` | User request, Figma Form 4880-113 | 15 December 2026 |
| Branch `feature/html-to-eds-forms` | Universal Editor: an updated form keeps its TCS header, labels in fields and counters, and the forms of a section or main rendered again are annotated again (their fields stay in the content tree without a refresh); Score (with unit) component: number and unit (CGPA 0 to 10, Percentage 0 to 100), sent as `{Name}Unit`, in Saved Entries cards as `9.2 CGPA` / `93.1%` | User request | 15 December 2026 |
| Branch `feature/html-to-eds-forms` | Show only if dropdown value equals (`dependsOn`) on every field (Basic tab): shown only for the chosen dropdown / radio value, hidden fields neither required nor sent, chains resolved (`tcs-conditions.js`); draft: Partnerships "Please specify your sector" for Sector Other | User request | 21 December 2026 |
| Branch `feature/html-to-eds-forms` | Universal Editor: the form's fields stay in the content tree after every update (self-healing annotations, a failed update renders the form again from its model instead of leaving it unannotated) | User request | 21 December 2026 |
| Branch `feature/html-to-eds-forms` | TCS theme: the blue glow behind the form in the design's blue `#1853A0` (Figma Form 4880-115 bg, was the lighter `#4673DB`) | User request, Figma Form 4880-115 | 21 December 2026 |
| Branch `feature/html-to-eds-forms` | TCS theme: a form at the end of the page reaches the bottom of the window, so its background (the glows at its bottom) fills the page below a short form instead of a white gap (the page, main, the last section and the form a flex column; `themes/tcs/tcs.css`) | User request | 21 December 2026 |
| Branch `feature/html-to-eds-forms` | Universal Editor: an updated form's fields are rendered and annotated off the page and swapped in at once (before, the form was emptied first: the content tree, rebuilt on save, lost the fields until a refresh) | User request | 21 December 2026 |
| Branch `feature/html-to-eds-forms` | Show only if: the dropdown shares its row with the field its value shows (Industry `Others` half width beside Other Industries, Column Span 6), full width again for another value; one column below 768px (`tcs-conditions.js` `spanOf` / `sharedSpan`, unit tested) | User request | 21 December 2026 |
| Branch `feature/html-to-eds-forms` | TCS theme: date fields open the site calendar (`tcs-calendar.js`: round days, the chosen day a blue circle, today ringed, days outside the field's min / max not available, keyboard and Escape, placeholders `chooseDate`, `previousMonth`, `nextMonth`, `clearDate`, `today`, `dateUnavailable`); Save Details ready only with every required field valid (`tcs-entries.js`, unit tested; the Score input takes its unit's min / max); Saved Entries cards show the values in columns with a bin delete icon (`icons/trash.svg`) | User request | 21 December 2026 |
| Branch `feature/html-to-eds-forms` | Contact Card: Show when dropdown value equals works (it is the form's Show only if, `tcs-conditions.js` reads `showWhen` as `dependsOn`: option text or value; before, the card looked for its form one frame after decoration, before it was in the form, and stayed hidden); in Universal Editor the card is a component "Contact Card: {Contact name}" (`scripts/form-editor-support.js` `SITE_TEXT_COMPONENTS`), no longer annotated as the rich text "Text" | User request | 22 December 2026 |
| Branch `feature/html-to-eds-forms` | Button component: Link (a page or URL: a plain button with a Link is a link styled as the button; AEM pages at their published path), Open in a new tab (announced) and Button style (Default, Primary, Secondary, Tertiary, Outline; Disabled is Enable Component off) (`tcs-buttons.js`, unit tested); the dropdown's open list as Figma Select Region with a tick on the chosen option (customizable select) | User request | 22 December 2026 |
| Branch `feature/html-to-eds-forms` | TCS theme in the colours of Figma Form 7754-9802: the field line and the dropdown chevron `#626262` (were `#B2B2B2` / `#D9D9D9`; 1px as in the design), the description `#525252` at 18 / 25px from 1024px (was 20 / 28px `#5A5A5A`), the Back pill `#1853A0`; Dropdown List Alignment (Left, Center, Right) for a dropdown narrower than the row (`tcs-layout.js`, unit tested) | User request, Figma Form 7754-9802 | 22 December 2026 |
| Branch `feature/html-to-eds-forms` | TCS theme: Save Details (and any button without an arrow) has its label centred, 24px on both sides (it had the submit button's 16px arrow side) | User request | 22 December 2026 |
| Branch `feature/html-to-eds-forms` | Form property **Back button** is a choice of Enabled (default) / Disabled (`backButtonOption`; was the on / off `backButton`, still read for forms authored before, Enabled / Disabled wins); Back: page without history shown unless Disabled; `tcs-theme.js` `backButtonEnabled` (unit tested) | User request | 22 December 2026 |
| Branch `feature/html-to-eds-forms` | Documentation: Common field settings (Name, Bind reference, Unbound, Show / Enable Component, Read-only, Show only if, Help text, Short description) and the Custom Functions Path; the placeholders the site additions use (was "none"); the from-scratch prompt and the field sheet linked; Figma TCS Design System V2 (9068-14622) referenced | User request | 31 December 2026 |
