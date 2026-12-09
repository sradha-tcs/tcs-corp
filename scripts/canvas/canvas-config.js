/*
 * Canvas conversation configuration: the values shared by the answers page (canvas.html,
 * canvas-page.js) and the Conversation Canvas bar (blocks/conversation-canvas).
 */

/** sessionStorage key of the conversation (its turns) */
export const STORAGE_KEY = 'tcs.canvas.conversation.v2';

/** the answers page (a code page like 404.html, outside the content tree) and its body class */
export const CANVAS_PAGE = '/canvas.html';
export const CANVAS_PAGE_CLASS = 'canvas-page';

/** the page the answers page stands for (utils/site.js pagePath): ?from= */
export const FROM_PARAM = 'from';

/** the question to ask when the answers page opens: ?prompt= */
export const PROMPT_PARAM = 'prompt';

/** ms the dummy model "thinks" before it answers (a real model takes its own time) */
export const THINKING_DURATION = 1200;

/**
 * The stages an answer goes through while it is generated, shown and announced in turn:
 * understanding the question, searching the site's content (from STAGE_SEARCHING_AFTER ms), writing
 * the answer (as it streams in)
 */
export const RESPONSE_STAGES = ['understanding', 'searching', 'writing'];
export const STAGE_SEARCHING_AFTER = 600;

/** the answer streams in word by word: at most this long in total, at most this long per word */
export const WORD_REVEAL_MAX_DURATION = 4800;
export const WORD_REVEAL_MAX_INTERVAL = 32;

/** the longest question (characters) */
export const MAX_PROMPT_LENGTH = 2000;

/** turns kept in sessionStorage, and turns sent with a question (its context) */
export const MAX_CONVERSATION_TURNS = 20;
export const CONTEXT_WINDOW_TURNS = 7;

/** the site pages an answer shows: in the related list, and in the More from TCS carousel */
export const RELATED_LIMIT = 4;
export const CARDS_LIMIT = 8;

/** ms the Copy button shows Copied */
export const COPIED_DURATION = 1800;

/** the dummy answers (topics, refinements, starters): until an AI model answers */
export const ANSWERS_URL = '/scripts/canvas/data/canvas-answers.json';
