import { projects } from "./content.js";
import { modal, external, publicHttps, attribute } from "./ui.js";
import { reduced } from "./motion.js";
import icons from "./icons.js";

const page = document.body.dataset.page;
export const image = (p) => `<img alt="" loading="lazy" decoding="async" src="assets/${p.image}">`;
export const tools = (p) => p.tools.split(",").join(" · ");
export const url = (p) => `project.html?id=${p.id}&from=${page}`;

function previewDetails(project, description) {
  return `<p><strong>Category</strong> ${project.category}</p>
    <p>${description}</p>
    <p><strong>Tools</strong> ${tools(project)}</p>`;
}

function previewActions(project) {
  return `<div class="chips preview-actions">
    <a class="pill accent" href="${url(project)}">See project</a>
    ${external(project.repo, "GitHub")}
    ${external(project.live, "Deployment")}
  </div>`;
}

export function projectRows() {
  const list = document.querySelector("#rows");
  const section = list.closest("section");
  const preview = document.querySelector("#float");
  const root = document.documentElement;
  function sizeBackground() {
    const left = section.getBoundingClientRect().left;
    section.style.setProperty("--projects-background-left", -left + "px");
    section.style.setProperty("--projects-background-width", root.clientWidth + "px");
    preview.style.setProperty("--preview-scrollbar-width", innerWidth - root.clientWidth + "px");
  }
  sizeBackground();
  const backgroundSize = new ResizeObserver(sizeBackground);
  backgroundSize.observe(root);
  let expanded = false;
  let hoveredAccent;
  let focusedAccent;
  let previewProject;
  let previewLink;
  let waitingPreview;
  let closeTimer;
  let switchTimer;
  function tint(accent) {
    section.style.setProperty("--project-accent", accent ?? "");
  }
  function cancelClose() {
    clearTimeout(closeTimer);
    clearTimeout(switchTimer);
    closeTimer = undefined;
    switchTimer = undefined;
    waitingPreview = undefined;
  }
  function hidePreview() {
    const returnFocus = preview.contains(document.activeElement) && previewLink;
    cancelClose();
    preview.hidden = true;
    previewLink = undefined;
    if (preview.querySelector("iframe")) {
      preview.replaceChildren();
      previewProject = undefined;
    }
    tint(hoveredAccent ?? focusedAccent);
    if (returnFocus) returnFocus.focus({ preventScroll: true });
  }
  function alignPreview() {
    if (!previewLink || preview.hidden) return;
    const gap = 12;
    const header = document.querySelector("header");
    const topLimit = header.offsetHeight + gap;
    const row = previewLink.closest(".row").getBoundingClientRect();
    const title = previewLink.querySelector("span").getBoundingClientRect();
    preview.style.right = "";
    const right = parseFloat(getComputedStyle(preview).right);
    const hasLive = preview.classList.contains("has-live-preview");
    const minWidth = hasLive ? 360 : 280;
    const titleGap = hasLive ? 2 * gap : gap;
    let availableWidth = root.clientWidth - right - title.right - titleGap;
    if (!hasLive) {
      // Nudge left only as far as the project title allows.
      const shift = Math.min(44, Math.max(0, availableWidth - minWidth));
      preview.style.right = right + shift + "px";
      availableWidth -= shift;
    }
    // Keep the title clear when the row and preview share the same vertical space.
    preview.style.maxWidth = availableWidth >= minWidth ? availableWidth + "px" : "";
    const height = preview.getBoundingClientRect().height;
    const bottomLimit = Math.max(topLimit, innerHeight - height - gap);
    let top = row.top + (row.height - height) / 2;
    if (availableWidth < minWidth) {
      const above = title.top - height - gap;
      const below = title.bottom + gap;
      if (above >= topLimit) top = above;
      else if (below <= bottomLimit) top = below;
      else {
        // A very narrow or zoomed viewport still has the row's dialog button.
        hidePreview();
        return;
      }
    }
    preview.style.top = Math.max(topLimit, Math.min(bottomLimit, top)) + "px";
  }
  function openPreview(project, link) {
    if (previewProject !== project) {
      const liveUrl = publicHttps(project.live);
      const hasLive = Boolean(liveUrl && liveUrl.origin !== location.origin);
      const description = page === "developer" ? project.method : project.summary;
      const info = `<div class="preview-info">
        <div class="preview-copy" tabindex="0">
          ${hasLive ? image(project) : ""}<h4>${project.title}</h4>
          ${previewDetails(project, description)}
        </div>
        ${previewActions(project)}
      </div>`;
      preview.classList.toggle("has-live-preview", hasLive);
      preview.setAttribute("role", "region");
      preview.setAttribute("aria-label", `Preview of ${project.title}`);
      preview.innerHTML = hasLive
        ? `${info}<div class="preview-live">
          <iframe src="${attribute(liveUrl.href)}" title="Live preview of ${attribute(project.title)}" loading="lazy" tabindex="-1" referrerpolicy="no-referrer"
            sandbox="allow-scripts allow-same-origin"></iframe>
        </div>`
        : `${info}<div class="preview-image">${image(project)}</div>`;
      previewProject = project;
    }
    previewLink = link;
    preview.hidden = false;
    tint(project.accent);
    alignPreview();
  }
  function finishHover() {
    const next = waitingPreview;
    if (preview.matches(":hover") || preview.contains(document.activeElement)) {
      cancelClose();
      return;
    }
    hidePreview();
    if (next?.link.matches(":hover")) openPreview(next.project, next.link);
  }
  function scheduleClose() {
    // Leave time to cross the gap between the row and its preview.
    if (closeTimer === undefined) closeTimer = setTimeout(finishHover, 350);
  }
  preview.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse") return;
    cancelClose();
    tint(previewProject.accent);
  });
  preview.addEventListener("pointerleave", scheduleClose);
  preview.addEventListener("focusin", cancelClose);
  preview.addEventListener("focusout", scheduleClose);
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || preview.hidden) return;
    hidePreview();
  });
  preview.addEventListener("keydown", (event) => {
    if (event.key !== "Tab" || !previewLink) return;
    const links = preview.querySelectorAll(".preview-actions a");
    if (event.shiftKey && event.target.matches(".preview-copy")) {
      event.preventDefault();
      previewLink.focus({ preventScroll: true });
    } else if (!event.shiftKey && event.target === links[links.length - 1]) {
      event.preventDefault();
      previewLink.closest(".row").querySelector("button").focus({ preventScroll: true });
    }
  });
  document.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse") return;
    // Let hybrid users scroll the copy and tap links. A touch on the image dismisses the card.
    if (preview.contains(event.target) && event.target.closest("a, .preview-copy")) return;
    hoveredAccent = undefined;
    if (!preview.hidden) hidePreview();
    else tint(focusedAccent);
  });
  window.visualViewport?.addEventListener("resize", () => {
    if (window.visualViewport.scale > 1 && !preview.hidden) hidePreview();
  });
  function render() {
    hoveredAccent = focusedAccent = undefined;
    tint();
    hidePreview();
    const visible = expanded ? projects : projects.slice(0, 5);
    list.innerHTML =
      visible
        .map(
          (p) => `
   <div class="row">
     <a href="${url(p)}"><span>${p.title}</span><small>${page === "developer" ? tools(p) : p.category}</small></a>
     <button aria-haspopup="dialog" aria-label="Preview ${p.title}">${icons["arrow-up-right"]}</button>
   </div>`,
        )
        .join("") +
      `<button class="pill accent" id="more" aria-expanded="${expanded}">${expanded ? "Show featured −" : "More projects +"}</button>`;
    list.querySelectorAll(".row").forEach((row, index) => {
      const p = visible[index];
      row.addEventListener("pointerenter", (event) => {
        if (event.pointerType !== "mouse") return;
        hoveredAccent = p.accent;
        tint(hoveredAccent);
      });
      row.addEventListener("pointerleave", (event) => {
        if (event.pointerType !== "mouse") return;
        hoveredAccent = undefined;
        tint(preview.hidden ? focusedAccent : previewProject.accent);
      });
      row.addEventListener("focusin", (event) => {
        if (!event.target.matches(":focus-visible")) return;
        focusedAccent = p.accent;
        tint(focusedAccent);
      });
      row.addEventListener("focusout", () => {
        focusedAccent = undefined;
        tint(hoveredAccent);
      });
      const arrow = row.querySelector("button");
      arrow.onclick = () => {
        hidePreview();
        modal(`${image(p)}<h3>${p.title}</h3>${previewDetails(p, page === "developer" ? p.method : p.summary)}${previewActions(p)}`, arrow);
      };
      const link = row.querySelector("a");
      link.onpointerleave = () => {
        if (waitingPreview?.link === link) {
          clearTimeout(switchTimer);
          switchTimer = undefined;
          waitingPreview = undefined;
        }
        if (previewLink === link) scheduleClose();
      };
      link.onpointermove = (event) => {
        if (event.pointerType !== "mouse" || innerWidth < 960 ||
            window.visualViewport?.scale > 1 || preview.contains(document.activeElement)) return;
        if (previewLink === link) {
          cancelClose();
        } else if (preview.hidden) {
          openPreview(p, link);
        } else {
          waitingPreview = { project: p, link };
          if (switchTimer === undefined) switchTimer = setTimeout(finishHover, 75);
        }
      };
      link.addEventListener("keydown", (event) => {
        if (event.key !== "Tab" || event.shiftKey || previewLink !== link) return;
        event.preventDefault();
        preview.querySelector(".preview-copy").focus({ preventScroll: true });
      });
    });
    list.querySelector("#more").onclick = () => {
      expanded = !expanded;
      render();
      if (expanded) list.querySelector(".row:nth-child(6) a").focus();
      else {
        list.querySelector(".row a").focus({ preventScroll: true });
        section.scrollIntoView();
      }
    };
  }
  window.addEventListener("scroll", () => {
    if (!preview.matches(":hover") && !preview.contains(document.activeElement)) hidePreview();
    else alignPreview();
  }, {
    passive: true,
  });
  window.addEventListener("resize", () => {
    sizeBackground();
    hidePreview();
  });
  window.addEventListener("pagehide", () => {
    backgroundSize.disconnect();
    hidePreview();
  });
  window.addEventListener("pageshow", event => {
    if (event.persisted) backgroundSize.observe(root);
  });
  render();
}

// All eleven case studies use the same template in project.html.
export function caseStudy() {
  const params = new URLSearchParams(location.search);
  const from = params.get("from");
  const back = document.querySelector("#back");
  const chooser = document.querySelector("#switch");
  const content = document.querySelector("#case-content");
  const caseDetails = document.querySelector("#case-details");
  const title = document.querySelector("#title");
  const overview = document.querySelector("#overview");
  const cover = document.querySelector("#cover");
  const detail = document.querySelector("dialog");
  let current;
  let request = 0;
  back.href = from === "developer" ? "developer.html#projects"
    : from === "lab" ? "playground.html" : "index.html#projects";
  // Return to the original list or filter, even after several project switches.
  const referrer = document.referrer && new URL(document.referrer);
  const sourcePath = new URL(back.href).pathname;
  const referrerPath = referrer && referrer.pathname.replace(/\/$/, "/index.html");
  if (referrer && referrer.origin === location.origin && referrerPath === sourcePath) {
    back.onclick = event => {
      const steps = 1 + (history.state?.switches || 0);
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || history.length <= steps) return;
      event.preventDefault();
      history.go(-steps);
    };
  }

  function setMetadata(name, description) {
    document.title = name + " · Arin Thamke";
    document.querySelector('meta[name="description"]').content = description;
    document.querySelector('meta[property="og:title"]').content = document.title;
    document.querySelector('meta[property="og:description"]').content = description;
  }

  function render(p) {
    current = p;
    caseDetails.hidden = !p;
    document.querySelector("#category").hidden = !p;
    chooser.hidden = false;
    chooser.firstChild.textContent = p ? " Switch project " : " Choose a project ";
    if (!p) {
      const description = "This link doesn’t point to an available case study. Choose another project or return to the portfolio.";
      title.textContent = "Project unavailable";
      overview.textContent = description;
      content.style.removeProperty("--case-accent");
      cover.removeAttribute("src");
      setMetadata(title.textContent, description);
      return;
    }

    setMetadata(p.title, p.summary);
    content.style.setProperty("--case-accent", p.accent);
    document.querySelector("#category").textContent = p.category;
    title.textContent = p.title;
    overview.textContent = p.summary;
    cover.src = "assets/" + p.image;
    document.querySelector("#problem").textContent = p.problem;
    document.querySelector("#tools").textContent = tools(p);
    document.querySelector(".flow").innerHTML = p.flow
      .map(step => `<div>${step}</div>`).join("");
    const fields = [
      ["Implementation", p.method],
      ["Results", p.result],
      ["My contribution", p.role],
      ["Limitations", p.limits],
    ];
    document.querySelector("#facts").innerHTML = fields
      .filter(([, value]) => value)
      .map(([label, value]) => `<article><h2>${label}</h2><p>${value}</p></article>`).join("");
    document.querySelector("#links").innerHTML =
      external(p.repo, "GitHub", "Open repository") +
      external(p.paper, "Paper", "Open conference proceedings") +
      external(p.live, "Deployment", "Visit live website");
  }

  function readLocation() {
    request++;
    const id = new URLSearchParams(location.search).get("id");
    render(projects.find(item => item.id === id));
  }
  readLocation();
  window.addEventListener("popstate", () => {
    if (detail.open) detail.close();
    readLocation();
  });

  async function switchTo(project, href) {
    const token = ++request;
    const next = new Image();
    next.src = "assets/" + project.image;
    // Keep the existing page intact until the local cover is ready.
    if (next.decode) await next.decode().catch(() => {});
    if (token !== request) return;
    history.pushState({ switches: (history.state?.switches || 0) + 1 }, "", href);
    render(project);
    window.scrollTo({ top: 0, behavior: "instant" });
    title.focus({ preventScroll: true });
    if (!reduced.matches && content.animate) {
      for (const element of [title, cover, document.querySelector("#facts")]) {
        element.animate([{ opacity: 0.4, translate: "0 6px" }, { opacity: 1, translate: "0 0" }],
          { duration: 300, easing: "ease-out" });
      }
    }
  }

  chooser.onclick = () => {
    request++;
    const links = projects.map(item =>
      `<a ${item === current ? 'class="chosen" aria-current="page"' : ""}
        href="project.html?id=${item.id}&from=${encodeURIComponent(from || "home")}">${item.title} ↗</a>`);
    modal('<h3>Switch project</h3><div class="menu">' + links.join("") + "</div>", chooser);
    chooser.setAttribute("aria-expanded", "true");
    detail.addEventListener("close", () => chooser.setAttribute("aria-expanded", "false"), { once: true });
    detail.querySelectorAll("a").forEach((link, index) => {
      link.onclick = event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (projects[index] !== current) switchTo(projects[index], link.href);
      };
    });
  };
}
