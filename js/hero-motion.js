export function heroMotion() {
  const hero = document.querySelector(".hero");
  const portrait = hero.querySelector(".portrait");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const mouse = matchMedia("(hover: hover) and (pointer: fine)");
  const stacked = matchMedia("(max-width: 759px)");
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  let frame;
  let tilt;
  let introObserver;

  function enter() {
    if (motion.matches || location.hash || hero.getBoundingClientRect().bottom <= 0) return;
    hero.classList.add("hero-enter");
  }

  // The AT intro removes its dialog on completion, skip or Escape.
  if (document.querySelector("#intro")) {
    introObserver = new MutationObserver(() => {
      if (document.querySelector("#intro")) return;
      introObserver.disconnect();
      enter();
    });
    introObserver.observe(document.body, { childList: true });
  } else {
    enter();
  }
  hero.addEventListener("animationend", (event) => {
    const lastHeadline = hero.querySelector(stacked.matches ? ".right h2" : ".right em");
    if (event.animationName === "hero-headline" && event.target === lastHeadline) {
      hero.classList.remove("hero-enter");
    }
  }, options);

  hero.addEventListener("pointermove", (event) => {
    if (!mouse.matches || motion.matches || event.pointerType !== "mouse") return;
    tilt = { x: event.clientX, y: event.clientY };
    if (frame !== undefined) return;
    frame = requestAnimationFrame(() => {
      frame = undefined;
      const bounds = hero.getBoundingClientRect();
      const x = (tilt.x - bounds.left) / bounds.width - 0.5;
      const y = (tilt.y - bounds.top) / bounds.height - 0.5;
      portrait.style.setProperty("--portrait-x", `${x * 12}px`);
      portrait.style.setProperty("--portrait-y", `${y * 8}px`);
      portrait.style.setProperty("--portrait-tilt-x", `${-y * 5}deg`);
      portrait.style.setProperty("--portrait-tilt-y", `${x * 5}deg`);
    });
  }, options);

  function resetDepth() {
    cancelAnimationFrame(frame);
    frame = undefined;
    for (const property of ["x", "y", "tilt-x", "tilt-y"]) {
      portrait.style.removeProperty("--portrait-" + property);
    }
  }
  hero.addEventListener("pointerleave", resetDepth, options);
  mouse.addEventListener("change", resetDepth, options);
  motion.addEventListener("change", () => {
    hero.classList.remove("hero-enter");
    resetDepth();
  }, options);
  window.addEventListener("pagehide", (event) => {
    introObserver?.disconnect();
    resetDepth();
    hero.classList.remove("hero-enter");
    if (!event.persisted) listeners.abort();
  }, options);
}
