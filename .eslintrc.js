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
      'form-variations': 8,
      'field-text': 7,
      'field-select': 7,
      'field-combined': 7,
      'field-textarea': 7,
      'field-checkbox': 6,
      'field-richtext': 5,
      // the TCS Header model, kept so components authored before KB-D-117 stay editable: a
      // key-value model without a definition of its own (new ones use the Header block's model)
      'tcs-header': 11,
      // Form Variations items: Field type, the item's fields (calendar: name, label, width,
      // mandatory, date range, depends on; CTA: label, link, style, width, depends on; repeatable
      // section: name, heading, save label, minimum entries, depends on)
      'field-calendar': 7,
      'field-cta': 6,
      'field-repeater': 6,
      'contact-card': 8,
      'teaser-link': 5,
      'page-header-cta': 5,
      'media-contact': 10,
      'history-timeline-item': 5,
      // Time Line Milestone: the tab, year, title, description and image (alt text collapses)
      'time-line-item': 5,
    }],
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
