// Keep visual reading order aligned with the lightbox, even before lazy images load.
const grid = document.querySelector('.wedding-grid');
const tiles = [...grid.querySelectorAll('a')];
function arrangePhotos() {
  const style = getComputedStyle(grid);
  const count = Number(style.getPropertyValue('--tracks'));
  const gap = parseFloat(style.columnGap);
  const width = (grid.getBoundingClientRect().width - gap * (count - 1)) / count;
  const bottoms = Array(count).fill(0);
  for (const tile of tiles) {
    const photo = tile.querySelector('img');
    const column = bottoms.indexOf(Math.min(...bottoms));
    tile.style.width = width + 'px';
    tile.style.left = column * (width + gap) + 'px';
    tile.style.top = bottoms[column] + 'px';
    bottoms[column] += gap + width * photo.getAttribute('height') / photo.getAttribute('width');
  }
  grid.style.height = Math.max(...bottoms) - gap + 'px';
  grid.classList.add('packed');
}
arrangePhotos();
window.addEventListener('resize', arrangePhotos);
