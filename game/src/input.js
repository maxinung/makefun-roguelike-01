// Mouse and keyboard. One delegated click listener reads data-action
// attributes; keys mirror the same verbs (1–9 pick a card, arrows aim,
// Enter plays it, Space ends the turn, D/M peek at deck and map).

export function bindInput(handlers) {
  document.addEventListener('click', (event) => {
    const el = event.target.closest('[data-action]');
    if (!el || el.disabled) return;
    handlers.action(el.dataset.action, el.dataset, el);
  });

  document.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key;
    if (/^[1-9]$/.test(key)) handlers.pickCard(Number(key) - 1);
    else if (key === 'ArrowLeft' || key === 'ArrowRight') {
      handlers.aim(key === 'ArrowRight' ? 1 : -1);
      event.preventDefault();
    } else if (key === 'Enter') handlers.confirmCard();
    else if (key === ' ') {
      handlers.endTurn();
      event.preventDefault();
    } else if (key === 'Escape') handlers.escape();
    else if (key === 'd' || key === 'D') handlers.action('toggle-deck', {});
    else if (key === 'm' || key === 'M') handlers.action('toggle-map', {});
  });
}
