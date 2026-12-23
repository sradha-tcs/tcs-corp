import {
  decorateBlock,
  decorateBlocks,
  decorateIcons,
  loadBlock,
  loadScript,
  loadSections,
} from './aem.js';
import { decorateRichtext } from './editor-support-rte.js';
import { applyBlockOptions } from '../decorators/block-options-decorator.js';
import {
  aliasLegacyBlocks, decorateButtons, decorateMain, decorateSectionsWithOptions,
} from './scripts.js';

let promiseChanges$ = Promise.resolve();

/**
 * The AEM forms of a re-rendered part of the page are annotated again for the editor (their
 * fields in the content tree): forms editor support (form-editor-support.js), loaded on demand.
 */
async function instrumentForms(root) {
  if (!root?.querySelector('.form.block form, .block.form form')) return;
  const { instrumentFormsIn } = await import('./form-editor-support.js');
  await instrumentFormsIn(root);
}

/** removes the ids of an element that is about to be replaced (its replacement takes them) */
function dropIds(el) {
  [el, ...el.querySelectorAll('[id]')].forEach((node) => node.removeAttribute('id'));
}

async function applyChanges(event) {
  await promiseChanges$;

  // redecorate default content and blocks on patches (in the properties rail)
  const { detail } = event;

  const resource = detail?.request?.target?.resource // update, patch components
    || detail?.request?.target?.container?.resource // update, patch, add to sections
    || detail?.request?.to?.container?.resource; // move in sections
  if (!resource) return false;
  const updates = detail?.response?.updates;
  if (!updates.length) return false;
  const { content } = updates[0];
  if (!content) return false;

  // load dompurify
  await loadScript(`${window.hlx.codeBasePath}/scripts/dompurify.min.js`);

  const sanitizedContent = window.DOMPurify.sanitize(content, { USE_PROFILES: { html: true } });
  const parsedUpdate = new DOMParser().parseFromString(sanitizedContent, 'text/html');
  const element = document.querySelector(`[data-aue-resource="${resource}"]`);

  if (element) {
    if (element.matches('main')) {
      const newMain = parsedUpdate.querySelector(`[data-aue-resource="${resource}"]`);
      if (!newMain) return false;
      newMain.style.display = 'none';
      element.insertAdjacentElement('afterend', newMain);
      decorateMain(newMain);
      decorateRichtext(newMain);
      await loadSections(newMain);
      element.remove();
      newMain.style.display = null;
      await instrumentForms(newMain);
      // eslint-disable-next-line no-use-before-define
      attachEventListeners(newMain);
      return true;
    }

    const block = element.parentElement?.closest('.block[data-aue-resource]') || element?.closest('.block[data-aue-resource]');
    if (block) {
      const blockResource = block.getAttribute('data-aue-resource');
      const newBlock = parsedUpdate.querySelector(`[data-aue-resource="${blockResource}"]`);
      // an AEM form (blocks/form) is updated by its own editor support (form-editor-support.js)
      if (block.dataset.aueModel === 'form') return true;
      if (newBlock) {
        newBlock.style.display = 'none';
        // the block is replaced: its ids go first, so the new one gets them (not "-2")
        dropIds(block);
        block.insertAdjacentElement('afterend', newBlock);
        // a block authored under a former name (TCS Header) is decorated as its successor
        aliasLegacyBlocks(newBlock);
        decorateButtons(newBlock);
        decorateIcons(newBlock);
        decorateBlock(newBlock);
        applyBlockOptions(newBlock);
        decorateRichtext(newBlock);
        await loadBlock(newBlock);
        block.remove();
        newBlock.style.display = null;
        return true;
      }
    } else {
      // sections and default content, may be multiple in the case of richtext
      const newElements = parsedUpdate.querySelectorAll(`[data-aue-resource="${resource}"],[data-richtext-resource="${resource}"]`);
      if (newElements.length) {
        const { parentElement } = element;
        if (element.matches('.section')) {
          const [newSection] = newElements;
          newSection.style.display = 'none';
          dropIds(element);
          element.insertAdjacentElement('afterend', newSection);
          aliasLegacyBlocks(newSection);
          decorateButtons(newSection);
          decorateIcons(newSection);
          decorateRichtext(newSection);
          decorateSectionsWithOptions(parentElement);
          decorateBlocks(parentElement);
          applyBlockOptions(parentElement);
          await loadSections(parentElement);
          element.remove();
          newSection.style.display = null;
          await instrumentForms(newSection);
        } else {
          element.replaceWith(...newElements);
          decorateButtons(parentElement);
          decorateIcons(parentElement);
          decorateRichtext(parentElement);
        }
        return true;
      }
    }
  }

  return false;
}

function attachEventListeners(main) {
  [
    'aue:content-patch',
    'aue:content-update',
    'aue:content-add',
    'aue:content-move',
    'aue:content-remove',
    'aue:content-copy',
  ].forEach((eventType) => main?.addEventListener(eventType, async (event) => {
    event.stopPropagation();
    promiseChanges$ = applyChanges(event);
    const applied = await promiseChanges$;
    if (!applied) window.location.reload();
  }));
  // AEM forms (blocks/form, AEM Forms for Edge Delivery): their fields are edited in place
  import('./form-editor-support.js').then((module) => module.attachEventListners(main));
}

attachEventListeners(document.querySelector('main'));

// decorate rich text
// this has to happen after decorateMain(), and everythime decorateBlocks() is called
decorateRichtext();
// in cases where the block decoration is not done in one synchronous iteration we need to listen
// for new richtext-instrumented elements. this happens for example when using experimentation.
const observer = new MutationObserver(() => decorateRichtext());
observer.observe(document, { attributeFilter: ['data-richtext-prop'], subtree: true });
