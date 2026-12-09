# Image Card Title: Heading Tag vs Typography

**Project:** TCS Corporate website (AEM Edge Delivery Services, Universal Editor)
**Component:** image card titles of the List and Cards blocks (`decorators/card-list-decorator.js`, `styles/card-list.css`)
**Basis:** the code on branch `feature/tarun` (commit 8c2c4b3), measured in the local preview
**Date:** 9 December 2026
**Status:** Analysis for a decision. No code changed

## 1. Summary

- Image card titles in the List and Cards blocks **look exactly like the design system's H5** (the global `h5` tokens), but they are rendered as **`<h3>`**.
- This is deliberate: the **tag follows the page's heading structure**, the **look follows the design system**.
- The request is to render the title **also with the `<h5>` tag**. Doing that everywhere would break the page's heading hierarchy, which conflicts with the project's accessibility standard (WCAG 2.2 AA, decision KB-D-075).

## 2. Current behaviour

| Aspect | Today |
|---|---|
| Visual style | The global H5 tokens: 18px (mobile), 20px (tablet and desktop); line height 1.35 (24.3 / 27 / 27px); weight 600; letter spacing -0.01em. Identical to a design-system H5 |
| HTML tag | One level below the List's own title: a List titled `<h2>` (the default Heading type) gives `<h3>` card titles; `<h3>` gives `<h4>`; `<h4>` gives `<h5>`; `<h5>` and `<h6>` give `<h6>`. Without a title the cards are `<h3>` |
| Where the style is set | `styles/card-list.css` (`.card-list .list-card-title`) with the global tokens of `styles/styles.css` (`--heading-font-size-s`, `--heading-line-height-s`, `--heading-letter-spacing-s`, `--font-weight-semibold`) |
| Where the tag is set | `cardHeadingLevel` in `decorators/card-list-decorator.js`, from the List's or Cards' title |
| Authoring | Authors control the level through the block's **Heading type** (Display tab header group, H2 to H6, H2 by default): Heading type H4 makes the cards `<h5>` |

The card rule is more specific than the global `h3` rule, so the global H3 look (28px, weight 500) never reaches the card title; only the tag name differs from the style name.

| Breakpoint | Size | Line height | Weight | Letter spacing |
|---|---|---|---|---|
| Mobile (up to 640px) | 18px | 24.3px | 600 | -0.18px |
| Tablet (641 to 1023px) | 20px | 27px | 600 | -0.2px |
| Desktop (1024px and up) | 20px | 27px | 600 | -0.2px |

Impact cards and Elevated cards use the global H4 look instead (20 / 22 / 24px, regular); their tag follows the same rule.

## 3. Expected behaviour (as requested)

Image card titles use the **H5 typography** (already met) **and** the **`<h5>` tag**, so that the markup matches the design system's naming.

## 4. Impact of always using `<h5>`

| Area | Impact |
|---|---|
| Visual design | None: the cards already look like H5; the tag does not change their appearance |
| Accessibility | Negative. Under a normal section title (`<h2>`), `<h5>` card titles skip heading levels 3 and 4. Screen reader users navigate by headings and would hear the cards as deeply nested items under headings that do not exist. This goes against the project's rule for a correct heading hierarchy (WCAG 1.3.1 Info and Relationships; KB-D-075) |
| SEO | Headings give search engines the page structure; a consistent outline is the recommended practice. No direct ranking effect is expected, but the structure is less clear |
| Consistency | Lists and Cards appear at different depths on different pages (under a section title, under a sub-heading). A fixed `<h5>` would be wrong in most places; the current rule adapts automatically |
| Effort | A small code change, but it needs a documented exception to the accessibility decision |

## 5. Observations

1. Typography and tag are separate concerns. Design systems specify how text looks (the H5 style); the HTML tag describes the text's place in the page structure. An H5-styled `<h3>` is a common, accepted pattern.
2. The design is already matched: the rendered title is identical to the design-system H5 at every breakpoint, so no visual change is needed.
3. `<h5>` is already possible where it is correct: setting the block's Heading type to H4 (for example a List placed under an H3 sub-heading) gives `<h5>` card titles with the same look, without code changes.
4. Other card styles follow the same rule: panel, report, statistic and feature card titles also take their level from the block title. Changing only image cards would make the card styles inconsistent with each other.

## 6. Options

| Option | Description | Pros | Cons |
|---|---|---|---|
| A. Keep as is (recommended) | `<h3>` (relative level) with the H5 look | Matches the design visually; correct heading hierarchy; WCAG compliant; no work | The tag name differs from the style name |
| B. Author-controlled | Keep the rule; document that Heading type H4 gives `<h5>` cards | Compliant; `<h5>` where the page structure allows it; documentation only | Depends on authors choosing the right level |
| C. Always `<h5>` | Force `<h5>` on image card titles | The tag name matches the style name | Breaks the heading hierarchy on most pages; needs an accessibility exception; inconsistent with the other card styles |

## 7. Recommendation

Option A, with the guidance of option B added to the List and Cards author documentation. The visual requirement is fully met, and the current tag behaviour is what keeps pages accessible. Where an `<h5>` is required, authors get it through the block's Heading type, without code changes or an accessibility exception.

## 8. Decision needed

- Confirm option A (keep `<h3>` with the H5 look), or
- Approve option C as a documented exception to KB-D-075, accepting the accessibility impact.
