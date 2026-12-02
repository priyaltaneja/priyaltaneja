const masthead = document.querySelector('.masthead');
const progress = document.querySelector('.reading-progress');
const menu = document.querySelector('.contents-menu');
const sectionLabel = document.querySelector('.reading-section');
const menuToggle = menu.querySelector('summary');
const links = [...menu.querySelectorAll('a')];
const sections = links.map((link) => document.getElementById(link.hash.slice(1)));

let frame = 0;
let activeIndex = -1;

function updateReadingPosition() {
  frame = 0;
  const page = document.scrollingElement;
  const scrollRange = page.scrollHeight - page.clientHeight;
  const readingLine = masthead.getBoundingClientRect().bottom + 30;
  let currentIndex = 0;

  for (let index = 1; index < sections.length; index += 1) {
    if (sections[index].getBoundingClientRect().top > readingLine) break;
    currentIndex = index;
  }

  progress.value = scrollRange > 0 ? Math.min(100, Math.max(0, 100 * page.scrollTop / scrollRange)) : 100;

  if (currentIndex !== activeIndex) {
    links[activeIndex]?.removeAttribute('aria-current');
    links[currentIndex].setAttribute('aria-current', 'location');
    sectionLabel.textContent = links[currentIndex].textContent;
    activeIndex = currentIndex;
  }
}

function scheduleUpdate() {
  if (!frame) frame = requestAnimationFrame(updateReadingPosition);
}

progress.hidden = false;
scheduleUpdate();
window.addEventListener('scroll', scheduleUpdate, { passive: true });
window.addEventListener('resize', scheduleUpdate);
window.addEventListener('pageshow', scheduleUpdate);
window.addEventListener('hashchange', scheduleUpdate);

menu.addEventListener('click', (event) => {
  if (event.target.closest('a')) menu.open = false;
});

menu.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.open) {
    menu.open = false;
    menuToggle.focus();
  }
});
