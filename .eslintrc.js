module.exports = {
  root: true,
  extends: [
    'airbnb-base',
    'plugin:json/recommended',
    'plugin:xwalk/recommended',
  ],
  env: {
    browser: true,
  },
  parser: '@babel/eslint-parser',
  parserOptions: {
    allowImportExportEverywhere: true,
    sourceType: 'module',
    requireConfigFile: false,
  },
  rules: {
    'import/extensions': ['error', { js: 'always' }], // require js file extensions in imports
    'linebreak-style': ['error', 'unix'], // enforce unix linebreaks
    'no-param-reassign': [2, { props: false }], // allow modifying properties of param
    // section properties render as section-metadata key/value rows, not block cells;
    // the Table List settings and the form field / table / card / Teaser Link items need one
    // cell per value
    'xwalk/max-cells': ['error', {
      '*': 4,
      // section fields arrive as data attributes / section metadata, not as cells (Text width x3)
      section: 9,
      // container sections: their Additional tab is container* section fields (data attributes)
      tabs: 21,
      // Gen Carousel: also the header (Title, Heading type, Description, CTA link / text / style)
      'gen-carousel': 26,
      'columns-container': 22,
      // Hero: content, Hero Media Path, Profile Hero's Avatar image, Hero View, CTA List
      hero: 5,
      // Footer: Canvas page, copyright, links and the Footer flyout's two logos (image, link)
      footer: 8,
      'table-list': 10,
      'table-list-card': 6,
      // List Item: CTA style, Title size, Title colour, Description colour and the Card hover
      // effect (KB-D-081)
      'list-item': 24,
      // Card: CTA 1 / CTA 2 (link, style, new tab) and Title size
      card: 23,
      'table-col-5': 5,
      'table-col-6': 6,
      'table-col-7': 7,
      'table-col-8': 8,
      'table-col-9': 9,
      // the TCS Header model, kept so components authored before KB-D-125 stay editable: a
      // key-value model without a definition of its own (new ones use the Header block's model)
      'tcs-header': 11,
      // the AEM Forms Contact Card (blocks/form/components/contact-card)
      'contact-card': 8,
      'teaser-link': 5,
      'page-header-cta': 5,
      'media-contact': 10,
      'history-timeline-item': 5,
      // Time Line Milestone: the tab, year, title, description and image (alt text collapses)
      'time-line-item': 5,
      // AEM Forms (blocks/form, adobe-rnd/aem-boilerplate-forms): the form container and its
      // field components are rendered from the form's JSON, not from block cells; the
      // boilerplate's own limits, plus one for the site's Show only if dropdown value equals
      // (form-accordion and form-modal: the site's names for its
      // accordion and modal models, which clash with the Accordion and Modal blocks)
      form: 17,
      wizard: 12,
      // the Button's Link, Open in a new tab and Button style (blocks/form/tcs-buttons.js)
      'form-button': 11,
      'checkbox-group': 21,
      checkbox: 20,
      'date-input': 22,
      // the Dropdown List's Alignment (blocks/form/tcs-layout.js)
      'drop-down': 22,
      email: 23,
      'file-input': 21,
      'form-fragment': 17,
      'form-image': 7,
      'multiline-input': 24,
      'number-input': 23,
      panel: 18,
      'radio-group': 21,
      'form-reset-button': 8,
      'form-submit-button': 8,
      'telephone-input': 21,
      'text-input': 24,
      'form-accordion': 14,
      'form-modal': 12,
      rating: 19,
      password: 21,
      tnc: 13,
      range: 20,
      // the site's form components (blocks/form/components): Date Range, Score, Saved Entries
      'date-range': 23,
      score: 24,
      'plain-text': 5,
      'saved-entries': 14,
    }],
    // the AEM Forms field properties use collapsible names without their base field (as in the
    // forms boilerplate); the site's own models are kept free of them by review
    'xwalk/no-orphan-collapsible-fields': 'off',
  },
  overrides: [
    {
      // unit tests (node --test): Node globals, ES module test files, long assertion lines
      files: ['test/**/*.mjs'],
      env: { node: true },
      rules: {
        'import/extensions': ['error', { js: 'always', mjs: 'always' }],
        'max-len': 'off',
        'object-curly-newline': 'off',
      },
    },
  ],
};
