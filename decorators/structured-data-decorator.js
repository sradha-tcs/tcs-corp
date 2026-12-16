/**
 * Structured data decorator: adds the page's schema.org JSON-LD to the head (once), from its
 * metadata (utils/structured-data.js): the article JSON-LD of the article, blog and press release
 * templates (after the page is shown, no effect on LCP) and the VideoObject of each Video block.
 */
import { getAuthor } from '../utils/data.js';
import { getPageMetadata } from '../utils/metadata.js';
import { articleSchema, videoSchema } from '../utils/structured-data.js';

/** a JSON-LD script with the schema, appended to the head */
function appendSchema(schema, kind) {
  if (!schema) return null;
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.dataset.structuredData = kind;
  // JSON in a script element: "<" escaped so authored text can't close the element
  script.textContent = JSON.stringify(schema).replace(/</g, '\\u003c');
  document.head.append(script);
  return script;
}

/**
 * Adds an article JSON-LD to the head.
 * @param {string} type schema.org type: Article, BlogPosting or NewsArticle
 * @returns {Promise<HTMLScriptElement|null>}
 */
export default async function addArticleStructuredData(type) {
  if (document.head.querySelector('script[type="application/ld+json"][data-structured-data="article"]')) return null;
  const metadata = getPageMetadata();
  const author = metadata.authorId ? await getAuthor(metadata.authorId).catch(() => null) : null;
  const canonical = document.head.querySelector('link[rel="canonical"]')?.href;
  const schema = articleSchema({
    type,
    url: canonical || `${window.location.origin}${window.location.pathname}`,
    title: metadata.title || document.title,
    description: metadata.description,
    // the page's own image (not the platform's default share image)
    image: [metadata.featuredImage, metadata.image]
      .find((src) => src && !/default-meta-image/.test(src)),
    publishDate: metadata.publishDate,
    modifiedDate: metadata.modifiedDate,
    authorName: author?.name || metadata.author,
    language: metadata.language,
    // the page's keywords meta (tags are taxonomy IDs, not words)
    keywords: (document.head.querySelector('meta[name="keywords"]')?.content || '').split(',').map((k) => k.trim()).filter(Boolean),
  });
  return appendSchema(schema, 'article');
}

/**
 * Adds the VideoObject JSON-LD of a video to the head (once per video URL), from the Video
 * block's authored fields and the page's publish date (AI crawlability audit B.14).
 * @param {{ name: string, link: string, description?: string, thumbnail?: string }} video
 * @returns {HTMLScriptElement|null}
 */
export function addVideoStructuredData(video) {
  const metadata = getPageMetadata();
  const schema = videoSchema({
    ...video,
    pageUrl: window.location.href,
    uploadDate: metadata.publishDate || metadata.modifiedDate,
    language: metadata.language,
  });
  const id = schema?.embedUrl || schema?.contentUrl;
  const added = [...document.head.querySelectorAll('script[data-structured-data="video"]')]
    .some((script) => script.dataset.video === id);
  if (!schema || added) return null;
  const script = appendSchema(schema, 'video');
  script.dataset.video = id;
  return script;
}
