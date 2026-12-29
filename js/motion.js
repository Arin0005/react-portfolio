export const reduced = matchMedia("(prefers-reduced-motion: reduce)");

// One observer for short, one-time entrances. Content starts out readable.
const observer = "IntersectionObserver" in window
  ? new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (!reduced.matches) entry.target.classList.add("entered");
      }
    }, { threshold: 0.12 })
  : null;

export function reveal(element) {
  observer?.observe(element);
}

// Measure the old positions, update the list, then slide retained rows into place.
export function rearrange(list, update) {
  if (reduced.matches || !list.animate) return update();
  const positions = new Map();
  for (const row of list.children) {
    positions.set(row.dataset.id, row.getBoundingClientRect().top);
  }
  update();
  const moves = [];
  for (const row of list.children) {
    const top = positions.get(row.dataset.id);
    if (top === undefined) continue;
    const distance = top - row.getBoundingClientRect().top;
    if (Math.abs(distance) > 1) moves.push({ row, distance });
  }
  for (const { row, distance } of moves) {
    row.animate([{ translate: "0 " + distance + "px" }, { translate: "0 0" }],
      { duration: 320, easing: "ease-out" });
  }
}
