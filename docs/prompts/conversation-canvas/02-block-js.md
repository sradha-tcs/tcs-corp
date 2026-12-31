# Conversation Canvas: block JavaScript specification (conversation-canvas.js)

Source: `blocks/conversation-canvas/conversation-canvas.js` (1,347 lines, branch Praneeth), all imported modules, and the README developer sections. Where the README and the code disagree, the **code** is authoritative and the discrepancy is listed in section 8.

---

## 1. Module structure

### 1.1 Imports (exact, in source order)

```js
import { toClassName } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';
import { buildImage } from '../../decorators/responsive-image-decorator.js';
import { getPageTags } from '../../utils/metadata.js';
import { getPages } from '../../utils/query-index.js';
import { getLocale, indexRoot, pagePath } from '../../utils/site.js';
import { resolveTags } from '../../utils/taxonomy.js';
import { hideVisually } from '../../decorators/a11y-decorator.js';
import { createButton } from '../../decorators/button-decorator.js';
import { createIconButton } from '../../decorators/icon-button-decorator.js';
import {
  BUTTON_ALIGNMENTS, BUTTON_TYPES, BUTTON_VIEWS, readButtonOptions,
} from '../../utils/buttons.js';
import { normalizeKey as normalize, textOf } from '../../utils/properties.js';
import { toSitePath } from '../../utils/urls.js';
import { isSafeUrl, linkOf } from '../../utils/links.js';
import {
  CANVAS_PAGE, CANVAS_PAGE_CLASS, FROM_PARAM, MAX_PROMPT_LENGTH, PROMPT_PARAM,
} from '../../scripts/canvas/canvas-config.js';
import { validatePrompt } from '../../scripts/canvas/canvas-response.js';
import { uniqueId } from '../../utils/ids.js';
import { isInEditor, prefersReducedMotion } from '../../utils/environment.js';
import { pageHides } from '../../utils/page-visibility.js';
import { fillPlaceholder, getPlaceholders } from '../../utils/placeholders.js';
import registerCanvas, { toneBehind } from './canvas-controller.js';
import { bone, skeletonElement, skeletonWhile } from '../../decorators/skeleton-decorator.js';
import { buildEditorItems, editorItemHint } from '../../decorators/editor-item-decorator.js';
```

### 1.2 What every imported function does (as used here)

| Import | Behaviour relevant to this block |
| --- | --- |
| `toClassName(name)` (aem.js) | `typeof name === 'string' ? name.toLowerCase().replace(/[^0-9a-z]/gi, '-').replace(/-+/g, '-').replace(/^-\|-$/g, '') : ''`. Used for the bg-style class. |
| `moveInstrumentation(from, to)` (scripts.js) | Moves every attribute of `from` whose name starts with `data-aue-` or `data-richtext-` onto `to` (set on `to`, removed from `from`; empty values are skipped by `moveAttributes`). |
| `buildImage(img, breakpoints = [{ width: '750' }])` | `null` if `!img?.src`. `url = new URL(img.src, location.href)`. Same origin and pathname contains `/media_` → `createOptimizedPicture(url.href, img.alt \|\| '', false, breakpoints)` (a `<picture>` with one `<source type="image/webp" srcset="{origin}{path}?width=750&format=webply&optimize=medium">` and `<img loading="lazy" alt src="{origin}{path}?width=750&format={ext}&optimize=medium">`). An EDAM Dynamic Media delivery image (`/adobe/assets/urn:aaid:aem:...`) → `buildDeliveryPicture` (picture with webp sources, `preferwebp=true`, `width=`; SVG/non-resizable = plain img in picture; `loading="lazy"`). Anything else → plain `<img src={url.href} alt={alt\|\|''} loading="lazy">`. |
| `getPageTags()` (utils/metadata.js) | Tag values of the page: every `<meta property="article:tag">` content plus `getMetadata('cq-tags').split(',')`, trimmed, non-empty; if none, `getMetadata('tags').split(',')`; de-duplicated (Set). |
| `getPages()` (utils/query-index.js) | Rows of the locale's query index (`/query-index.json`, or `{reviewRoot}/query-index.json` for review roots `/language-master/en`, `/language-masters/en`, `/design-block-master/en`; falls back to `/query-index.json` when that 404s), fetched once per page in 1000-row pages (`?offset=0&limit=1000`, remaining offsets in parallel), mapped to page objects `{ path, title, description, ... }` (title = sheet `metaTitle` overriding `title`). Returns a new array filtered to `path === root \|\| path.startsWith(root + '/')` where `root = indexRoot()`. Fetch errors → `[]`. |
| `getLocale(pathname = pagePath())` | Locale object `{ country, code, lang, language, root, aemRoot, contentRoot }`; `root` = `/${code}` (e.g. `/en`, `/de-de`); default locale `{ country: 'us', code: 'en', lang: 'en-US' }`. Used only for its `.root` (default menu root). |
| `indexRoot(pathname = pagePath())` | The review root the path is under (one of the three REVIEW_ROOTS, AEM or published form) else `getLocale(pathname).root`. Used to decide whether a menu root is a "site root". |
| `pagePath()` | `<meta name="context-path">` content if it matches `/^\/(?!\/)[^?#\s]*$/`, else `window.location.pathname`. Used for `?from=`. |
| `resolveTags(values)` (utils/taxonomy.js) | `[]` for no values; loads `/{locale}/taxonomy.json` once (language sheet); each value → `{ id, label: taxonomyTitle }`, else if value matches `/[:/]/` → `parseTag(value)` (last segment after `/` or `:`, `[-_]+`→space, first letter upper-cased), else `{ id: value, label: value }`. |
| `hideVisually(el)` | Adds class `visually-hidden`, returns el. |
| `createButton({ href, text = '', ...options })` | `<a href>` with `textContent = text \|\| href`, then `decorateButton(a, options)`. |
| `decorateButton(button, options)` | `view = pick(options.view, BUTTON_VIEWS, 'button')`, `type = pick(options.type, BUTTON_TYPES, 'primary')`. Removes classes `button icon-button link-button primary secondary tertiary outline` and `--icon-url`. View `link` → class `link-button`. Otherwise classes `button {type}`; view `icon` → `applyIcon` (icon name = option or a child `span.icon-{name}`; no name → nothing; text nodes wrapped in `<span>`; class `icon-button`; `aria-label` = existing aria-label \|\| text \|\| title \|\| name with dashes→spaces; `title` = label if none; style `--icon-url: url('${window.hlx.codeBasePath}/icons/${name}.svg')`); other views → `applyLeadingIcon(button, options.leadingIcon)` (none here: removes any `.button-leading-icon`). `options.title` truthy → `button.title`. `newWindow`/`disabled` never passed by this block. |
| `createIconButton({ label, icon, type = 'secondary', className = '', buttonType = 'button', onClick })` | `<button type={buttonType}>`, `className` if given, `aria-label=label`, click listener if `onClick`; then `decorateButton(button, { view: 'icon', type, icon, title: label })` → classes `[className] button {type} icon-button`, `title=label`, `--icon-url`. |
| `BUTTON_VIEWS` | `['button', 'icon', 'link']` |
| `BUTTON_TYPES` | `['primary', 'secondary', 'tertiary', 'outline']` |
| `BUTTON_ALIGNMENTS` | `['left', 'center', 'right']` |
| `readButtonOptions(a)` | From the link and its closest `<p>`: classes and non-`aue`/`richtext` data values; `view` = a BUTTON_VIEWS value in data or class `view-{v}`; `type` = a BUTTON_TYPES value in data or classes, else formatting: `<strong>`+`<em>` → `tertiary`, `<strong>` → `primary`, `<em>` → `secondary`; `icon` = `span.icon-{name}` when the link holds only that span, else `data-button-icon` on link or p; `alignment` = `align-{v}`/data. |
| `normalize` (= `normalizeKey`) | `toClassName(text \|\| '').replace(/-/g, '')`, e.g. `"Menu Root Path"` / `menuRootPath` → `menurootpath`. |
| `textOf(cell)` | `cell?.textContent.trim() \|\| ''`. |
| `toSitePath(path)` | `''` for empty. `new URL(path, location.href)`; other origin → `url.href`; same origin → `toPublishedPath(pathname.replace(/\.html$/, '')) \|\| '/'` + search + hash (AEM `/content/tcs-corp/us/en/x` → `/en/x`; `/content/tcs-corp/language-master/en` → `/language-master/en`). Throws → path unchanged. |
| `isSafeUrl(href)` | Trimmed; empty → false; `/^(https?:\|mailto:\|tel:)/i` → true; any other scheme `/^[a-z][a-z0-9+.-]*:/i` → false; else `/^(\/\|\.\.?\/\|#\|\?\|[\w-])/`. |
| `linkOf(cell)` | `cell?.querySelector('a[href]') \|\| null`. |
| `CANVAS_PAGE` | `'/canvas.html'` |
| `CANVAS_PAGE_CLASS` | `'canvas-page'` (body class added by `scripts/canvas/canvas-page.js` on the answers page) |
| `FROM_PARAM` | `'from'` |
| `PROMPT_PARAM` | `'prompt'` |
| `MAX_PROMPT_LENGTH` | `2000` |
| `validatePrompt(prompt)` | Trimmed value: `''` → `'empty'`; length > 2000 → `'too-long'`; `!isMeaningful` → `'unclear'`; else `''`. `isMeaningful`: needs ≥1 Unicode letter (`\p{L}`); any Han/Hiragana/Katakana/Hangul char → true; else needs ≥2 letters/digits (`[\p{L}\p{N}]`) and more than one distinct one (case-insensitive). So `"A"`, `"a?"`, `"123"`, `"!!!"`, `"aaaa"` are unclear; `"AI"`, `"5G"` are valid. |
| `uniqueId(name)` | `` `${name}-${n}` `` with a per-page counter per name starting at 1 (module-level Map, shared by every Canvas on the page: header, main, footer). |
| `isInEditor(el)` | `!!el?.closest('[data-aue-resource]')` (Universal Editor, edit or preview). |
| `prefersReducedMotion()` | `matchMedia('(prefers-reduced-motion: reduce)').matches`. |
| `pageHides('canvas')` | True when `<meta name="hide-canvas">` content (all such metas joined by `, `) trimmed lower-case is one of `yes true 1 on y`. |
| `fillPlaceholder(text, values = {})` | Replaces `{name}` with `String(values[name])` when `name in values`, else leaves it. |
| `getPlaceholders()` | Loads `/{locale}/placeholders.json` once (failure → empty Map); returns `(key, fallback, vars) => fillPlaceholder(values.get(normKey(key)) \|\| fallback, vars)`, where keys are compared lower-case without non-alphanumerics. |
| `registerCanvas(entry)` (default, canvas-controller.js) | Adds `{ block, row, slot, primary, floats }` to the page's floating journey (once per block, WeakSet); attaches shared listeners once (see 6.4). |
| `toneBehind(element)` | `element.dataset.background` if set; else measures the page's sections/blocks/footer (`'main > .section, main .section .block, footer, footer .block'`) and returns `'light'` or `'dark'` for the element's centre point (base tone from body background, default light). Layout reads only. |
| `skeletonElement(className = '', tagName = 'div')` | Element with that class. |
| `bone(kind, extra = '')` | `<span class="skeleton-bone skeleton-{kind}[ extra]">`. |
| `skeletonWhile(container, work, skeleton)` | After `SKELETON_DELAY_MS = 150` ms, if `work` hasn't settled: `showSkeleton(container, skeleton())` (skeleton gets class `skeleton` + `aria-hidden="true"`, appended to container; container gets class `skeleton-loading` + `aria-busy="true"`; if container has class `block`, `data-analytics="pending"`). On settle (resolve or reject): clear timer, remove skeleton and those attributes. No minimum display time here. |
| `editorItemHint(rows)` | `''` unless some row has `data-aue-resource`; then awaits placeholders and returns `t('itemEditorHint', 'Not shown yet: fill in this item’s properties.')` (typographic apostrophe U+2019). |
| `buildEditorItems(rows, hint, tagName = 'div')` | For each row **with** `data-aue-resource`: `<{tagName} class="editor-item"><span class="editor-item-hint">{hint}</span></{tagName}>` with the row's instrumentation moved onto it. Rows without instrumentation are dropped. |

### 1.3 Module-level state and constants (verbatim)

```js
let t = (key, fallback, values) => fillPlaceholder(fallback, values);

const DESKTOP = '(min-width: 1200px)';
const GLOW_TAPPED = 'conversation-canvas-glow-tapped';

const FIELDS = [
  'classes', 'bgstyle', 'backgroundimage', 'icon', 'iconalt', 'eyebrow', 'title', 'titlesize',
  'text', 'menurootpath', 'menudepth', 'searchplaceholder', 'searchaudioicon',
  'searchaudioiconalt', 'searchbuttonstyle', 'searchbuttonlabel', 'searchpage', 'searchbuttonicon',
];
const COLLAPSED = ['classes', 'iconalt', 'searchaudioiconalt'];
const STYLES = ['primary', 'secondary'];
const TITLE_SIZES = ['bigger', 'medium'];
const MENU_COLUMNS_FROM = 6;
const MENU_WINDOW_MARGIN = 24;

const L1_PAGES = [
  { name: 'what-we-do', key: 'canvasMenuWhatWeDo', label: 'What we do' },
  { name: 'who-we-are', key: 'canvasMenuWhoWeAre', label: 'Who We are' },
  { name: 'insights', key: 'canvasMenuInsights', label: 'Insights' },
  { name: 'careers', key: 'canvasMenuCareers', label: 'Careers' },
  { name: 'news-and-events', key: 'canvasMenuNewsAndEvents', label: 'News & Events' },
  { name: 'investor', key: 'canvasMenuInvestors', label: 'Investors' },
];

const L1_ORDER = L1_PAGES.map(({ label }) => label.toLowerCase());

const L2_ORDER = [
  'Industries',
  'Services',
  'Products & Platforms',
  'Customers',
  'Partnerships',
  'Research & Innovation',
].map((s) => s.toLowerCase());

const normalizePath = (path) => path.replace(/\.html$/, '').replace(/\/$/, '') || '/';
const HOVER_CLOSE_DELAY = 300;
const PROMPT_CYCLE = 3000;
const PROMPT_CHANGE_LEAD = 80;
const searchFields = new Set();   // every Canvas search <input> built on the page
let sharingValue = false;         // re-entrancy guard of shareValue
const docks = new WeakMap();      // Primary block -> { setSuggestions }
const PANEL_COLUMNS_FROM = 6;
```

Notes: `FIELDS` has **18** entries (the README says 17). `searchplaceholder` is read into `config` but **never used** (the water mark is not rendered: placeholders come from the placeholder sheet only). `t` is module-level and reassigned in every `decorate` (`t = await getPlaceholders()`); before the first decorate resolves, `t` returns the English fallback.

### 1.4 Functions (internal unless noted)

| Function | Signature | Returns |
| --- | --- | --- |
| `getNodeTitle` | `(title, path)` | `(title \|\| path.split('/').pop().replace(/-/g, ' ')).trim()` |
| `sortChildren` | `(children, level)` | sorts in place (see 2.6) |
| `readBlock` | `(block)` | `{ config, buttonRows }` |
| `imageOf` | `(cell, alt)` | `<picture>`/`<img>` or `null` |
| `buildListButton` | `(row)` | `<li>` or `null` |
| `menuSettings` | `(config)` | `{ root, depth }` |
| `loadMenuTree` | `async (root, depth)` | tree root node |
| `findNode` | `(tree, path)` | node or `null` (depth-first, exact path match) |
| `isWithin` | `(node, ancestor)` | true if `ancestor` is `node` or one of its parents |
| `menuLevelOf` | `(tree, current)` | the node whose children a menu opens on |
| `buildMenuList` | `async (root, depth, onSuggestionSelect)` | the levels container (with `.reset()`) |
| `navSkeleton` | `()` | skeleton row of 4 pills |
| `buildMenuToggle` | `(controls, label = t('menu', 'Menu'))` | `<button>` |
| `shareValue` | `(source)` | — |
| `buildSearchForm` | `(config, id)` | `<form>` (with `.setSearchValue(val)`) |
| `glowOnTap` | `(container, selector)` | — |
| `revealTitleWords` | `(title, block)` | — |
| `buildSearch` | `(config, id)` | `div.conversation-canvas-search` |
| `buildDock` | `(config, id, block)` | `div.conversation-canvas-dock` |
| **export** `setConversationCanvasSuggestions` | `(block, suggestions = [])` | — |
| **export** `setConversationCanvasFilters` | `(block, tags = [])` | — |
| **export default** `decorate` | `async (block)` | — |

Tree node shape (both menus): `{ path, title, parent, children: [], level }`; root: `{ path: base || '/', title: 'Home', parent: null, children: [], level: 0 }`.

---

## 2. Reading the authored content

### 2.1 Universal Editor model (from `_conversation-canvas.json`, for the row names)

Block `conversation-canvas` (key-value block, filter allows only `conversation-canvas-button` children). Model fields → normalized row key read by `readBlock`:

| UE field (label) | Row key after `normalize` | Notes |
| --- | --- | --- |
| `classes` (Canvas Style: `''`/`primary`/`secondary`) | `classes` | In xwalk `classes*` fields become **block classes**, not rows; the row is a fallback for document authoring. |
| `classes_journey` (Floating journey: `''`/`nofloat`) | — | block class `nofloat` |
| `classes_actions` (Quick actions: `action-pills`/`action-buttons`), `classes_glow` (`glow-*`), `classes_pillhover` (`pill-hover-grey`), `classes_searchstate` (`search-focus-glow`), `classes_navstyle` (`text-links`), Additional tab (`classes_anchor`, `classes_hideblock` → `hideblock`, motion, padding, margin) | — | block classes; CSS only, no JS reads them except `hideblock` (controller) |
| `bgStyle` (`default`/`dark`, default `default`) | `bgstyle` | |
| `backgroundImage` (reference) | `backgroundimage` | |
| `icon` (reference) | `icon` | |
| `iconAlt` | `iconalt` | collapsed into the icon in xwalk |
| `eyebrow`, `title` | `eyebrow`, `title` | |
| `titleSize` (`''`/`bigger`/`medium`) | `titlesize` | |
| `text` (richtext) | `text` | |
| Menu › `menuRootPath` (aem-content) | `menurootpath` | |
| Menu › `menuDepth` (number, model default 1) | `menudepth` | code default is **3** when the row is missing |
| Search bar › `searchPlaceholder` | `searchplaceholder` | read, unused |
| `searchAudioIcon`, `searchAudioIconAlt` | `searchaudioicon`, `searchaudioiconalt` | alt collapsed in xwalk |
| `searchButtonStyle` (`primary`/`secondary`/`tertiary`, default `primary`) | `searchbuttonstyle` | |
| `searchButtonLabel` | `searchbuttonlabel` | |
| `searchPage` (aem-content) | `searchpage` | |
| `searchButtonIcon` (reference) | `searchbuttonicon` | |

Item `conversation-canvas-button`: `link` (aem-content), `linkText`, `linkTitle` (collapsed into the anchor's text and `title`), `buttonView` (`button`/`icon`/`link`), `buttonVariant` (`primary`/`secondary`/`tertiary`), `buttonIcon` (`arrow-right`/`chevron-right`/`chevron-down`/`search`).

### 2.2 `readBlock(block)` (verbatim)

```js
function readBlock(block) {
  const config = {};
  const buttonRows = [];
  const unkeyed = [];
  [...block.children].forEach((row) => {
    const cells = [...row.children];
    const key = cells.length === 2 ? normalize(cells[0].textContent) : '';
    if (row.dataset.aueModel === 'conversation-canvas-button') buttonRows.push(row);
    else if (FIELDS.includes(key)) [, config[key]] = cells;
    else if (row.querySelector('a[href]')) buttonRows.push(row);
    else if (cells.length === 1) unkeyed.push(cells[0]);
  });
  if (!Object.keys(config).length) {
    FIELDS.filter((field) => !COLLAPSED.includes(field))
      .forEach((field, i) => { if (unkeyed[i]) config[field] = unkeyed[i]; });
  }
  return { config, buttonRows };
}
```

Rules, in priority order per row:
1. `data-aue-model="conversation-canvas-button"` → button row (even without a link).
2. Exactly 2 cells and the normalized first cell is a known FIELD → `config[key] = secondCell` (the value **cell element**; a later duplicate key overwrites). A keyed row containing a link (e.g. `searchpage`, `menurootpath`) is a field, not a button.
3. Any other row containing `a[href]` → button row.
4. A single-cell row → kept as "unkeyed".
5. Anything else (2 cells with unknown key and no link, 3+ cells without a link, empty rows) is ignored.

Fallback: if **no** keyed field was found, the unkeyed single cells map in order onto `FIELDS` minus `COLLAPSED`, i.e. `bgstyle, backgroundimage, icon, eyebrow, title, titlesize, text, menurootpath, menudepth, searchplaceholder, searchaudioicon, searchbuttonstyle, searchbuttonlabel, searchpage, searchbuttonicon` (15 slots; extra cells ignored).

### 2.3 Values, defaults and validation

| Value | Read as | Default / validation |
| --- | --- | --- |
| Canvas Style | `normalize(textOf(config.classes))`; if in `['primary','secondary']` the class is added to the block. `primary` is then `block.classList.contains('primary')` (class from xwalk or from the row). | none → Default variant |
| Background style | `` `conversation-canvas-bg-${toClassName(textOf(config.bgstyle)) || 'default'}` `` always added | `conversation-canvas-bg-default`; any text is accepted (e.g. `Dark` → `-dark`, `My Style` → `-my-style`) |
| Title size | `normalize(textOf(config.titlesize))` in `['bigger','medium']` → class `conversation-canvas-title-{size}` | none |
| Floats | `!block.classList.contains('nofloat') && !block.classList.contains('decorative')` | true. Ignored for Primary (always `floats: true`). |
| Background image | `imageOf(config.backgroundimage, '')` | none |
| Icon | `imageOf(config.icon, textOf(config.iconalt))` | none |
| Eyebrow / Title | `textOf(...)`; rendered only when non-empty | |
| Text | `config.text && textOf(config.text)`; its **child nodes are moved** (rich text kept) | |
| Menu root | `toSitePath(config.menurootpath?.querySelector('a')?.getAttribute('href') \|\| textOf(config.menurootpath)) \|\| getLocale().root` | locale root, e.g. `/en` |
| Menu depth | `Math.max(1, parseInt(textOf(config.menudepth), 10) \|\| 3)` | 3; `0`/NaN → 3; negative → 1 |
| Audio label | `textOf(config.searchaudioiconalt) \|\| config.searchaudioicon?.querySelector('img')?.getAttribute('alt')?.trim()` | `t('searchByVoice', 'Search by voice')` |
| Submit label | `textOf(config.searchbuttonlabel)` | `t('submit', 'Submit')` |
| Submit type | `normalize(textOf(config.searchbuttonstyle))` in `BUTTON_TYPES` (`primary`,`secondary`,`tertiary`,`outline`) | `'primary'` |
| Submit icon image | `imageOf(config.searchbuttonicon, '')` | none: the `arrow-right` icon only |
| Search page | `linkOf(config.searchpage)?.getAttribute('href') \|\| textOf(config.searchpage)`, used only if `isSafeUrl` | answers page `/canvas.html` |

### 2.4 `imageOf(cell, alt)` (verbatim)

```js
function imageOf(cell, alt) {
  if (!cell) return null;
  let image = cell.querySelector('picture') || cell.querySelector('img');
  if (!image) {
    const src = cell.querySelector('a')?.href || textOf(cell);
    image = buildImage(src ? { src, alt: '' } : null);
  }
  if (!image) return null;
  const img = image.tagName === 'IMG' ? image : image.querySelector('img');
  if (alt !== undefined && alt !== '') img.alt = alt;
  else if (!img.hasAttribute('alt')) img.alt = '';
  return image;
}
```

- The authored `<picture>`/`<img>` element itself is **moved** (keeps its own attributes, including any instrumentation on it).
- A cell with only a link or a URL as text gets an image built from it (`buildImage`, lazy). Any non-empty text is treated as a URL (relative text becomes a relative image URL).
- `alt === ''` keeps an authored alt (only adds `alt=""` if none). Hence background and submit-icon images keep an authored alt; the audio icon has its alt forced to `''` afterwards (`audioImg?.setAttribute('alt', '')`), because the alt becomes the button's `aria-label`.

### 2.5 Button items: `buildListButton(row)` (verbatim)

```js
function buildListButton(row) {
  const a = row.querySelector('a[href]');
  if (!a) return null;
  const values = [...row.children].filter((cell) => !cell.contains(a)).map(textOf).filter(Boolean)
    .map((value) => value.toLowerCase());
  const options = readButtonOptions(a);
  const view = values.find((v) => BUTTON_VIEWS.includes(v)) || options.view || 'button';
  const type = values.find((v) => BUTTON_TYPES.includes(v)) || options.type || 'primary';
  const known = [...BUTTON_VIEWS, ...BUTTON_TYPES, ...BUTTON_ALIGNMENTS];
  const icon = values.find((v) => !known.includes(v)) || options.icon;

  const li = document.createElement('li');
  moveInstrumentation(row, li);
  li.append(createButton({
    href: a.href,
    text: a.textContent.trim(),
    title: a.title && a.title !== a.textContent.trim() ? a.title : '',
    view,
    type,
    icon,
  }));
  return li;
}
```

- `href` is the **resolved absolute** `a.href` property (not converted with `toSitePath`).
- The cell values (lower-cased) are the button's view, type and icon (the first value not in any vocabulary is the icon name).
- A row without a link returns `null` → "pending" (see 7).

### 2.6 Menu tree: `loadMenuTree(root, depth)` (verbatim)

```js
async function loadMenuTree(root, depth) {
  const base = root === '/' ? '' : root.replace(/\/$/, '');
  const tree = {
    path: base || '/', title: 'Home', parent: null, children: [], level: 0,
  };

  try {
    const data = await getPages();
    const segments = (path) => path.slice(base.length).split('/').filter(Boolean);
    const levelOf = (path) => segments(path).length;
    const nodes = new Map([[tree.path, tree]]);
    let rows = data.filter(({ path }) => path.startsWith(`${base}/`)
      && levelOf(path) >= 1 && levelOf(path) <= depth);

    const names = new Set(rows.map(({ path }) => segments(path)[0]));
    const siteRoot = Boolean(base) && base === indexRoot(base);
    const l1 = siteRoot ? L1_PAGES.filter(({ name }) => names.has(name)) : [];
    if (l1.length) {
      l1.forEach(({ name, key, label }) => {
        const node = {
          path: `${base}/${name}`, title: t(key, label), parent: tree, children: [], level: 1,
        };
        tree.children.push(node);
        nodes.set(node.path, node);
      });
      rows = rows.filter(({ path }) => levelOf(path) > 1 && nodes.has(`${base}/${segments(path)[0]}`));
    }

    rows
      .sort((x, y) => levelOf(x.path) - levelOf(y.path))
      .forEach(({ path, title }) => {
        const parentPath = path.slice(0, path.lastIndexOf('/')) || '/';
        const parent = nodes.get(parentPath);
        if (!parent) return;
        const node = {
          path, title: getNodeTitle(title, path), parent, children: [], level: levelOf(path),
        };
        parent.children.push(node);
        nodes.set(path, node);
      });

    const applySorting = (node) => {
      if (!node.children.length) return;
      if (!(node === tree && l1.length)) sortChildren(node.children, node.children[0].level);
      node.children.forEach(applySorting);
    };
    applySorting(tree);
  } catch { /* empty fallback */ }

  return tree;
}
```

- **Site-root rule**: when the root is a locale or review root (`base === indexRoot(base)`, e.g. `/en`, `/de-de`, `/language-masters/en`) and the index has any page whose first segment is one of `what-we-do, who-we-are, insights, careers, news-and-events, investor`, the first level is exactly those present, in the `L1_PAGES` order, with placeholder labels (keys `canvasMenuWhatWeDo` "What we do", `canvasMenuWhoWeAre` "Who We are", `canvasMenuInsights` "Insights", `canvasMenuCareers` "Careers", `canvasMenuNewsAndEvents` "News & Events", `canvasMenuInvestors` "Investors"). An L1 node is created even if the L1 page itself isn't indexed (only descendants are). All other L1 pages are dropped, and their descendants too. The L1 order is not re-sorted.
- Otherwise (any other root, e.g. a folder) all pages to `depth` are listed.
- A page whose parent page isn't in the index (or isn't in the tree) is dropped.
- Titles: index title (sheet meta-title overrides) else the last path segment with dashes as spaces.
- `sortChildren` (verbatim logic): for level 1 children, titles (lower-cased) found in `L1_ORDER` (`what we do, who we are, insights, careers, news & events, investors`) first in that order; level 2 in `L2_ORDER` (`industries, services, products & platforms, customers, partnerships, research & innovation`) first in that order; everything else (and L3+) `a.title.localeCompare(b.title)`.
- Any error (including a thrown `getPages`) returns the tree built so far (possibly empty).

### 2.7 Current page and opening level

```js
const current = findNode(tree, normalizePath(window.location.pathname));
const menuLevelOf = (tree, current) => {
  if (!current || current === tree) return tree;
  if (current.level >= 2 && current.children.length) return current.parent || tree;
  return current;
};
```
- `current` uses `window.location.pathname` (not `pagePath()`), stripped of `.html` and a trailing slash. On `/canvas.html` nothing matches → root.
- Opening level: home / not found → root; an L1 page → its own children; an L2+ page with children → its parent's children (siblings level, the page marked current); a page without children → itself (L2+: the three suggestions; an L1 leaf: only the Back button).

---

## 3. Rendered DOM

`{id}` = `uniqueId('conversation-canvas')` → `conversation-canvas-1`, `-2`, … in decoration order across the whole page (header, main, footer Canvases share the counter). Text in `t(key, 'fallback')` form = placeholder key and its English fallback, verbatim.

### 3.1 Block element (all variants)

The block element itself is kept (its instrumentation stays). Classes added by `decorate`, in this order:
1. `hideblock` if `pageHides('canvas')` (page property Hide Conversation Canvas / `hide-canvas` meta).
2. `primary` or `secondary` if the `classes` row says so (xwalk usually supplies the class directly).
3. `conversation-canvas-bg-{toClassName(bgstyle) || 'default'}`.
4. `conversation-canvas-title-bigger` / `conversation-canvas-title-medium`.
5. `conversation-canvas-has-background` (Default/Secondary with a background image).

Added later by the controller: class `conversation-canvas-owner` (the floating one), `data-canvas-role="header|section|footer|dock"`. Added by the data-layer decorator: `data-cmp-id`, `data-cmp-tracked`.

### 3.2 Default and Secondary (non-Primary)

```html
<div class="conversation-canvas block [secondary] conversation-canvas-bg-default [conversation-canvas-title-bigger|medium] [conversation-canvas-has-background] [hideblock]">
  <!-- only with a background image -->
  <div class="conversation-canvas-background"><picture>…</picture> | <img …></div>
  <div class="conversation-canvas-content">
    <!-- only if at least one of icon/eyebrow/title/text exists -->
    <div class="conversation-canvas-intro">
      <div class="conversation-canvas-icon"><picture|img alt="{iconalt or authored alt or ''}"></div>
      <p class="conversation-canvas-eyebrow">{eyebrow}</p>
      <h2 class="conversation-canvas-title [conversation-canvas-title-scroll-reveal conversation-canvas-title-scroll-tracked]">{title or word spans, 3.6}</h2>
      <div class="conversation-canvas-text">{moved rich text nodes}</div>
    </div>
    <div class="conversation-canvas-search-slot">
      <div class="conversation-canvas-search">            <!-- "row", see 3.3 -->
        <button type="button" class="conversation-canvas-menu-toggle" aria-label="Menu" aria-controls="{id}-menu" aria-expanded="false"></button>
        <nav class="conversation-canvas-menu" id="{id}-menu" aria-label="Menu" hidden></nav>
        <form class="conversation-canvas-search-form" role="search">…3.4…</form>
        <!-- answers page only (body.canvas-page) -->
        <p class="conversation-canvas-search-note">AI responses may be incomplete.</p>
      </div>
    </div>
    <!-- Secondary only -->
    <ul class="conversation-canvas-filters" aria-label="Suggestions" hidden></ul>
    <!-- only if any button item rendered -->
    <ul class="conversation-canvas-buttons">
      <li [data-aue-* moved from the row]><a href="{absolute}" class="button primary" [title]>{text}</a></li>
      <li class="editor-item" data-aue-…><span class="editor-item-hint">Not shown yet: fill in this item’s properties.</span></li>
    </ul>
  </div>
</div>
```

Exact rules:
- Child order of the block: `[.conversation-canvas-background], .conversation-canvas-content` — built by `block.append(bg)` and finally `block.replaceChildren(...block.querySelectorAll(':scope > .conversation-canvas-background'), content)`; all authored rows are removed.
- Content order: intro (only `if (intro.children.length)`), slot, filters (Secondary), buttons.
- Intro order: icon, eyebrow, title, text. Each part only if present (`textOf(...)` non-empty; text: `config.text && textOf(config.text)`).
- Texts: menu toggle `aria-label` = `t('menu', 'Menu')`; menu nav `aria-label` = `t('menu', 'Menu')`; note = `t('canvasDisclaimer', 'AI responses may be incomplete.')`; filters `aria-label` = `t('suggestions', 'Suggestions')`.
- The menu toggle has no content (icon drawn by CSS) and no `type` other than `button`.
- Button items: `createButton` output; view `link` → `class="link-button"`; view `icon` with an icon name → `class="button {type} icon-button"`, text wrapped in `<span>`, `aria-label`, `title`, `style="--icon-url: url('{codeBasePath}/icons/{icon}.svg')"`; `title` attribute only when the authored title differs from the text. Real buttons come first, then editor placeholders (authored order is not kept between the two groups).

### 3.3 The search row `.conversation-canvas-search` (Default/Secondary) — state attributes

| Attribute / class / property | When |
| --- | --- |
| `data-menu-tone="light|dark"` | set on menu open (`toneBehind(row)`), deleted on close |
| `style="--conversation-canvas-menu-lift: {n}px; --conversation-canvas-menu-x: {-left}px; --conversation-canvas-menu-y: {…}px"` | while the menu is open (3 props removed on close) |
| class `conversation-canvas-minimized` | 400 ms after a scroll that closed the open menu |
| class `conversation-canvas-floating`, `-handoff`, `-glide`; `inert`; `data-background="light|dark"`; `style --conversation-canvas-lift` | controller (6.4) |
| slot: `style.minHeight`, class `conversation-canvas-approaching` | controller |

### 3.4 The search form (all variants; `buildSearchForm(config, id)`)

```html
<form class="conversation-canvas-search-form [has-value] [is-busy]" role="search">
  <label class="visually-hidden" for="{id}-q">{firstPlaceholder}</label>
  <input type="search" name="q" id="{id}-q" autocomplete="off" placeholder="{prompt}" aria-describedby="{id}-message" [aria-invalid="true"]>
  <button type="button" class="conversation-canvas-audio [conversation-canvas-audio-default]" aria-label="{audio label}" [aria-pressed="false|true"] [hidden]>[<picture|img alt="">]</button>
  <button type="submit" class="button primary icon-button conversation-canvas-search-submit [conversation-canvas-search-submit-image]" aria-label="{submit label}" title="{submit label}" style="--icon-url: url('{codeBasePath}/icons/arrow-right.svg');" disabled>[<picture|img>]</button>
  <!-- OR, on the answers page while busy, in the same place: -->
  <button type="button" class="conversation-canvas-search-stop button primary icon-button" aria-label="Stop response" title="Stop response" style="--icon-url: url('{codeBasePath}/icons/stop.svg');"></button>
  <p class="conversation-canvas-search-status visually-hidden" role="status"></p>
  <p class="conversation-canvas-search-message" id="{id}-message" aria-live="polite">{hint or empty}</p>
</form>
```

- Append order (verbatim): `form.append(label, input, audio, submit, status, message);`
- `{codeBasePath}` is `window.hlx.codeBasePath` (from `applyIcon`).
- Submit `type` class = `searchbuttonstyle` if in BUTTON_TYPES else `primary` (class order `button {type} icon-button conversation-canvas-search-submit`). With an authored submit icon image: extra class `conversation-canvas-search-submit-image` and the image appended inside the button (the CSS arrow icon is still set via `--icon-url`).
- Submit starts `disabled` (and stays disabled until a non-empty value ≤ 2000 chars is typed and the form isn't busy).
- Audio button: authored icon image (alt forced `''`) appended, else class `conversation-canvas-audio-default`. `aria-pressed="false"` only when Web Speech exists; otherwise `hidden` (and no `aria-pressed`).
- The status paragraph is **never filled** by the code.
- Prompts (placeholder attribute):
  - normal pages, rotating: `t('canvasPrompt1', 'Ask us about transformational AI')`, `t('canvasPrompt2', 'Ask us about our services')`, `t('canvasPrompt3', 'Ask for a session with our experts')`, `t('canvasPrompt4', 'Ask us how we can help your business')`, `t('canvasPrompt5', 'Ask us a question')`.
  - in the field (focus): `t('canvasFocusPrompt', 'Type your question...')` (three ASCII dots).
  - answers page (`document.body.classList.contains('canvas-page')`): one prompt `t('canvasFollowUp', 'Ask a follow-up')`, also on focus; no rotation.
  - The label always holds the **first** prompt (never rotates).
- Hint text (unclear question): `t('canvasPromptUnclear', 'Please ask a question in a few words, e.g. "How can AI help my business?"')` (straight double quotes).
- Stop label: `t('canvasStop', 'Stop response')`. The Stop button exists only when built on the answers page.
- The form carries an expando method `form.setSearchValue(val)` (sets value, dispatches bubbling `input`, `form.requestSubmit()`).

### 3.5 Site menu (Default/Secondary) — content of `nav.conversation-canvas-menu` after first open

While loading (only if > 150 ms): `nav` gets class `skeleton-loading` + `aria-busy="true"` and child
```html
<div class="skeleton-row skeleton" aria-hidden="true">
  <span class="skeleton-bone skeleton-pill"></span> ×4
</div>
```
Then (appended, the skeleton removed):

```html
<div class="conversation-canvas-nav conversation-canvas-menu-levels" data-view="root|level-{n}">
  <ul class="conversation-canvas-nav-list">
    <!-- root view -->
    <li><button type="button" class="conversation-canvas-nav-home" aria-label="Home"></button></li>
    <!-- or any other level -->
    <li><button type="button" class="conversation-canvas-nav-back" aria-label="Back"></button></li>
    <!-- one per child of the shown node -->
    <li data-path="{child.path}" [class="conversation-canvas-nav-group [conversation-canvas-nav-open]"]>
      <a class="conversation-canvas-nav-item [conversation-canvas-nav-current]" href="{child.path}" [aria-current="page|true"]>{child.title}</a>
      <!-- only for a child with children when the shown node is NOT the root -->
      <button type="button" class="conversation-canvas-nav-chevron" aria-label="Show {title} menu" aria-expanded="false|true" aria-controls="conversation-canvas-menu-panel-{n}"></button>
      <!-- appended into the open group li only -->
      <div class="conversation-canvas-menu-panel" id="conversation-canvas-menu-panel-{n}" [hidden]>
        <ul aria-label="{node.title}" [class="conversation-canvas-menu-columns" style="--conversation-canvas-menu-rows: {ceil(n/2)}"]>
          <li><a href="{grandchild.path}" [aria-current="page"]>{title}</a>
              [<button type="button" class="conversation-canvas-menu-next" aria-label="Show {title} menu"></button>]</li>
        </ul>
      </div>
    </li>
    <!-- suggestions view (a level ≥ 2 node without children), instead of children -->
    <li><button type="button" class="conversation-canvas-nav-item conversation-canvas-nav-suggestion">"Key Capabilities"</button></li>
    <li><button …>"Case Studies"</button></li>
    <li><button …>"Pricing &amp; Contact"</button></li>
  </ul>
</div>
```

- Empty tree: `<ul class="conversation-canvas-nav-list"><li class="conversation-canvas-menu-empty">No pages found</li></ul>` (`t('noPagesFound', 'No pages found')`), `data-view="root"`, `container.reset = () => {}`, no panel element.
- `data-view`: `'root'` for the tree, else `` `level-${node.level}` ``.
- The panel element is created once per menu (`panel.id = uniqueId('conversation-canvas-menu-panel')`, `hidden = true`) and only inserted into the DOM inside the open `li` (after the chevron); closing hides it and empties it but leaves it in the last `li`.
- Current marking: `isWithin(current, child)` → class `conversation-canvas-nav-current` + `aria-current` = `'page'` if the child is the current page else `'true'` (an ancestor). In the panel only exact current gets `aria-current="page"` (no class).
- Columns: `node.children.length > MENU_COLUMNS_FROM` (i.e. **7 or more**) → class `conversation-canvas-menu-columns` and `--conversation-canvas-menu-rows` = `Math.ceil(n / 2)` (a number, no unit).
- Labels: home `t('home', 'Home')`, back `t('back', 'Back')`, chevron and next `t('showSubmenu', 'Show {label} menu', { label: child.title })`.
- Suggestions are **hardcoded English** (`['Key Capabilities', 'Case Studies', 'Pricing & Contact']`), shown wrapped in straight quotes `"…"` via `textContent`; not placeholders.
- At the root view the L1 items are plain links (no chevrons) — the root level can't be drilled into from the menu; the "next" buttons inside a panel switch the whole list to that child's level (`render(child)`).

### 3.6 Title word reveal (`revealTitleWords`) — DOM

Skipped entirely (title stays plain text) when `prefersReducedMotion() || isInEditor(block) || !('IntersectionObserver' in window)`. Otherwise:

```html
<h2 class="conversation-canvas-title conversation-canvas-title-scroll-reveal conversation-canvas-title-scroll-tracked [conversation-canvas-title-revealed]">
  <span class="conversation-canvas-title-word" style="--conversation-canvas-word: 0; --conversation-canvas-word-progress: 0;"><span class="conversation-canvas-title-word-text">Word1</span></span>
  " "
  <span class="conversation-canvas-title-word" style="--conversation-canvas-word: 1; --conversation-canvas-word-progress: 1;"><span class="conversation-canvas-title-word-text">Word2</span></span>
</h2>
```
Verbatim:
```js
const words = title.textContent.trim().split(/\s+/);
title.replaceChildren(...words.flatMap((word, index) => {
  const span = document.createElement('span');
  span.className = 'conversation-canvas-title-word';
  const text = document.createElement('span');
  text.className = 'conversation-canvas-title-word-text';
  text.textContent = word;
  span.append(text);
  span.style.setProperty('--conversation-canvas-word', index);
  span.style.setProperty('--conversation-canvas-word-progress', index / Math.max(words.length - 1, 1));
  return index ? [' ', span] : [span];
}));
title.classList.add('conversation-canvas-title-scroll-reveal', 'conversation-canvas-title-scroll-tracked');
```
(Class toggling over time: section 6.3.)

### 3.7 Primary (sticky) — `buildDock`

The block's whole authored content is replaced by the dock (`block.replaceChildren(dock)`): no background, intro, filters, buttons or site menu; bg/title classes are still added to the block.

```html
<div class="conversation-canvas block primary conversation-canvas-bg-…">
  <div class="conversation-canvas-dock [conversation-canvas-panel-open] [conversation-canvas-floating …]" [inert]>
    <div class="conversation-canvas-search">
      <button type="button" class="conversation-canvas-menu-toggle" aria-label="Menu" aria-controls="{id}-nav"></button>
      <form class="conversation-canvas-search-form" role="search">…3.4…</form>
    </div>
    <nav class="conversation-canvas-nav" id="{id}-nav" aria-label="Site" data-view="root|section|suggestions" [hidden] [class skeleton-loading, aria-busy while loading]>
      <ul class="conversation-canvas-nav-list">
        <li><button type="button" class="conversation-canvas-nav-home" aria-label="Home"></button></li>   <!-- root view -->
        <li><button type="button" class="conversation-canvas-nav-back" aria-label="Back"></button></li>   <!-- other views -->
        <!-- root/section: per child -->
        <li><a class="conversation-canvas-nav-item [conversation-canvas-nav-current]" href="{path}" [aria-current="page|true"]>{title}</a></li>
        <!-- section view, child with children -->
        <li><button type="button" class="conversation-canvas-nav-item conversation-canvas-nav-toggle [conversation-canvas-nav-current]" aria-expanded="false|true" aria-controls="{id}-panel" [aria-current]>{title}</button></li>
        <!-- suggestions view -->
        <li><button type="button" class="conversation-canvas-nav-item conversation-canvas-nav-suggestion">{label}</button></li>
      </ul>
    </nav>
    <div class="conversation-canvas-nav-panel [conversation-canvas-nav-panel-wide]" id="{id}-panel" aria-label="{node title}" [hidden]>
      <ul class="conversation-canvas-nav-panel-list">
        <li class="conversation-canvas-nav-panel-item [conversation-canvas-nav-panel-column-end]">
          <a href="{path}" class="conversation-canvas-nav-panel-link" [aria-current="page"]>{title}</a>
        </li>
      </ul>
    </div>
  </div>
</div>
```

- Labels: nav `aria-label` = `t('siteNavigation', 'Site')`; toggle `t('menu', 'Menu')`; home/back as 3.5.
- The dock toggle has **no** `aria-expanded` / `aria-pressed` and no note paragraph (even on the answers page).
- Titles in the dock and panel: `textOfNode = (node) => node.title.replace(/\s*\|.*$/, '')` (text after a `|` removed). The menu (3.5) does not strip it.
- In the **root** view every child is a link (even with children); in a **section** view children with children are toggle buttons.
- Panel: `wide = node.children.length >= PANEL_COLUMNS_FROM` (**6 or more**), `columnEnd = wide ? Math.ceil(n / 2) - 1 : -1`; the item at `columnEnd` gets `conversation-canvas-nav-panel-column-end`. `aria-label` stays set after closing (only `hidden` and children change).
- `nav.hidden = state.collapsed || !items.length` (items always include home/back, so hidden only when collapsed). Before the data loads the nav is empty and not hidden.
- Suggestion texts: `state.suggestions` = the page's tag labels (`resolveTags(getPageTags())`) unless set by `setConversationCanvasSuggestions`; shown as given (no quotes added).

### 3.8 Filters (Secondary; `setConversationCanvasFilters`)

```html
<ul class="conversation-canvas-filters" aria-label="Suggestions" [hidden when no tags]>
  <li><a class="tag tag-filter [active]" href="{href}" [aria-current="true"] data-cmp-interaction="filter" data-cmp-value="{label}">{label}</a></li>
  <li><button class="tag tag-filter [active]" type="button" aria-pressed="true|false" data-cmp-interaction="filter" data-cmp-value="{label}">{label}</button></li>
</ul>
```
Verbatim: ``tag.className = `tag tag-filter${active ? ' active' : ''}`;``. No-op if the block has no `.conversation-canvas-filters` (Default and Primary).

---

## 4. Interactions

### 4.1 Search form

**Listeners on the input / form (registration order matters for `input`):**

| Target / event | Behaviour |
| --- | --- |
| input `focus` | `input.placeholder = focusPrompt` (`'Type your question...'`, or `'Ask a follow-up'` on the answers page); then `updateSearchState` |
| form `pointerdown` | only when `event.target === form` (the bar's padding): `preventDefault()` and `input.focus()` |
| input `blur` | `input.placeholder = placeholders[placeholderIndex]`; (rotation) restart if empty; `updateSearchState` |
| input `input` | (rotation, if enabled) restart when emptied; clear the hint if shown (`showMessage('')`); `updateSearchState`; `shareValue(input)` |
| form `submit` | see below |

```js
const showMessage = (text) => {
  message.textContent = text;
  if (text) input.setAttribute('aria-invalid', 'true');
  else input.removeAttribute('aria-invalid');
};

const updateSearchState = () => {
  const value = input.value.trim();
  form.classList.toggle('has-value', value.length > 0);
  submit.disabled = !value || value.length > MAX_PROMPT_LENGTH || form.classList.contains('is-busy');
};
```

**Submit handler (verbatim):**

```js
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const query = input.value.trim();
  if (form.classList.contains('is-busy')) return;
  const problem = validatePrompt(query);
  if (problem === 'unclear') {
    showMessage(t('canvasPromptUnclear', 'Please ask a question in a few words, e.g. "How can AI help my business?"'));
    input.focus();
    return;
  }
  if (problem) return;
  const handled = !form.dispatchEvent(new CustomEvent('conversation-canvas:search', {
    bubbles: true, cancelable: true, detail: { query },
  }));
  if (handled) {
    input.value = '';
    updateSearchState();
    shareValue(input);
    return;
  }
  const searchPage = linkOf(config.searchpage)?.getAttribute('href') || textOf(config.searchpage);
  if (searchPage && isSafeUrl(searchPage)) {
    const url = new URL(searchPage, window.location.href);
    url.searchParams.set('q', query);
    window.location.href = url.href;
    return;
  }
  const url = new URL(`${window.hlx?.codeBasePath || ''}${CANVAS_PAGE}`, window.location.href);
  url.searchParams.set(PROMPT_PARAM, query);
  url.searchParams.set(FROM_PARAM, pagePath());
  window.location.href = url.href;
});
```

- Enter in the field: native implicit submission. With the submit button `disabled` (empty, > 2000 chars) the browser fires **no** submit event. While busy (Stop in place, no submit button in the form) Enter does fire `submit` (single search field), which returns early.
- Unclear question: the hint appears in `p.conversation-canvas-search-message` (aria-live polite), the input gets `aria-invalid="true"` and focus; it disappears on the next `input`.
- `conversation-canvas:search`: dispatched **on the form** (not the block), `bubbles: true`, `cancelable: true`, not composed, `detail: { query }` (trimmed). A listener calling `preventDefault()` = handled: the field (and every other Canvas field, via `shareValue`) empties, the hint is not touched.
- Not handled: authored Search page (raw authored href, **not** converted by `toSitePath`, must pass `isSafeUrl`) + `?q={query}` (existing params kept, `q` set); else `{codeBasePath}/canvas.html?prompt={query}&from={pagePath()}` (URLSearchParams encoding). Navigation via `window.location.href = …`.
- The answers page (`scripts/canvas/canvas-page.js`) listens on `document`: `e.preventDefault(); ask(e.detail?.query);`.

**`form.setSearchValue(val)`** (used by suggestion buttons):
```js
form.setSearchValue = (val) => {
  input.value = val;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  form.requestSubmit();
};
```
(`requestSubmit()` fires `submit` even though the submit button may have been disabled a moment before; the `input` event has already enabled it.)

### 4.2 Shared value across bars (`shareValue`)

```js
function shareValue(source) {
  if (sharingValue) return;
  sharingValue = true;
  searchFields.forEach((field) => {
    if (field === source) return;
    if (!field.isConnected) {
      searchFields.delete(field);
      return;
    }
    if (field.value === source.value) return;
    field.value = source.value;
    field.dispatchEvent(new Event('input'));
  });
  sharingValue = false;
}
```
At build time: `const shared = [...searchFields].find((field) => field.isConnected && field.value); if (shared) input.value = shared.value; searchFields.add(input);` then `updateSearchState()`. The copied-to bars get a **non-bubbling** `input` event (their own state, hint clearing and prompt restart run; page listeners don't see it; their own `shareValue` is blocked by the guard).

### 4.3 Busy / Stop (answers page only)

```js
const setBusy = (busy) => {
  if (!stopButton) return;
  const focused = document.activeElement === submit || document.activeElement === stopButton;
  form.classList.toggle('is-busy', busy);
  if (busy && form.contains(submit)) submit.replaceWith(stopButton);
  else if (!busy && form.contains(stopButton)) stopButton.replaceWith(submit);
  updateSearchState();
  if (focused) (busy ? stopButton : input).focus();
};
if (stopButton) document.addEventListener('conversation-canvas:busy', (e) => setBusy(!!e.detail?.busy));
…
form.append(label, input, audio, submit, status, message);
if (document.documentElement.hasAttribute('data-canvas-busy')) setBusy(true);
```
- Listens on `document` for `conversation-canvas:busy` (`detail.busy`), dispatched by `canvas-page.js` `announceBusy` (which also toggles `<html data-canvas-busy>` and `body.canvas-page-generating`). Listener never removed.
- Stop click: `document.dispatchEvent(new CustomEvent('conversation-canvas:stop'))` (no detail, not bubbling — dispatched on document directly).
- While busy the visitor can still type; Submit stays disabled while `is-busy`.
- Focus: only if Submit/Stop had focus, it moves to Stop (busy) or to the input (done).

### 4.4 Rotating prompt (normal pages, `!prefersReducedMotion() && placeholders.length > 1`)

```js
const inUse = () => input.value.trim() || document.activeElement === input;
let cycleStart = 0;
let timer;
const changeAt = PROMPT_CYCLE - PROMPT_CHANGE_LEAD;          // 2920
const phase = () => (performance.now() - cycleStart) % PROMPT_CYCLE;
const schedule = () => {
  clearTimeout(timer);
  let delay = changeAt - phase();
  if (delay < PROMPT_CHANGE_LEAD) delay += PROMPT_CYCLE;
  timer = setTimeout(() => {
    if (phase() >= changeAt - 20 && !document.hidden && !inUse()) {
      placeholderIndex = (placeholderIndex + 1) % placeholders.length;
      input.placeholder = placeholders[placeholderIndex];
    }
    schedule();
  }, delay);
};
const restart = () => requestAnimationFrame((time) => {
  cycleStart = time;
  schedule();
});
let shown = false;
new ResizeObserver(([entry]) => {
  const visible = entry.contentRect.width > 0;
  if (visible && !shown) restart();
  shown = visible;
}).observe(input);
input.addEventListener('blur', () => { if (!input.value) restart(); });
input.addEventListener('input', () => { if (!input.value) restart(); });
```
The text changes in the last 80 ms of each 3 s cycle (in step with the CSS `placeholder-slide-up` animation); skipped in a background tab, while focused or with a value. Timers run forever once started (never cleared).

### 4.5 Voice input (`window.SpeechRecognition || window.webkitSpeechRecognition`)

- Absent: `audio.hidden = true`.
- Present: `aria-pressed="false"`. Click (`preventDefault` + `stopPropagation`): if listening → `stopListening()` (abort, `aria-pressed="false"`). Else new recognition: `lang = document.documentElement.lang || navigator.language || 'en-US'`, `continuous = false`, `interimResults = true`, `maxAlternatives = 1`; `result` → concatenates `ev.results[i][0].transcript` from `ev.resultIndex`; if non-empty trimmed: `input.value = transcript.trim()`, dispatch **bubbling** `input`, `input.focus()` (no auto-submit; interim results update the field repeatedly). `end` and `error` → `stopListening`. `start()` → `aria-pressed="true"`; a thrown start → `stopListening`.

### 4.6 Site menu (Default/Secondary; `buildSearch`)

**Toggle click (async):**
```js
menuToggle.addEventListener('click', async (e) => {
  e.stopPropagation();
  if (!menu.hidden) { closeMenu(); return; }
  row.dataset.menuTone = toneBehind(row);
  menu.hidden = false;
  menuToggle.setAttribute('aria-expanded', 'true');
  floatedAtOpen = row.classList.contains('conversation-canvas-floating');
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', schedulePlace);
  document.addEventListener('pointerdown', onOutsideClick);
  schedulePlace();
  if (!menuLoaded) {
    menuLoaded = true;
    const list = buildMenuList(root, depth, (suggestion) => {
      form.setSearchValue(suggestion);
      closeMenu();
    });
    skeletonWhile(menu, list, navSkeleton);
    menu.append(await list);
    schedulePlace();
  } else {
    menu.querySelector('.conversation-canvas-menu-levels')?.reset();
  }
});
```

**closeMenu (verbatim):**
```js
closeMenu = () => {
  menu.querySelector('.conversation-canvas-menu-levels')?.reset();
  menu.hidden = true;
  menuToggle.setAttribute('aria-expanded', 'false');
  window.removeEventListener('scroll', onScroll);
  window.removeEventListener('resize', schedulePlace);
  document.removeEventListener('pointerdown', onOutsideClick);
  ['lift', 'x', 'y'].forEach((v) => row.style.removeProperty(`--conversation-canvas-menu-${v}`));
  delete row.dataset.menuTone;
};
```

**Closing triggers:** toggle click; `pointerdown` anywhere outside the row; any window scroll (`onScroll`: closes, adds `conversation-canvas-minimized` to the row, removed after 400 ms via `row.scrollEndTimer`); Escape keydown inside the row (`closeMenu(); menuToggle.focus();`) when no sub-panel is open; the row changing floating state while open (in `placeMenu`); choosing a suggestion. There is **no** focusout handling.

**Placement (rAF-throttled `schedulePlace` → `placeMenu`, on open, after load and on resize):**
```js
const placeMenu = () => {
  placeFrame = 0;
  if (!menu.hidden && row.classList.contains('conversation-canvas-floating') !== floatedAtOpen) {
    closeMenu();
    return;
  }
  const lift = parseFloat(row.style.getPropertyValue('--conversation-canvas-menu-lift')) || 0;
  const rect = menu.getBoundingClientRect();
  const rowRect = row.getBoundingClientRect();
  const room = window.innerHeight - MENU_WINDOW_MARGIN;
  const next = !menu.hidden && rect.height
    ? Math.max(0, Math.round(rect.bottom + lift - room)) : 0;
  if (next !== lift) row.style.setProperty('--conversation-canvas-menu-lift', `${next}px`);
  row.style.setProperty('--conversation-canvas-menu-x', `${-Math.round(rowRect.left)}px`);
  row.style.setProperty('--conversation-canvas-menu-y', `${-Math.round(rowRect.top - (next - lift))}px`);
};
```
(`-lift` keeps the menu ≥ 24 px above the window bottom; `-x`/`-y` let CSS position a fixed backdrop relative to the viewport.)

**Inside the levels container (`buildMenuList`):**
- Home button: `stopPropagation`; `window.location.assign(tree.path || '/')`.
- Back button: `stopPropagation`; target = `node.parent || tree`, then climbs while `target.level > 1 && target !== tree`; `render(target || tree)` — Back always lands on an L1 level or the root.
- Suggestion button: `stopPropagation`; `onSuggestionSelect?.(text)` with the unquoted text → `form.setSearchValue(text)` then `closeMenu()`.
- Chevron click: `preventDefault` + `stopPropagation`; `if (open === li && pinned) closePanel(); else openPanel(li, child, true);`.
- Hover (mouse only): `pointerenter` → `openPanel(li, child, false)` (unpinned); `pointerleave` (mouse, `open === li`, not pinned) → `setTimeout(… closePanel if still open & unpinned, HOVER_CLOSE_DELAY = 300)`. Re-entering the same li clears the timer (openPanel's `clearTimeout`) and keeps pinning (`pinned = pinned || pin`). Touch/pen pointers ignore hover.
- Panel "next" button: `stopPropagation`; `render(child)` (the list now shows that child's level).
- Escape on the container while a panel is open: `stopPropagation()` (so the row's Escape doesn't close the menu), `closePanel()`, focus the open li's chevron.
- `render(node)` always closes the panel first; `container.reset = () => render(targetInitialNode)` (called on every close and re-open).

```js
const closePanel = () => {
  clearTimeout(closeTimer);
  panel.hidden = true;
  panel.replaceChildren();
  open?.classList.remove('conversation-canvas-nav-open');
  open?.querySelector('.conversation-canvas-nav-chevron')?.setAttribute('aria-expanded', 'false');
  open = null;
  pinned = false;
};
```
openPanel: builds the `ul`, `panel.hidden = false`, `li.append(panel)`, li class `conversation-canvas-nav-open`, its chevron `aria-expanded="true"`, `open = li`, `pinned = pin`.

### 4.7 Primary dock interactions (`buildDock`)

- State: `{ tree: null, current: null, view: null, suggestions: [], collapsed: false }`.
- `defaultView()` (verbatim):
```js
const defaultView = () => {
  const { tree, current } = state;
  if (!current || current === tree) return { type: 'root' };
  if (current.children.length) {
    const level = menuLevelOf(tree, current);
    return level === tree ? { type: 'root' } : { type: 'section', node: level };
  }
  if (state.suggestions.length) return { type: 'suggestions' };
  return current.parent === tree ? { type: 'root' } : { type: 'section', node: current.parent };
};
```
  (An L1 page with children → section of itself; L2+ with children → section of its parent; a leaf → suggestions when there are any, else its parent's section or root.)
- Menu toggle click:
```js
menuToggle.addEventListener('click', () => {
  if (!state.tree) return;
  if (defaultView().type === 'root') {
    state.collapsed = !state.collapsed;
    render();
  } else {
    setView(state.view.type === 'root' ? defaultView() : { type: 'root' });
  }
});
```
- Home: `window.location.assign(tree.path || '/')` (no stopPropagation).
- Back (verbatim logic): suggestions view → climb from `state.current?.parent` while `level > 1` and not tree → section of that L1 node or root; section view whose node has a non-root parent → climb from `view.node.parent` the same way; otherwise root.
- Section toggle (child with children): `aria-expanded === 'true'` → `closePanel()`, else `openPanel(item, child)` (closes any other first). No hover behaviour.
- Suggestion pill: `form.setSearchValue(text.replace(/^["“]|["”]$/g, ''))` (strips one leading `"`/`“` and one trailing `"`/`”`).
- Escape on the dock while the panel is open: find `nav [aria-expanded="true"]`, `closePanel()`, focus it (no stopPropagation).
- `document` `pointerdown` outside the dock closes the panel (listener never removed).
- `closePanel`: `panel.hidden = true`, empty it, remove dock class `conversation-canvas-panel-open`, set every `nav [aria-expanded="true"]` to `"false"`.

### 4.8 Glow on tap (`glowOnTap(list, ':is(.button, .link-button)')`, only on `ul.conversation-canvas-buttons`)

```js
container.addEventListener('pointerdown', (event) => {
  const item = event.target.closest(selector);
  if (!item || event.pointerType === 'mouse' || window.matchMedia(DESKTOP).matches) return;
  item.classList.add(GLOW_TAPPED);
  const duration = parseFloat(getComputedStyle(item).getPropertyValue('--conversation-canvas-glow-duration')) || 4.5;
  clearTimeout(item.glowTimer);
  item.glowTimer = setTimeout(() => item.classList.remove(GLOW_TAPPED), duration * 1000);
});
```
Touch/pen below 1200 px: class `conversation-canvas-glow-tapped` for one glow cycle (CSS var in seconds, default 4.5 s).

### 4.9 Custom events summary

| Event | Direction | Target | Options / detail |
| --- | --- | --- | --- |
| `conversation-canvas:search` | dispatched | the form | `bubbles: true, cancelable: true, detail: { query }`; `preventDefault()` = handled |
| `conversation-canvas:stop` | dispatched (Stop click, answers page) | `document` | no detail, defaults (not bubbling, not cancelable) |
| `conversation-canvas:busy` | listened (answers page bars only) | `document` | `detail.busy` (boolean) |
| `header:menu` | listened by the controller | `document` | `detail.open` → floating suppressed (state `hidden`) |
| `input` (synthetic) | dispatched | other bars' inputs (non-bubbling); own input from voice / `setSearchValue` (bubbling) | — |
| `conversation-canvas:answer` | **not used by this block** (canvas-model.js ↔ integrations) | | |
| `tabs:reveal` | **not used by this block** (tabs / anchor-list) | | |

Keyboard summary: Enter submits (native); Escape closes the open sub-panel first (menu levels: stops propagation; dock), then the menu (focus back to the menu toggle); Tab is native (no focus trap, no roving tabindex, no arrow-key handling anywhere in the block; no `tabindex` attributes are set by the block).

---

## 5. Data layer and analytics

The block calls **no** data-layer API itself (`pushComponentEvent` is never imported). Everything comes from the central `decorators/data-layer-decorator.js`, whose document listeners run in the **capture** phase (`click`, `submit`, `change`, `input`, …), i.e. before the block's own handlers. The only data-layer hooks the block writes are `data-cmp-interaction="filter"` and `data-cmp-value="{label}"` on filter tags (3.8).

- **Component state** (`trackBlocks`, once per block): `component['{id}'] = { '@type': 'tcs-corp/components/conversation-canvas', parentId: {enclosing block id or page id}, 'dc:title': first h1–h6 text (≤100 chars, the Canvas title; none for Primary) }`. Id = `data-cmp-id` = the block's `id` (Anchor ID) else `conversation-canvas-{n}`.
- **`cmp:click`** for any `a[href]`, `button`, `[role=button]` inside the block: `{ interaction: el.dataset.cmpInteraction || contactKind || (a ? 'link' : 'button'), 'dc:title': aria-label || text (≤100), 'xdm:linkURL', 'xdm:linkType': 'download'|'exit'|'other', value: data-cmp-value, position, breakpoint }`. So: menu toggle ("Menu"), home ("Home"), back ("Back"), chevrons ("Show X menu"), voice ("Search by voice"), Stop ("Stop response"), suggestions, dock toggles → `button`; menu/nav/panel links and quick actions → `link`; filter tags → `filter` with `value`. Excluded: the submit button (`button[type="submit"]` of a search form, the form has `role="search"`); elements inside `[aria-disabled="true"]`.
- **`cmp:search`** on every `submit` event of the form (search form), pushed **before** the block's handler: `{ 'xdm:searchTerm': redactSearchTerm(input.value) }` where `redactSearchTerm = (v) => String(v || '').trim().replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[email]').replace(/\+?\d[\d\s().-]{5,}\d/g, '[number]').slice(0, 100)`; skipped if empty. Consequence: an "unclear" question or an Enter while busy is still pushed as `cmp:search` (the block's validation runs after); suggestions (`requestSubmit`) are pushed too.
- Journey state / variation: not pushed; readable in `<html data-canvas-journey-state>`.
- Skeletons: `showSkeleton` only sets `data-analytics="pending"` on elements with class `block`; the menu `nav`s are not blocks, so it doesn't affect tracking here.

---

## 6. Async behaviour, timing, observers

### 6.1 `decorate` sequence (verbatim)

```js
export default async function decorate(block) {
  if (pageHides('canvas')) block.classList.add('hideblock');
  t = await getPlaceholders();
  const id = uniqueId('conversation-canvas');
  const { config, buttonRows } = readBlock(block);

  const style = normalize(textOf(config.classes));
  if (STYLES.includes(style)) block.classList.add(style);
  const primary = block.classList.contains('primary');
  block.classList.add(`conversation-canvas-bg-${toClassName(textOf(config.bgstyle)) || 'default'}`);
  const titleSize = normalize(textOf(config.titlesize));
  if (TITLE_SIZES.includes(titleSize)) block.classList.add(`conversation-canvas-title-${titleSize}`);

  const floats = !block.classList.contains('nofloat') && !block.classList.contains('decorative');

  if (primary) {
    const dock = buildDock(config, id, block);
    block.replaceChildren(dock);
    registerCanvas({
      block, row: dock, slot: null, primary, floats: true,
    });
    return;
  }
  // … content, background, intro, slot/row, filters, buttons (section 3.2) …
  const built = buttonRows.map((buttonRow) => [buttonRow, buildListButton(buttonRow)]);
  const buttons = built.map(([, li]) => li).filter(Boolean);
  const pending = built.filter(([, li]) => !li).map(([buttonRow]) => buttonRow);
  if (pending.length) buttons.push(...buildEditorItems(pending, await editorItemHint(pending), 'li'));
  if (buttons.length) {
    const list = document.createElement('ul');
    list.className = 'conversation-canvas-buttons';
    list.append(...buttons);
    content.append(list);
    glowOnTap(list, ':is(.button, .link-button)');
  }

  block.replaceChildren(...block.querySelectorAll(':scope > .conversation-canvas-background'), content);
  registerCanvas({
    block, row, slot, primary, floats,
  });
}
```
Awaits: the placeholders (always), and `editorItemHint` only when some button row has no link. The id is taken **after** the placeholder await, so ids follow placeholder-resolution order (in practice decoration order, since the promise is shared).

Build order in code: content div created → background (`block.append(bg)`) → intro → slot/row (`buildSearch`) → filters → buttons → `replaceChildren` → `registerCanvas`. `revealTitleWords` runs while the title is still detached.

### 6.2 Lazy data

| What | When | Skeleton |
| --- | --- | --- |
| Default/Secondary site menu (`getPages` via `loadMenuTree`) | first click on the menu toggle; built once (`menuLoaded`), reset on later opens | `skeletonWhile(menu, list, navSkeleton)`: 4 pills after 150 ms, removed when the list promise settles |
| Primary navigation (`loadMenuTree` + `resolveTags(getPageTags())` in `Promise.all`) | at decoration | `skeletonWhile(nav, loaded, navSkeleton)`; `loaded.catch(() => {})` — failure is silent (nav stays empty) |
| Query index / taxonomy prefetch | `scripts.js` `prefetchData(main)` at the lazy phase when `main` has `.list, .filter-list, .conversation-canvas` | — |
| Placeholders | `getPlaceholders()` at decoration (cached per page) | — |
| Images built from URLs | `loading="lazy"` | — |

`conversation-canvas` is in `CHROME_BLOCKS` of `scripts.js` (preloaded on every page; header and footer fragments can contain Canvases; not preloaded when the page hides the Canvas).

### 6.3 Timers and observers inside the block

| Item | Value |
| --- | --- |
| Skeleton delay | 150 ms (`SKELETON_DELAY_MS`) |
| Hover close delay (menu panel) | 300 ms (`HOVER_CLOSE_DELAY`) |
| Minimized after scroll (menu open) | 400 ms |
| Prompt rotation | 3000 ms cycle, change 80 ms before the end (window: phase ≥ 2900) |
| Glow after tap | `--conversation-canvas-glow-duration` (s) or 4.5 s |
| Menu placement | one `requestAnimationFrame` per scheduled place |
| `ResizeObserver` on each input | starts/restarts the rotation when the field first gets a width |
| Title reveal `IntersectionObserver` (default options) | see below |

Title reveal observer (verbatim core):
```js
let firstReport = true;
let resizeObserver;
const observer = new IntersectionObserver(([entry]) => {
  const { boundingClientRect: bounds, rootBounds } = entry;
  if (firstReport && (!bounds.width || !bounds.height)) {
    if (!('ResizeObserver' in window)) {
      title.classList.remove('conversation-canvas-title-scroll-reveal', 'conversation-canvas-title-scroll-tracked');
      observer.disconnect();
    } else if (!resizeObserver) {
      resizeObserver = new ResizeObserver(([size]) => {
        if (!size.contentRect.width || !size.contentRect.height) return;
        resizeObserver.disconnect();
        observer.unobserve(title);
        observer.observe(title);
      });
      resizeObserver.observe(title);
    }
    return;
  }
  resizeObserver?.disconnect();
  const alreadyVisible = firstReport && rootBounds
    && bounds.width > 0 && bounds.height > 0
    && bounds.top < rootBounds.bottom && bounds.bottom > rootBounds.top
    && bounds.left < rootBounds.right && bounds.right > rootBounds.left;
  firstReport = false;
  if (alreadyVisible) {
    title.classList.remove('conversation-canvas-title-scroll-reveal');
    return;
  }
  if (entry.isIntersecting) {
    title.classList.add('conversation-canvas-title-revealed');
  } else {
    title.classList.add('conversation-canvas-title-scroll-reveal');
    title.classList.remove('conversation-canvas-title-revealed');
  }
});
observer.observe(title);
```
States: not laid out → wait for a size (ResizeObserver) and re-observe; in view on the first real report → `-scroll-reveal` removed, shown as is (keeps `-scroll-tracked`); otherwise `-revealed` added when it enters, and `-scroll-reveal` re-added / `-revealed` removed when it leaves (replays each time). The observer is never disconnected after that.

### 6.4 Floating journey controller (`canvas-controller.js`, called via `registerCanvas`)

Entry: `{ block, row, slot, primary, floats }` — Default/Secondary: `row` = `.conversation-canvas-search`, `slot` = `.conversation-canvas-search-slot`, `floats` per 2.3; Primary: `row` = the dock, `slot: null`, `floats: true`.

- Registered once per block (`WeakSet`); first registration attaches: window `scroll` (passive → rAF `update`), window `resize` (remeasure), `document` `header:menu` (`suppressed = !!e.detail?.open`; initial value from `header .nav-hamburger button[aria-expanded="true"]`), `document` `focusin`/`focusout` (a focused non-floating row stays docked), `ResizeObserver(document.body)` → remeasure after 100 ms settle (`RESIZE_SETTLE`).
- `measure()`: drops disconnected entries that had been seen; only "active" Canvases (`!block.classList.contains('hideblock')` and `(primary ? block : slot).getClientRects().length > 0`); roles via `assignRoles` (header: in `<header>` or the first Canvas in the opening section; footer: last Canvas in `<footer>`; others section; Primary null); toggles `header[data-canvas-opener-pending]` until the opening section has `data-section-status="loaded"`; sets `--conversation-canvas-first-section-bottom` on the header (= `${innerHeight}px` when a header Canvas exists); floating offset = slot's computed `scroll-margin-bottom`; footer top; page bands for tones.
- `resolveJourney` (pure, canvas-journey.js) → `{ state, owner, docked, approaching, lift }`; states `initial | floating | section-docked | floating-after-section | footer-docked | hidden`.
- `apply(result)`: `block.dataset.canvasRole = role || 'dock'`; class `conversation-canvas-owner` on the floating block; Primary dock `inert` unless floating; other rows `inert` while another row floats (not in UE edit mode `html.adobe-ue-edit`); slot `min-height` = row height while floating; slot class `conversation-canvas-approaching` for the next target; row classes `conversation-canvas-floating`, `conversation-canvas-handoff` (lift-off while a target approaches: no entry animation), `conversation-canvas-glide` (during a hand-over); row `--conversation-canvas-lift: {lift}px` (or `0px`); `header[data-canvas-at-window]`; `<html>` `--conversation-canvas-obscured: {rowHeight+offset}px` and `data-canvas-journey-state`. Hand-overs animate with Web Animations (`translateY` + width when it changes, 380 ms `cubic-bezier(0.22, 1, 0.36, 1)`; reduced motion / UE edit: opacity-only 200 ms).
- `applyTones`: `data-background="light|dark"` on the floating row and the header row in place; removed otherwise.
- Any error: every row released, state `hidden`.
- The menu's `placeMenu` closes the menu when the row's `conversation-canvas-floating` class changes while it is open; `toneBehind(row)` is read on menu open into `data-menu-tone`.

---

## 7. Universal Editor specifics

- **Button items**: rows with `data-aue-model="conversation-canvas-button"` are items; the rendered `<li>` receives the row's `data-aue-*` / `data-richtext-*` attributes (`moveInstrumentation(row, li)`), so each button is selectable. An item without a link yet (just added) becomes `<li class="editor-item"><span class="editor-item-hint">Not shown yet: fill in this item’s properties.</span></li>` with the instrumentation (only rows with `data-aue-resource`; on the published page such rows are dropped). These placeholders are appended **after** all real buttons.
- **Block instrumentation** stays on the block element (it is never replaced); intro fields (eyebrow, title, text cell) are rebuilt as new elements, so any instrumentation on their value cells is **not** carried over (editing via the properties panel). Images keep instrumentation on the moved `<picture>`/`<img>` itself.
- **Title reveal** is disabled inside `[data-aue-resource]` (`isInEditor(block)`), so authors see the plain title.
- **Re-decoration**: UE re-runs `decorate` on a new block element; `registerCanvas` adds a new entry; the controller drops entries that were connected and are now detached on the next measure. Module-level state (`searchFields`, `uniqueId` counters, `docks`) persists, so ids keep increasing (`conversation-canvas-3`, …).
- **Hide**: `hideblock` (from Additional › Hide block or the page's Hide Conversation Canvas) is CSS-faded in edit mode and excluded from the journey (controller `isActive`).
- **Edit mode** (`html.adobe-ue-edit`): rows are never made `inert` by the journey (authors select them); hand-overs swap without movement.
- **Author pages** (`/content/...`): no query index exists, so menus usually show "No pages found" (Default/Secondary) or only the home button (Primary).
- **Key-value fallbacks**: document-authored blocks with `classes`, `bgstyle`, etc. as keyed rows, or unkeyed single-cell rows in model order (2.2).

---

## 8. Edge cases, fallbacks and README discrepancies

### 8.1 Edge cases and fallbacks (code behaviour to reproduce)

1. **No placeholders sheet**: every text uses its English fallback (`getPlaceholders` resolves with an empty Map).
2. **Empty Canvas** (no intro fields, no buttons): only `.conversation-canvas-content > .conversation-canvas-search-slot > .conversation-canvas-search` (+ filters for Secondary). No intro div.
3. **Menu with no pages / index unavailable / fetch error**: `li.conversation-canvas-menu-empty` "No pages found"; `reset` is a no-op. Primary: tree empty → root view with only the home button; `defaultView` root.
4. **Menu root**: link href preferred over cell text; AEM paths converted to published paths; external URL root → tree path is that URL and nothing matches (empty). A trailing slash is removed; `/` → `base = ''` (whole index, tree path `/`).
5. **Depth**: rows deeper than `depth` excluded; nodes whose parent is missing dropped.
6. **L1 site-root rule** applies only when the root equals `indexRoot(root)`; a folder root lists all its L1 pages sorted (L1_ORDER by title first, then alphabetical).
7. **Current page** matching uses `window.location.pathname` (`.html` and trailing slash stripped); index paths must match exactly.
8. **Leaf L1 page**: menu opens on it with only "Back" (no children, level 1 → no suggestions).
9. **Suggestions** (site menu): only for level ≥ 2 leaves; hardcoded English three; clicking submits the question immediately (`requestSubmit`) — which on a normal page navigates to the search page / answers page.
10. **Primary suggestions**: tag labels; if the page has no tags and `setConversationCanvasSuggestions` wasn't called, a leaf page falls back to its parent's section (or root).
11. **`setConversationCanvasSuggestions` before load** with a non-empty array: the tag labels are ignored (`if (!state.suggestions.length) state.suggestions = labels`); with `[]` the labels still apply. After load it re-renders the default view (`setView(defaultView())`, which also resets a user-chosen view).
12. **Collapsed Primary nav**: `collapsed` only toggles when the default view is root; if it was collapsed and later the default view changes (suggestions set), the nav stays hidden while views keep switching.
13. **Unknown-key rows**: a 2-cell row whose key is unknown and holds a link becomes a **button** (e.g. a stray `Link | https://…` row); without a link it's ignored.
14. **Button with an authored title equal to its text**: no `title`.
15. **Icon view without an icon name**: renders a normal `button {type}` link (applyIcon returns early).
16. **Search page unsafe** (e.g. `javascript:`) or empty → answers page fallback.
17. **Answers page URL** uses `window.hlx?.codeBasePath || ''` + `/canvas.html`; `from` is `pagePath()` (on `/canvas.html` itself the `context-path` meta).
18. **Long questions**: > 2000 chars keeps Submit disabled; Enter does nothing; `requestSubmit` → `validatePrompt` `too-long` → silently ignored.
19. **Shared value**: a bar built when another connected bar has a value starts with it (and `has-value`, Submit enabled). Bars not yet connected (fragments decorated before insertion) are **removed** from the shared set if a share happens meanwhile, and then never receive later updates (but still broadcast their own).
20. **Voice**: interim results overwrite the field continuously; a second click aborts; errors silently reset.
21. **Busy before build**: `<html data-canvas-busy>` makes a new answers-page bar start busy (Stop in place).
22. **Menu opened while loading then closed**: the list is still appended to the hidden menu when it resolves.
23. **Scrolling with the menu open** always closes it (even a tiny scroll), adding `conversation-canvas-minimized` for 400 ms.
24. **Floating change while the menu is open** (row starts/stops floating) closes the menu on the next placement frame.
25. **Multiple dock listeners**: each Primary dock adds a never-removed `document` `pointerdown` listener; each answers-page bar a never-removed `conversation-canvas:busy` listener; rotation timers never stop.
26. **Text rich content**: moved, not cloned (the original cell is discarded by `replaceChildren`).
27. **Background image from text**: any non-empty cell text is used as an image URL (`buildImage`); same-origin `/media_` URLs become optimized pictures (width 750 only).
28. **`decorative` class**: not offered in the model but honoured (`floats = false`), like `nofloat`.
29. **Primary ignores** `nofloat`, the background, icon, eyebrow, title, text and buttons (all removed).
30. **Reduced motion**: no prompt rotation (first prompt stays), no title reveal; glow-on-tap still toggles its class (CSS decides).
31. **Without IntersectionObserver**: title plain. Without ResizeObserver: a not-yet-laid-out title has its reveal classes removed and the observer disconnected; and the input rotation would throw — `new ResizeObserver` is called unguarded in `buildSearchForm` (only when rotation is enabled).

### 8.2 README vs code discrepancies (code wins)

| README says | Code does |
| --- | --- |
| `readBlock` keeps "the 17 known FIELDS" | 18 fields; `searchplaceholder` (water mark) is read but never rendered |
| `conversation-canvas:search` "is dispatched on the block" | dispatched on the **form**, bubbling (reaches the block and document) |
| Empty queries and > 2000 chars "do nothing" | correct; additionally "unclear" questions show the hint and are not dispatched |
| A visually hidden `role="status"` says "Search isn’t available yet." | the status `<p>` is created but **never** written |
| Primary failure logged `console.error('conversation canvas navigation', …)` | `loaded.catch(() => {})`: silent |
| Primary menu button uses `aria-expanded` (full-menu pages) or `aria-pressed` | the dock toggle gets neither (only `aria-label`, `aria-controls`) |
| "the menu closes when focus leaves the search row" | no focusout handling; closes on outside pointerdown, scroll, Escape, toggle, floating change, suggestion |
| Voice language `<html lang>` or `en` | `document.documentElement.lang || navigator.language || 'en-US'` |
| Primary `data-view`: `root`, `section`, `suggestions` | correct for the dock nav; the site menu container uses `root` / `level-{n}` |
| Ids `-q`, `-menu`, `-nav`, `-panel` | also `{id}-message`, and `conversation-canvas-menu-panel-{n}` for the site-menu panel |
| Menu columns from 6 | site menu panel: more than 6 (`> MENU_COLUMNS_FROM`); dock panel: 6 or more (`>= PANEL_COLUMNS_FROM`) |
| Data layer: submit "measured as one cmp:search" for a non-empty query | yes, and it is pushed in the capture phase **before** validation, so unclear/busy submits are also pushed |

### 8.3 Placeholder keys used by the block (key → English fallback, verbatim)

| Key | Fallback |
| --- | --- |
| `canvasMenuWhatWeDo` | `What we do` |
| `canvasMenuWhoWeAre` | `Who We are` |
| `canvasMenuInsights` | `Insights` |
| `canvasMenuCareers` | `Careers` |
| `canvasMenuNewsAndEvents` | `News & Events` |
| `canvasMenuInvestors` | `Investors` |
| `noPagesFound` | `No pages found` |
| `showSubmenu` | `Show {label} menu` |
| `home` | `Home` |
| `back` | `Back` |
| `menu` | `Menu` |
| `canvasFollowUp` | `Ask a follow-up` |
| `canvasPrompt1` | `Ask us about transformational AI` |
| `canvasPrompt2` | `Ask us about our services` |
| `canvasPrompt3` | `Ask for a session with our experts` |
| `canvasPrompt4` | `Ask us how we can help your business` |
| `canvasPrompt5` | `Ask us a question` |
| `canvasFocusPrompt` | `Type your question...` |
| `searchByVoice` | `Search by voice` |
| `submit` | `Submit` |
| `canvasStop` | `Stop response` |
| `canvasPromptUnclear` | `Please ask a question in a few words, e.g. "How can AI help my business?"` |
| `canvasDisclaimer` | `AI responses may be incomplete.` |
| `siteNavigation` | `Site` |
| `suggestions` | `Suggestions` |
| `itemEditorHint` (editor-item-decorator) | `Not shown yet: fill in this item’s properties.` |

Hardcoded (not placeholders): the tree root title `'Home'` (internal only), the menu suggestions `Key Capabilities`, `Case Studies`, `Pricing & Contact`.

### 8.4 Security notes

All labels (menu, nav, suggestions, filters, title words, hint) are set with `textContent`; only the authored Text field's nodes are moved as-is (already sanitized authored rich text). The query leaves the page only through `URL.searchParams` (`q`, or `prompt` + `from`) or `detail.query`; no network call is made with it by this block. Search-page URLs pass `isSafeUrl`. Voice uses the browser Web Speech API.
