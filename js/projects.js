import { projects } from "./content.js";
import { modal, external } from "./ui.js";
import icons from "./icons.js";

const page = document.body.dataset.page;
export const image = (p) => `<img alt="" src="assets/${p.image}">`;
export const tools = (p) => p.tools.split(",").join(" · ");
export const url = (p) => `project.html?id=${p.id}&from=${page}`;

export function projectRows() {
  const list = document.querySelector("#rows");
  const preview = document.querySelector("#float");
  let expanded = false;
  function render() {
    const visible = expanded ? projects : projects.slice(0, 5);
    list.innerHTML =
      visible
        .map(
          (p) => `
   <div class="row">
     <a href="${url(p)}"><span>${p.title}</span><small>${page === "developer" ? tools(p) : p.category}</small></a>
     <button aria-label="Preview ${p.title}">${icons["arrow-up-right"]}</button>
   </div>`,
        )
        .join("") +
      `<button class="pill accent" id="more" aria-expanded="${expanded}">${expanded ? "Show featured −" : "More projects +"}</button>`;
    list.querySelectorAll(".row").forEach((row, index) => {
      const p = visible[index];
      row.querySelector("button").onclick = () =>
        modal(`
       ${image(p)}<h3>${p.title}</h3><p>${p.summary}</p><p>${tools(p)}</p>
       <a class="pill accent" href="${url(p)}">Read case study ↗</a>`);
      const link = row.querySelector("a");
      link.onpointerleave = () => (preview.hidden = true);
      link.onpointermove = (event) => {
        if (event.pointerType !== "mouse" || innerWidth < 960) return;
        if (preview.hidden) {
          preview.innerHTML =
            image(p) +
            `<h4>${p.title}</h4><p>${page === "developer" ? p.method : p.summary}</p>`;
          preview.style.width = p.live ? "70vw" : "50vw";
          preview.hidden = false;
        }
        const top = event.clientY - preview.offsetHeight / 2;
        preview.style.top =
          Math.max(8, Math.min(innerHeight - preview.offsetHeight - 8, top)) +
          "px";
      };
    });
    list.querySelector("#more").onclick = () => {
      expanded = !expanded;
      render();
      if (expanded) list.querySelector(".row:nth-child(6) a").focus();
      else document.querySelector("#projects").scrollIntoView();
    };
  }
  window.addEventListener("scroll", () => (preview.hidden = true), {
    passive: true,
  });
  render();
}

// All eleven case studies use the same template in project.html.
export function caseStudy() {
  const params = new URLSearchParams(location.search);
  const p =
    projects.find((item) => item.id === params.get("id")) || projects[0];
  const from = params.get("from");
  const back = document.querySelector("#back");
  back.href =
    from === "developer"
      ? "developer.html#projects"
      : from === "lab"
        ? "playground.html"
        : "index.html#projects";
  if (
    document.referrer &&
    new URL(document.referrer).origin === location.origin &&
    history.length > 1
  ) {
    back.onclick = (event) => {
      event.preventDefault();
      history.back();
    };
  }
  document.title = p.title + " · Arin Thamke";
  document.querySelector("#category").textContent = p.category;
  document.querySelector("#title").textContent = p.title;
  document.querySelector("#cover").src = "assets/" + p.image;
  document.querySelector("#problem").textContent = p.problem;
  document.querySelector("#tools").textContent = tools(p);
  document.querySelector(".flow").innerHTML = p.flow
    .map((step) => `<div>${step}</div>`)
    .join("");
  const fields = [
    ["Implementation", p.method],
    ["Tools", tools(p)],
    ["Results", p.result],
    ["My contribution", p.role],
    ["Limitations", p.limits],
  ];
  for (const [label, value] of fields) {
    if (value)
      document
        .querySelector("#facts")
        .insertAdjacentHTML(
          "beforeend",
          `<article><h4>${label}</h4><p>${value}</p></article>`,
        );
  }
  document.querySelector("#links").innerHTML =
    external(p.repo, "GitHub") +
    external(p.paper, "Read paper") +
    external(p.live, "Visit website");
  document.querySelector("#switch").onclick = () => {
    const links = projects.map(
      (item) =>
        `<a class="${item === p ? "chosen" : ""}" href="project.html?id=${item.id}&from=${encodeURIComponent(from || "home")}">${item.title} ↗</a>`,
    );
    modal(
      '<h3>Switch project</h3><div class="menu">' + links.join("") + "</div>",
    );
    document.querySelectorAll("dialog a").forEach(
      (link) =>
        (link.onclick = (event) => {
          event.preventDefault();
          location.replace(link.href);
        }),
    );
  };
}
