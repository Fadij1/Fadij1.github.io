// Mouse handler for elements with the `.spotlight` class (see index.css):
// feeds the cursor position to CSS so a soft glow follows the pointer.
export function trackSpotlight(e) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--x', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--y', `${e.clientY - rect.top}px`);
}
