const masthead = document.querySelector('.masthead');
const progress = document.querySelector('.section-progress progress');
const links = [...document.querySelectorAll('.section-progress a')];
const sections = links.map((link) => document.getElementById(link.hash.slice(1)));

let frame = 0;
let activeIndex = -1;

function updateReadingPosition() {
  frame = 0;
  const page = document.scrollingElement;
  const scrollRange = Math.max(0, page.scrollHeight - page.clientHeight);
  const scrollPosition = Math.min(scrollRange, Math.max(0, page.scrollTop));
  const readingLine = masthead.getBoundingClientRect().bottom + 22;

  // The line advances between navigation markers at the pace of each section.
  const sectionStops = sections.map((section, index) => index === 0 ? 0 : Math.min(
    scrollRange,
    Math.max(0, scrollPosition + section.getBoundingClientRect().top - readingLine),
  ));
  const currentIndex = sectionStops.findLastIndex((stop) => stop <= scrollPosition);
  const segmentStart = sectionStops[currentIndex];
  const segmentEnd = sectionStops[currentIndex + 1] ?? scrollRange;
  const fraction = segmentEnd === segmentStart ? 1 : (scrollPosition - segmentStart) / (segmentEnd - segmentStart);

  const track = progress.getBoundingClientRect();
  const markerPosition = (link) => {
    const marker = link.getBoundingClientRect();
    return marker.left + marker.width / 2;
  };
  const from = markerPosition(links[currentIndex]);
  const to = links[currentIndex + 1] ? markerPosition(links[currentIndex + 1]) : track.right;
  const position = from + (to - from) * fraction;
  progress.value = track.width ? Math.min(100, Math.max(0, 100 * (position - track.left) / track.width)) : 0;
  progress.setAttribute('aria-valuetext', `${scrollRange ? Math.round(100 * scrollPosition / scrollRange) : 100}% read`);

  if (currentIndex !== activeIndex) {
    if (activeIndex === -1) document.querySelector('.section-progress [aria-current]')?.removeAttribute('aria-current');
    else links[activeIndex].removeAttribute('aria-current');
    links[currentIndex].setAttribute('aria-current', 'location');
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
document.fonts?.ready.then(scheduleUpdate);
