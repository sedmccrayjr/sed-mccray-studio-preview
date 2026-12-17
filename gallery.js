const pictures = [...document.querySelectorAll('.feature img, .pictures img')];
const viewer = document.querySelector('dialog');
const image = viewer.querySelector('img');
const [closeButton, previous, next] = viewer.querySelectorAll('button');
let index = 0;
function show(n) {
  index = (n + pictures.length) % pictures.length;
  image.src = pictures[index].closest('a').href;
  image.alt = pictures[index].alt;
  viewer.querySelector('output').textContent = (index+1)+' / '+pictures.length;
}
pictures.forEach((picture,i) => {
  picture.closest('a').onclick = e => {
    if(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    show(i);
    viewer.showModal();
  };
});
previous.hidden = next.hidden = pictures.length === 1;
closeButton.onclick = () => viewer.close();
previous.onclick = () => show(index-1);
next.onclick = () => show(index+1);
viewer.onkeydown = e => {
  if(e.key === 'ArrowLeft') previous.click();
  if(e.key === 'ArrowRight') next.click();
};
// Allow native pinch zoom and distinguish horizontal swipes from vertical drags.
let start;
viewer.addEventListener('touchstart', e => {
  start = e.touches.length === 1 && e.target === image ? e.touches[0] : null;
}, {passive:true});
viewer.addEventListener('touchcancel', () => { start = null; });
viewer.addEventListener('touchend', e => {
  if (!start) return;
  const dx = e.changedTouches[0].clientX - start.clientX;
  const dy = e.changedTouches[0].clientY - start.clientY;
  start = null;
  if (window.visualViewport?.scale > 1) return;
  if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.4)) show(index - Math.sign(dx));
}, {passive:true});
viewer.addEventListener('click', e => {
  if (e.target === viewer) viewer.close();
});
