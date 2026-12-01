/**
 * Page load tracking: the page entry and page:view (pushed once by the data layer decorator's
 * trackPage) and the page load fields they carry: pageName, pageURL, language, referrer (without
 * query string or fragment), referrerType and pageType, from the page metadata and its path
 * (utils/page-context.js). Nothing page-specific is hard-coded.
 */
import { getPageContext } from '../../utils/page-context.js';

export { trackPage } from '../../decorators/data-layer-decorator.js';
export { getPageContext } from '../../utils/page-context.js';
export { referrerOf } from '../../utils/urls.js';

/**
 * The page load fields of the current page.
 * @returns {{ pageName: string, pageURL: string, language: string, referrer: string,
 *   referrerType: string, pageType?: string }}
 */
export function getPageLoadContext() {
  const {
    pageName, pageURL, language, referrer, referrerType, pageType,
  } = getPageContext();
  return {
    pageName, pageURL, language, referrer, referrerType, pageType,
  };
}
