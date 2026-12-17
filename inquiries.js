// Local event queue only. No analytics account, cookies, or network requests.
(() => {
  const record = event => (window.dataLayer ||= []).push(event);
  const path = location.pathname.replace(/index\.html$/, '');
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href]');
    if (!link) return;
    const channel = link.hash === '#contact' ? 'form'
      : link.hostname === 'booking.sedmccraystudio.com' ? 'honeybook'
      : link.protocol === 'mailto:' ? 'email' : link.protocol === 'tel:' ? 'phone' : null;
    if (channel) record({event:'inquiry_click',channel,page_path:path,
      placement:link.closest('header') ? 'header' : link.closest('.copy') ? 'intro'
        : link.closest('#about') ? 'about' : 'contact'});
  });
  // Landing page views are a proxy, never a verified HoneyBook submission.
  if (path.endsWith('/thank-you.html') && !history.state?.inquirySeen) {
    history.replaceState({...history.state,inquirySeen:true},'');
    record({event:'inquiry_thank_you_view'});
  }
})();
