import { events } from "./content.js";
import icons from "./icons.js";
import { external, modal, localAsset, attribute } from "./ui.js";

function certificatePreview(path) {
  const url = localAsset(path);
  if (!url) return "";
  const file = url.pathname;
  if (!/\.(avif|gif|jpe?g|png|svg|webp|pdf)$/i.test(file)) return "";
  const preview = /\.pdf$/i.test(file)
    ? `<iframe src="${attribute(url.href)}" title="Certificate preview" loading="lazy"></iframe>`
    : `<img src="${attribute(url.href)}" alt="Certificate for this event" loading="lazy">`;
  return `<details class="event-certificate"><summary>Preview certificate</summary>${preview}</details>`;
}

export function timeline() {
  const section = document.querySelector("#milestones");
  const journey = section.querySelector(".milestones-journey");
  const track = section.querySelector(".track");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const desktop = matchMedia("(min-width: 1001px) and (hover: hover) and (pointer: fine)");
  const header = document.querySelector("header");
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  const rail = document.createElement("div");
  rail.className = "timeline";
  rail.innerHTML = `<span class="timeline-progress" aria-hidden="true"></span>
    <span class="timeline-tip" aria-hidden="true"></span>`;
  const progressLine = rail.querySelector(".timeline-progress");
  const progressTip = rail.querySelector(".timeline-tip");

  let expanded;
  const cards = events.map((event, index) => {
    const photoUrl = localAsset(event.photo);
    const photo = photoUrl
      ? `<img src="${attribute(photoUrl.href)}" alt="${attribute(event.photoAlt || event.title)}" loading="lazy">`
      : `<span class="placeholder">${icons["image-plus"]}Event photo 0${index + 1}<small>TO ADD</small></span>`;
    const card = document.createElement("button");
    card.type = "button";
    card.className = "timeline-card";
    card.setAttribute("aria-haspopup", "dialog");
    card.setAttribute("aria-expanded", "false");
    card.innerHTML = `<span class="event-photo">${photo}</span>
      <i aria-hidden="true"><span></span></i>
      <span class="event"><small>${event.date} ↗</small>
        <span class="event-title">${event.title}</span>
        <span class="event-place">${event.place}</span><em>${event.rank}</em>
      </span>`;
    card.addEventListener("click", () => {
      expanded = index;
      card.setAttribute("aria-expanded", "true");
      queueUpdate();
      modal(`
        <div class="event-detail">${photo}
          <strong>${event.date} · ${event.rank}</strong>
          <h3 id="event-detail-title">${event.title}</h3><p>${event.place}</p><p>${event.detail}</p>
          ${external(event.link, "Paper")}${external(event.certificate, "Certificate")}
          ${certificatePreview(event.certificate)}
        </div>`, card);
      const dialog = document.querySelector("dialog");
      dialog.addEventListener("close", () => {
        expanded = undefined;
        card.setAttribute("aria-expanded", "false");
        queueUpdate();
      }, { once: true });
    }, options);
    rail.append(card);
    return card;
  });
  if (!cards.length) return;
  track.replaceChildren(rail);

  let centers = [];
  let cardStep = 0;
  let railWidth = 0;
  let travel = 0;
  let start = 0;
  let scrollDriven = false;
  let paintedOffset;
  let frame;
  let lastVisited = -1;
  let active;
  const clampOffset = (offset) => Math.max(0, Math.min(travel, offset));
  const pageOffset = () => clampOffset(window.scrollY - start);

  function update() {
    frame = undefined;
    if (!railWidth) return;
    const offset = scrollDriven ? pageOffset() : clampOffset(track.scrollLeft);
    const fraction = travel > 0 ? offset / travel : 1;
    // The leading edge starts at the first node and stays in the visible rail.
    const front = centers[0] + fraction * (railWidth - centers[0]);
    if (scrollDriven && Math.abs(track.scrollLeft - offset) > 0.5) track.scrollLeft = offset;
    if (offset !== paintedOffset) {
      paintedOffset = offset;
      // Scope scroll-time style changes to the two elements that use them.
      progressLine.style.setProperty("--timeline-progress", front / railWidth);
      progressTip.style.setProperty("--timeline-tip-x", Math.min(front, railWidth - 4) + "px");
    }
    let reached = 0;
    for (let index = 1; index < centers.length; index++) {
      if (centers[index] <= front + 1) reached = index;
    }
    // Keep visits for this page session, even as the leading edge retracts.
    while (lastVisited < reached) {
      lastVisited++;
      cards[lastVisited].classList.add("is-visited");
    }
    const next = expanded ?? (travel > 0 ? reached : 0);
    if (next !== active) {
      cards[active]?.removeAttribute("aria-current");
      cards[next].setAttribute("aria-current", "true");
      active = next;
    }
  }
  function queueUpdate() {
    if (frame === undefined) frame = requestAnimationFrame(update);
  }
  function measure() {
    const previousStart = start;
    const previousTravel = travel;
    const wasScrollDriven = scrollDriven;
    const inside = wasScrollDriven && window.scrollY >= start - 1 &&
      window.scrollY <= start + travel + 1;
    const previousProgress = travel > 0 ? (paintedOffset ?? track.scrollLeft) / travel : 0;
    const stickyTop = header.offsetHeight + 10;

    railWidth = rail.offsetWidth;
    travel = Math.max(0, track.scrollWidth - track.clientWidth);
    centers = cards.map((card) => card.offsetLeft + card.querySelector("i").offsetWidth / 2);
    cardStep = centers.length > 1 ? centers[1] - centers[0] : cards[0].offsetWidth;
    scrollDriven = desktop.matches && !motion.matches && travel > 1 &&
      stickyTop + track.offsetHeight <= window.innerHeight;
    journey.classList.toggle("is-scroll-driven", scrollDriven);
    if (scrollDriven) {
      journey.style.setProperty("--timeline-sticky-top", stickyTop + "px");
      journey.style.setProperty("--timeline-height", track.offsetHeight + travel + "px");
    } else {
      journey.style.removeProperty("--timeline-height");
    }
    start = journey.getBoundingClientRect().top + window.scrollY - stickyTop;

    if (inside && (start !== previousStart || travel !== previousTravel || !scrollDriven)) {
      if (scrollDriven) window.scrollTo({ top: start + previousProgress * travel, behavior: "instant" });
      else {
        window.scrollTo({ top: start, behavior: "instant" });
        track.scrollLeft = previousProgress * travel;
      }
    }
    paintedOffset = undefined;
    queueUpdate();
  }
  function cancelUpdate() {
    cancelAnimationFrame(frame);
    frame = undefined;
  }

  const entrance = "IntersectionObserver" in window
    ? new IntersectionObserver(([entry], observer) => {
        if (!entry.isIntersecting) return;
        section.classList.add("timeline-enter");
        observer.disconnect();
      }, { threshold: 0.12 })
    : null;
  entrance?.observe(section);

  function navigate(offset, smooth) {
    const next = clampOffset(offset);
    const current = scrollDriven ? pageOffset() : track.scrollLeft;
    if (Math.abs(next - current) < 1) return;
    const behavior = smooth && !motion.matches ? "smooth" : "instant";
    if (scrollDriven) window.scrollTo({ top: start + next, behavior });
    else track.scrollTo({ left: next, behavior });
  }
  track.addEventListener("scroll", () => {
    if (!scrollDriven || Math.abs(track.scrollLeft - pageOffset()) > 1) queueUpdate();
  }, { ...options, passive: true });
  window.addEventListener("scroll", () => {
    if (scrollDriven && pageOffset() !== paintedOffset) queueUpdate();
  }, { ...options, passive: true });
  window.addEventListener("resize", measure, options);
  desktop.addEventListener("change", measure, options);
  motion.addEventListener("change", measure, options);
  const resize = "ResizeObserver" in window ? new ResizeObserver(measure) : null;
  function observeSize() {
    resize?.observe(document.documentElement);
    resize?.observe(track);
    resize?.observe(rail);
  }
  observeSize();
  window.addEventListener("pagehide", (event) => {
    cancelUpdate();
    entrance?.disconnect();
    resize?.disconnect();
    if (!event.persisted) listeners.abort();
  }, options);
  window.addEventListener("pageshow", () => {
    observeSize();
    measure();
    if (!section.classList.contains("timeline-enter")) entrance?.observe(section);
  }, options);
  for (const button of section.querySelectorAll("[data-move]")) {
    button.addEventListener("click", () => {
      const offset = scrollDriven ? pageOffset() : track.scrollLeft;
      navigate(offset + Number(button.dataset.move) * cardStep, true);
    }, options);
  }
  track.addEventListener("keydown", (event) => {
    if (!scrollDriven || event.altKey || event.ctrlKey || event.metaKey ||
        !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    navigate(pageOffset() + (event.key === "ArrowRight" ? 1 : -1) * cardStep, true);
  }, options);
  track.addEventListener("focusin", (event) => {
    const card = event.target.closest(".timeline-card");
    if (!scrollDriven || !card) return;
    const left = card.offsetLeft;
    const offset = pageOffset();
    if (left < offset || left + card.offsetWidth > offset + track.clientWidth) {
      navigate(left < offset ? left : left + card.offsetWidth - track.clientWidth, false);
    }
  }, options);
  measure();
  cancelUpdate();
  update();
  rail.classList.add("timeline-ready");
}
