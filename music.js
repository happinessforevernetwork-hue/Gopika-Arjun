// The album swaps chapters around this single, looping audio element.
const violin = document.querySelector('#violin');
violin.volume = 0.65;

function startViolin() {
  if (violin.paused) {
    // Browsers that deny audible autoplay retry during the first album interaction.
    violin.play().catch(() => {});
  }
}

const firstInteraction = new AbortController();
for (const event of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) {
  document.addEventListener(event, startViolin, {
    capture: true,
    passive: true,
    signal: firstInteraction.signal
  });
}
violin.addEventListener('playing', () => firstInteraction.abort(), {once: true});
window.addEventListener('pageshow', startViolin);
startViolin();
