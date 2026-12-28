// Keep the whole inquiry accessible as date rows and service fields change.
(() => {
  const frame = document.querySelector('#form iframe');
  if (!frame) return;
  let observer;
  function fit() {
    const body = frame.contentDocument?.body;
    if (!body || !body.querySelector('#request')) return;
    observer?.disconnect();
    observer = new ResizeObserver(() => {
      frame.style.height = Math.ceil(body.getBoundingClientRect().height) + 2 + 'px';
    });
    observer.observe(body);
    body.querySelector('#sent').addEventListener('focus', () => {
      requestAnimationFrame(() => frame.scrollIntoView({block:'center'}));
    });
  }
  frame.addEventListener('load', fit);
  fit();
})();
