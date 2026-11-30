/*
 * Canvas conversation configuration: the values of the Canvas specification ("Key
 * Configuration Values"), shared by the answers page (canvas.html, canvas-page.js) and the
 * Conversation Canvas bar (blocks/conversation-canvas).
 */

/** sessionStorage key of the conversation (its turns) */
export const STORAGE_KEY = 'tcs.canvas.conversation.v1';

/** the answers page (a code page like 404.html, outside the content tree) */
export const CANVAS_PAGE = '/canvas.html';

/** the page the answers page stands for (utils/site.js pagePath): ?from= */
export const FROM_PARAM = 'from';

/** the question to ask when the answers page opens: ?prompt= */
export const PROMPT_PARAM = 'prompt';

/** ms each loading stage shows (3 stages: connecting, consulting, finding) */
export const LOADING_STAGE_DURATION = 1100;

/** the word reveal of an answer: at most this long in total, at most this long per word */
export const WORD_REVEAL_MAX_DURATION = 4800;
export const WORD_REVEAL_MAX_INTERVAL = 32;

/** the longest question (characters) */
export const MAX_PROMPT_LENGTH = 2000;

/** turns kept in sessionStorage, and turns sent with a question (its context) */
export const MAX_CONVERSATION_TURNS = 20;
export const CONTEXT_WINDOW_TURNS = 7;

/** ms the Copy response button shows Copied */
export const COPIED_DURATION = 1800;

/** the related content rail renders once it comes near the window */
export const RAIL_ROOT_MARGIN = '100px';
export const RAIL_THRESHOLD = 0.12;

/** the journey data of the answers (journeys, topics, the content catalog) */
export const DATA_URLS = {
  journeys: '/scripts/canvas/data/canvas-journeys.json',
  content: '/scripts/canvas/data/canvas-content.json',
};
