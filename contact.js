// Keep the official HoneyBook placement alive when visitors leave and return.
const form = document.querySelector('#form');
function loadContactForm() {
  if (form.dataset.requested) return;
  form.dataset.requested = 'true';
  window._HB_ = window._HB_ || {};
  window._HB_.pid = '686e37f75d19e700070d1246';
  const observer = new MutationObserver(() => {
    const frame = form.querySelector('iframe');
    if (!frame) return;
    frame.title = form.getAttribute('aria-label');
    observer.disconnect();
  });
  observer.observe(form,{childList:true,subtree:true});
  const loader = document.createElement('script');
  loader.async = true;
  loader.src = 'https://widget.honeybook.com/assets_users_production/websiteplacements/placement-controller.min.js';
  loader.onerror = () => {
    observer.disconnect();
    form.hidden = true;
  };
  document.head.append(loader);
}
const nearby = new IntersectionObserver(entries => {
  if(entries.some(entry => entry.isIntersecting)){
    nearby.disconnect();
    loadContactForm();
  }
},{rootMargin:'900px 0px'});
nearby.observe(form);
document.querySelectorAll('a[href="#contact"]').forEach(link=>{
  link.addEventListener('click',loadContactForm);
});

if(location.hash === '#contact') loadContactForm();
