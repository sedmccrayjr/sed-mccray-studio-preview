const $ = selector => document.querySelector(selector);
const stage = $('.stage');
const home = $('#home');
const scene = $('.scene');
const controls = $('.controls');
const reveal = $('.reveal');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
// Reuse the exact responsive image sources and grid geometry behind the photos.
const ambient = document.createElement('div');
ambient.className = 'scene ambient';
ambient.setAttribute('aria-hidden','true');
for (const photo of scene.querySelectorAll('img')) {
  const tile = document.createElement('div');
  tile.className = 'slide';
  const image = photo.cloneNode();
  image.alt = '';
  tile.append(image);
  ambient.append(tile);
}
scene.before(ambient);
const clamp = n => Math.max(0, Math.min(1, n));
let range = 0;
function onScroll(){
  const distance = -home.getBoundingClientRect().top;
  const progress = range ? clamp(distance / range / .72) : 0;
  const open = motion.matches ? progress * progress * (3 - 2 * progress) : Number(progress >= .5);
  stage.style.setProperty('--open', open);
  stage.style.setProperty('--exit', range ? clamp((distance-range)/stage.offsetHeight) : 0);
  const expanded = open >= .55;
  if (expanded !== controls.inert) {
    const focused = document.activeElement;
    const keyboardFocus = focused.matches(":focus-visible");
    scene.inert = !expanded;
    controls.inert = expanded;
    if (keyboardFocus && controls.contains(focused)) {
      scene.firstElementChild.focus({preventScroll:true});
    } else if (keyboardFocus && scene.contains(focused)) {
      reveal.focus({preventScroll:true});
    }
  }
}
function measure(){
  range = home.offsetHeight - stage.offsetHeight;
  onScroll();
}
document.querySelectorAll('a[href="#portfolio"]').forEach(link=>{
  link.addEventListener('click',event=>{
    if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if(location.hash !== '#portfolio') history.pushState(null,'','#portfolio');
    $('#portfolio').scrollIntoView({behavior:motion.matches ? 'smooth' : 'instant'});
  });
});
home.classList.add('ready');
measure();
new ResizeObserver(measure).observe(home);
motion.addEventListener('change',measure);
addEventListener('scroll',onScroll,{passive:true});
addEventListener('pageshow',measure);
function menu(open){
  $('#menu').setAttribute('aria-expanded',open);
  $('#menu').textContent = open ? 'Close' : 'Menu';
  $('header').classList.toggle('expanded',open);
}
$('#menu').onclick = () => menu(!$('header').classList.contains('expanded'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu')) menu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('header').classList.contains('expanded')){menu(false);$('#menu').focus()}
});
// Decorative film stays silent and pauses off screen.
const film = $('#studio-film');
const toggleFilm = $('#film-toggle');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let wantsFilm = !reduced.matches && !navigator.connection?.saveData;
let inView = false;
function updateFilm(){
  if (wantsFilm && inView && !document.hidden) {
    film.play().catch(()=>{ /* The poster and play control remain available. */ });
  } else film.pause();
}
function syncToggle(){
  toggleFilm.classList.toggle('playing',!film.paused);
  toggleFilm.setAttribute('aria-label',film.paused ? 'Play background video' : 'Pause background video');
}
toggleFilm.hidden = false;
toggleFilm.onclick = ()=>{ wantsFilm = film.paused; updateFilm(); };
film.addEventListener('play',syncToggle);
film.addEventListener('pause',syncToggle);
film.addEventListener('error',()=>{toggleFilm.hidden = true;});
reduced.addEventListener('change',()=>{if(reduced.matches){wantsFilm=false;updateFilm();}});
document.addEventListener('visibilitychange',updateFilm);
new IntersectionObserver(([entry])=>{
  inView = entry.isIntersecting;
  updateFilm();
}).observe(film);

// Defer the review widget until visitors approach this section.
const reviews = $('.review-feed');
const reviewObserver = new IntersectionObserver(entries => {
  if (!entries.some(entry => entry.isIntersecting)) return;
  reviewObserver.disconnect();
  const script = document.createElement('script');
  script.src = 'https://elfsightcdn.com/platform.js';
  script.async = true;
  script.onerror = () => {
    reviews.style.minHeight = '0';
    reviews.innerHTML = '<p>Reviews are unavailable right now.</p>';
  };
  document.head.append(script);
}, {rootMargin:'1000px 0px'});
reviewObserver.observe(reviews);
