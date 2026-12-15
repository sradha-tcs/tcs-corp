# List and Cards Blocks: Architecture Options

**Project:** TCS Corporate website (AEM Edge Delivery Services, Universal Editor)
**Components:** List block (`blocks/list`), Cards block (`blocks/cards`) and their shared code
**Question:** integrate Cards into List, keep the two blocks fully separate (each with its own CSS and JavaScript), or keep the current two blocks on a shared core
**Basis:** the code on branch `feature/tarun` (commit cb6000e), measured on 15 December 2026
**Date:** 15 December 2026
**Status:** Analysis. No code changed

## 1. Summary

- Today the List and Cards blocks are **two blocks on one shared core**: they share the stylesheet, the renderer, the settings logic and the dialog field groups; they differ only in **where their data comes from** (pages for List, typed cards for Cards).
- Three approaches were compared: **A** integrate Cards into List (one block), **B** two fully separate blocks with their own CSS and JavaScript, **C** two blocks on the shared core (the current design, decision KB-D-022, Approved).
- **Recommendation: keep C.** It gives two focused dialogs and one consistent look with the least code and no migration. A costs a large migration for no visible gain for authors; B duplicates about 125 KB of code and doubles every future card change.
- **B is technically feasible** (no platform blocker), but needs careful handling of class name collisions, dialog field names, shared dependencies (animation, Filter List) and tests (section 5), and costs about double maintenance afterwards.

## 2. The current design (measured)

| Part | Shared by List and Cards | List only | Cards only |
|---|---|---|---|
| Styles | `styles/card-list.css`: 2,346 lines, 76.8 KB (15.6 KB gzipped) | `blocks/list/list.css`: 24 lines | `blocks/cards/cards.css`: 13 lines |
| Rendering | `decorators/card-list-decorator.js`: 708 lines, 32 KB (9.6 KB gzipped) | None | None |
| Settings logic | `utils/card-list-config.js`: 305 lines, 15 KB (5.4 KB gzipped); also used by Filter List | None | None |
| Dialog field groups | `models/_card-list.json`: 1,436 lines; 9 groups reused by each block | None | None |
| Data and reading | None | `list.js` and `list-data.js`: 854 lines (sources, page metadata, sorting, redirects, author) | `cards.js` and `cards-data.js`: 335 lines (reading typed cards) |
| Dialog fields | None | List 78, List Item 26 | Cards 60, Card 27 |
| Tests | None | 113 | 30 |

About 98% of the styling and all of the rendering are shared. Decision KB-D-022 (Approved) defines Cards as "the manual authoring alternative to List, with the List's presentation and shared code". KB-D-048 (Proposed, not decided) suggests reviewing later whether one block can be retired.

## 3. The three approaches compared

| Criterion | A. Integrate Cards into List | B. Two separate blocks, own CSS and JS | C. Two blocks, shared core (today) |
|---|---|---|---|
| What it means | List gets a manual source and all Card fields (rich text, CTA 1 and 2, typed dates); the Cards block is retired | The stylesheet, renderer and settings are copied into each block and evolve separately | Both blocks keep their own data logic; looks, layouts and options come from one shared renderer and stylesheet |
| Authoring | One large dialog (78 List fields plus the Cards-only fields); the List Item grows from 26 to about 40 fields in three tabs; child-page settings next to typed-card settings | Two focused dialogs | Two focused dialogs with the same presentation options |
| Existing content | Every authored Cards block must be migrated or kept working through a legacy path | None | None |
| Design consistency | One block | Drift: every design fix has to be made twice | A fix in the shared stylesheet applies to both |
| Maintenance | One larger, more complex block (four sources plus manual items) | About 2,350 lines of CSS and 1,000 lines of JavaScript to maintain twice | Smallest code; each block keeps only its data logic |
| Performance | Same as today | Pages with both blocks load two near-identical stylesheets and renderers | One stylesheet and renderer, cached once for both |
| Risk of the change | High: List Item layout (positional cells), readers, tests and content change | Medium now (a wide copy), growing later (divergence) | None (no change) |
| Universal Editor limits | Hard to stay within three dialog tabs and the item cell layout | Within the limits | Within the limits |
| Effort | Large | Medium to large now, ongoing later | None |

### Evidence from recent work

Over the last weeks these changes were implemented once in the shared core and worked in both blocks: panel cards (the Explore button as the only link, Body small Explore, the 0.7 description, the image zoom), image cards (the title hover, the three-line description, the H4 Impact cards title), the feature card (H2 title, dark fade), Elevated cards (white and grey) and the rows of links title. Under B each would have been two changes, two test runs and two chances to drift; under A each would have been one change, but only after a large migration.

The real differences between the blocks are content capabilities, not styling (Cards: cards without links, CTA 1 and 2, rich text; List: Child pages and Tagged pages sources, the author). They can be closed in the shared core where a design needs them, without merging or splitting the blocks.

## 4. Recommendation

Keep approach C: two blocks with their own data logic on one shared renderer and stylesheet.

1. **Clear authoring:** List is "show pages", Cards is "type cards"; each dialog stays focused and within Universal Editor's limits.
2. **One look:** every style and layout change applies to both blocks at once; they cannot drift apart.
3. **Least code and lowest risk:** no migration, no rewrite, no duplication of the 98% shared styling.
4. **Consistent with the approved decision KB-D-022.**

To strengthen it:

- Close only the capability gaps a design needs, in the shared core (Cards: Card colour Blue and a CTA style for the card's own call to action; List, if required: cards without links, CTA 1 and 2).
- Keep `list.css` and `cards.css` for block-specific styling only.
- Document "which block when" for authors in both READMEs.
- Decide the open proposal KB-D-048; approach C works with either answer.

Approach A could make sense later, if the business retires either manual cards or page lists entirely. Approach B is not recommended unless the two blocks are expected to look different from now on.

## 5. Feasibility of approach B (two separate blocks)

B is feasible: blocks may have their own CSS and JavaScript, and Universal Editor already treats List and Cards as separate components. It is effectively a fork of the shared code, with these concerns:

| # | Concern | Why it matters | What would be required |
|---|---|---|---|
| T1 | Class names collide | Both blocks render the same classes (`card-list`, `list-card`, `list-item`, `list-row`, `list-feature`). With two separate stylesheets on one page, each sheet would also style the other block, and whichever loads last wins: intermittent, page-dependent bugs | Re-scope every selector to its block (`.list ...` and `.cards ...`) or rename the classes in one block: all 2,346 lines, twice |
| T2 | Other code relies on the shared class names | The animation code (`decorators/motion-decorator.js`) targets `.list-header`, `.list-feature`, `.list-empty` and `.list-item` for both blocks; skeleton loading uses `list-items` | Update these when classes change; test Animation Type on both blocks |
| T3 | Filter List uses the shared settings module | `blocks/filter-list/filter-list.js` imports `contentTypeLabel` from `utils/card-list-config.js` | Keep that helper shared, or move it to a neutral utility |
| T4 | Dialog field names must not change | Authored content stores values by field name; renaming or dropping a field in either copy silently loses authored values | Copy the 9 shared field groups into each model with identical names; every new option is then added in two places |
| T5 | Existing content | Pages already use both blocks | Keep the block names, model ids and rendered structure, so nothing needs migrating; check pages in Universal Editor after the split |
| T6 | Tests | 143 tests (113 List, 30 Cards) partly cover the shared code; one test keeps the card styles in step | Split and duplicate the shared tests; the consistency test no longer applies |
| T7 | Performance | Pages with both blocks load two near-identical stylesheets (about 31 KB instead of 15.6 KB gzipped) and two renderers; pages with one block save one chained CSS request (the `@import`); the PageSpeed target is 100 | Measure pages with both blocks before and after |
| T8 | Drift over time | Every design change has to be made twice (10 or more in the last weeks); the blocks gradually stop matching | Strict "change both" reviews, or accepting the differences |
| T9 | Shared options must be divided | Elevated cards, Impact cards, the feature card, Reveal on hover, layouts and scroll behaviour exist in both | Decide per option before the split |
| T10 | Governance and documentation | KB-D-022 (Approved) defines the shared design | A new decision-log entry; updated READMEs, `decorators/README.md`, `utils/README.md` and the role documentation in the delivery repository |

### Safe order if B is chosen

1. Decide which shared options each block keeps (T9); record a Proposed decision-log entry amending KB-D-022.
2. Copy the stylesheet into each block and scope every selector to that block (T1); remove the `@import`.
3. Copy the renderer and settings into each block, or keep them shared for now; keep `contentTypeLabel` shared for Filter List (T3).
4. Copy the model groups with identical field names (T4); regenerate the models and the documentation.
5. Update the animation targets (T2), split the tests (T6), run lint and tests.
6. Check in the preview, Universal Editor and PageSpeed: a page with both blocks side by side, every card style, dark sections and animation (T5, T7).

Effort: medium to large once (mostly mechanical but wide), then about double maintenance for every future card change.

### A middle path

If more independence is wanted without the downsides: keep the shared stylesheet and renderer, use `list.css` and `cards.css` for block-specific styling only (24 and 13 lines today), and keep the data logic per block, as it already is. Each block gets its own place for differences without copying the 98% that is identical.

## 6. Decision needed

- Confirm approach C (keep the shared core, close capability gaps where needed), or
- Choose B (separate blocks) and plan the split in the order of section 5, or
- Choose A (one block) and plan the migration of the authored Cards blocks.
