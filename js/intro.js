export function playIntro({
  bg = "#1a1b1d",
  a = "#f8f3ea",
  t = "#ffba7a",
  font = "Inter, Arial, sans-serif",
  weight = "700",
  deadline = performance.now() + 1850,
} = {}) {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  if (motion.matches || deadline <= performance.now()) return () => {};
  try {
    if (sessionStorage.getItem("at-intro")) return () => {};
  } catch {
    return () => {};
  }

  const wrap = document.createElement("dialog");
  wrap.id = "intro";
  wrap.setAttribute("aria-label", "AT intro");
  wrap.style.setProperty("--intro-bg", bg);
  wrap.style.setProperty("--intro-fg", a);

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  const skip = document.createElement("button");
  skip.textContent = "Skip intro";
  skip.autofocus = true;
  const ctx = canvas.getContext("2d");
  const mask = document.createElement("canvas");
  const ink = mask.getContext("2d");
  if (!ctx || !ink) return () => {};

  wrap.append(canvas, skip);
  document.body.append(wrap);
  wrap.showModal();
  try {
    sessionStorage.setItem("at-intro", "1");
  } catch {
    // The animation can still be skipped if storage becomes unavailable.
  }

  const remaining = Math.max(0, deadline - performance.now());
  const fade = Math.min(300, remaining / 4);
  wrap.style.transitionDuration = fade + "ms";
  let frame;
  const fadeTimer = setTimeout(() => (wrap.style.opacity = "0"), remaining - fade);
  const endTimer = setTimeout(remove, remaining);

  function remove() {
    cancelAnimationFrame(frame);
    clearTimeout(fadeTimer);
    clearTimeout(endTimer);
    motion.removeEventListener("change", onMotionChange);
    if (wrap.open) wrap.close();
    wrap.remove();
  }
  function onMotionChange(event) {
    if (event.matches) remove();
  }
  wrap.addEventListener("click", remove);
  wrap.addEventListener("cancel", (event) => {
    event.preventDefault();
    remove();
  });
  motion.addEventListener("change", onMotionChange);

  const width = (canvas.width = canvas.clientWidth);
  const height = (canvas.height = canvas.clientHeight);
  const fontSize = Math.min(width * 0.45, 260);
  const logoFont = `${weight} ${fontSize}px ${font}`;

  // Wait for the local logo font so the particle positions use its real shape.
  document.fonts.load(logoFont, "AT").then(drawLogo, drawLogo);
  function drawLogo() {
    if (!wrap.open || !width || !height || performance.now() >= deadline - fade) return;
    ink.font = logoFont;
    ink.textBaseline = "middle";
    const aWidth = ink.measureText("A").width;
    const wordWidth = aWidth + ink.measureText("T").width;
    const left = (width - wordWidth) / 2;
    // Sample only the logo area, on the same 8px grid as the visible canvas.
    const maskLeft = Math.max(0, Math.floor((left - fontSize / 2) / 8) * 8);
    const maskTop = Math.max(0, Math.floor((height / 2 - fontSize) / 8) * 8);
    mask.width = Math.min(width, Math.ceil(left + wordWidth + fontSize / 2)) - maskLeft;
    mask.height = Math.min(height, Math.ceil(height / 2 + fontSize)) - maskTop;
    ink.font = logoFont;
    ink.textBaseline = "middle";
    const logoX = left - maskLeft;
    const logoY = height / 2 - maskTop;
    ink.fillStyle = a;
    ink.fillText("A", logoX, logoY);
    ink.fillStyle = t;
    ink.fillText("T", logoX + aWidth, logoY);

    // Sample the painted letters to find where each dot should land.
    const pixels = ink.getImageData(0, 0, mask.width, mask.height).data;
    const dots = [];
    for (let x = 0; x < mask.width; x += 8) {
      for (let y = 0; y < mask.height; y += 8) {
        const i = (y * mask.width + x) * 4;
        if (pixels[i + 3] <= 128) continue;
        dots.push({
          startX: Math.random() * width,
          startY: Math.random() * height,
          x: x + maskLeft,
          y: y + maskTop,
          color: `rgb(${pixels[i]}, ${pixels[i + 1]}, ${pixels[i + 2]})`,
        });
      }
    }

    const duration = Math.max(1, Math.min(1200, deadline - fade - performance.now()));
    let start;
    frame = requestAnimationFrame(function draw(now) {
      start ??= now;
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - progress) ** 3;
      ctx.clearRect(0, 0, width, height);
      for (const dot of dots) {
        ctx.fillStyle = dot.color;
        ctx.fillRect(
          dot.startX + (dot.x - dot.startX) * eased,
          dot.startY + (dot.y - dot.startY) * eased,
          6,
          6,
        );
      }
      if (progress < 1) frame = requestAnimationFrame(draw);
    });
  }
  return remove;
}
