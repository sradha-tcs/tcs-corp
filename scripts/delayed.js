// add delayed functionality here

// the data layer -> Web SDK bridge (utils/web-sdk.js, KB-D-074): only on pages that turn it on
// (metadata web-sdk = on); its module isn't loaded otherwise; never while Adobe's aem-martech
// plugin runs (KB-D-080: it sends to the Web SDK itself, the bridge would send everything twice)
if (!document.documentElement.dataset.martech
  && /^(on|yes|true)$/i.test(document.head.querySelector('meta[name="web-sdk"]')?.content?.trim() || '')) {
  import('../utils/web-sdk.js').then(({ startWebSdkBridge }) => startWebSdkBridge()).catch(() => {});
}
