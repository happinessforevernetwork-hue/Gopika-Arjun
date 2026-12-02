'use strict';

const byId = id => document.getElementById(id);
const gallery = byId('thumbs');
const thumbnails = Array.from(gallery.querySelectorAll('.thumb'));
const chapters = Array.from(byId('chapters').querySelectorAll('button'));
const lightbox = byId('lightbox');
const stage = byId('stage');
const lightStage = lightbox.querySelector('.light-stage');
const lightImage = byId('light-img');
const coverImage = byId('spread');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const scrollBehavior = () => reducedMotion.matches ? 'instant' : 'smooth';
let page = 1;

function setZoom(enabled) {
  lightbox.classList.toggle('zoomed', enabled);
  byId('zoom').textContent = enabled ? 'Fit to screen' : 'Zoom in';
  byId('zoom').setAttribute('aria-pressed', String(enabled));
  lightStage.scrollTo(0, 0);
}

function showPage(number) {
  page = Math.max(1, Math.min(thumbnails.length, number));
  const current = thumbnails[page - 1];
  const description = current.getAttribute('aria-label');
  const position = 'Page ' + page + ' of ' + thumbnails.length;
  coverImage.src = current.href;
  coverImage.alt = description;
  byId('position').textContent = position;
  byId('light-position').textContent = position;
  if (lightbox.open) {
    lightImage.src = current.href;
    lightImage.alt = description;
    setZoom(false);
  }
  const chapter = chapters.filter(button => Number(button.dataset.page) <= page).at(-1);
  chapters.forEach(button => button.setAttribute('aria-current', String(button === chapter)));
  thumbnails.forEach(thumb => {
    if (thumb === current) thumb.setAttribute('aria-current','page');
    else thumb.removeAttribute('aria-current');
  });
  document.querySelectorAll('[data-step]').forEach(button => {
    button.disabled = Number(button.dataset.step) < 0 ? page === 1 : page === thumbnails.length;
  });
}

byId('browse').addEventListener('click', () => {
  gallery.hidden = !gallery.hidden;
  byId('browse').setAttribute('aria-expanded', String(!gallery.hidden));
  if (!gallery.hidden) thumbnails[page - 1].focus({preventScroll:true});
});

function jumpToPage(number) {
  showPage(number);
  gallery.hidden = true;
  byId('browse').setAttribute('aria-expanded', 'false');
  byId('folio').focus({preventScroll:true});
  byId('folio').scrollIntoView({block:'start',behavior:scrollBehavior()});
}

gallery.addEventListener('click', event => {
  const thumb = event.target.closest('[data-page]');
  if (!thumb || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  jumpToPage(Number(thumb.dataset.page));
});
chapters.forEach(button => button.addEventListener('click', () => jumpToPage(Number(button.dataset.page))));
document.querySelectorAll('[data-step]').forEach(button => {
  button.addEventListener('click', () => showPage(page + Number(button.dataset.step)));
});
function handleArrows(event) {
  if (event.altKey || event.ctrlKey || event.metaKey || lightbox.classList.contains('zoomed')) return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  showPage(page + (event.key === 'ArrowRight' ? 1 : -1));
}
byId('folio').addEventListener('keydown', handleArrows);
lightbox.addEventListener('keydown', handleArrows);
function useSwipe(element) {
  let start = null;
  element.addEventListener('touchstart', event => {
    const touch = event.touches[0];
    start = event.touches.length === 1 ? [touch.clientX,touch.clientY] : null;
  }, {passive:true});
  element.addEventListener('touchcancel', () => {start = null;}, {passive:true});
  element.addEventListener('touchend', event => {
    if (!start || lightbox.classList.contains('zoomed') || window.visualViewport?.scale > 1) return;
    const dx = event.changedTouches[0].clientX - start[0];
    const dy = event.changedTouches[0].clientY - start[1];
    start = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) showPage(page + (dx < 0 ? 1 : -1));
  }, {passive:true});
}
useSwipe(stage);
useSwipe(lightStage);
byId('expand').addEventListener('click', () => {
  lightbox.showModal();
  document.body.style.overflow = 'hidden';
  showPage(page);
  byId('close').focus();
});
byId('close').addEventListener('click', () => lightbox.close());
lightbox.addEventListener('close', () => {
  document.body.style.overflow = '';
  setZoom(false);
  byId('expand').focus({preventScroll:true});
});
byId('zoom').addEventListener('click', () => setZoom(!lightbox.classList.contains('zoomed')));
showPage(1);

// Keep a single audio element alive while guests read and turn pages.
const soundtrack = byId('wedding-music');
const musicToggle = byId('music-toggle');
let retryOnGesture = true;
let playRequest = 0;

function updateMusicButton() {
  const caption = soundtrack.paused ? 'Play music' : 'Pause music';
  musicToggle.setAttribute('aria-label', caption);
  musicToggle.title = caption;
  musicToggle.querySelector('use').setAttribute('href', soundtrack.paused ? '#i-sound' : '#i-pause');
}

function stopAutomaticRetry() {
  retryOnGesture = false;
  document.removeEventListener('click', retryAfterGesture);
  document.removeEventListener('keydown', retryAfterGesture);
}

function unavailable() {
  stopAutomaticRetry();
  musicToggle.hidden = true;
}

async function playMusic() {
  const request = ++playRequest;
  try {
    await soundtrack.play();
    if (request === playRequest) stopAutomaticRetry();
  } catch (error) {
    if (request !== playRequest) return;
    if (error.name === 'NotSupportedError' || soundtrack.error) unavailable();
  }
  updateMusicButton();
}

function retryAfterGesture(event) {
  if (!retryOnGesture || !soundtrack.paused || event.target.closest?.('#music-toggle')) return;
  if (event.type === 'keydown' && (event.repeat || !['Enter',' '].includes(event.key))) return;
  void playMusic();
}

soundtrack.volume = 0.5;
soundtrack.addEventListener('playing', () => { stopAutomaticRetry(); updateMusicButton(); });
soundtrack.addEventListener('pause', updateMusicButton);
soundtrack.addEventListener('error', unavailable);
musicToggle.addEventListener('click', () => {
  if (soundtrack.paused) {
    void playMusic();
  } else {
    ++playRequest;
    stopAutomaticRetry();
    soundtrack.pause();
  }
});
document.addEventListener('click', retryAfterGesture);
document.addEventListener('keydown', retryAfterGesture);
byId('enter').addEventListener('click', () => byId('story').focus({preventScroll:true}));
updateMusicButton();
if (soundtrack.error) unavailable();
else void playMusic();
