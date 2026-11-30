/*
 * Canvas data: the journey data of the answers page (starters, loading stages, topics, journeys,
 * the content catalog of the related rail), loaded once per page from scripts/canvas/data/*.json.
 */
import { DATA_URLS } from './canvas-config.js';

let data = null;

/**
 * The journey data, loaded once per page (an unavailable file gives empty data).
 * @returns {Promise<{ emptyTitle: string, starters: string[], loadingStages: string[],
 *   topics: Object, journeys: Object, expertPrompt: string, content: Object[] }>}
 */
// eslint-disable-next-line import/prefer-default-export
export function loadCanvasData() {
  if (!data) {
    const json = (url) => fetch(`${window.hlx?.codeBasePath || ''}${url}`)
      .then((response) => (response.ok ? response.json() : {}))
      .catch(() => ({}));
    data = Promise.all([json(DATA_URLS.journeys), json(DATA_URLS.content)])
      .then(([journeys, content]) => ({ ...journeys, content: content.items || [] }));
  }
  return data;
}
