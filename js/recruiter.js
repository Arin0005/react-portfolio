import { cv, education, jobs, events, projects } from "./content.js";
import { contact, modal, external } from "./ui.js";
import { url, image, tools } from "./projects.js";
import icons from "./icons.js";

function historyRows(items) {
  return items
    .map(
      ([date, title, role, description]) => `
  <article>
    <strong>${date}</strong>
    <div><h3>${title}</h3><h4>${role}</h4><p>${description}</p></div>
  </article>`,
    )
    .join("");
}
export function recruiter() {
  document.querySelector("#jobs").innerHTML = historyRows(jobs);
  document.querySelector("#degrees").innerHTML = historyRows(education);
  document.querySelector("[data-cv]").onclick = () =>
    modal(
      "<h3>Arin Thamke</h3><p>AI engineer · Dublin, Ireland</p>" +
        external(cv, "Download CV") +
        historyRows([...jobs, ...education]) +
        contact,
    );
  const buttons = document.querySelectorAll("[data-proof]");
  const examples = ["health", "weather", "seva"];
  function choose(index) {
    const p = projects.find((item) => item.id === examples[index]);
    buttons.forEach((button, i) =>
      button.setAttribute("aria-pressed", i === index),
    );
    document.querySelector("#example").innerHTML = `
     <a href="${url(p)}">${image(p)}
       <div><h4>${p.title} ↗</h4><p>${p.summary}</p><strong>${tools(p)}</strong></div>
     </a>`;
  }
  buttons.forEach((button, i) => (button.onclick = () => choose(i)));
  choose(0);
  timeline();
}
function timeline() {
  const track = document.querySelector(".track");
  events.forEach((event, index) => {
    const photo = event.photo
      ? `<img src="${event.photo}" alt="${event.title}">`
      : `<div class="placeholder">${icons["image-plus"]}Event photo 0${index + 1}<small>TO ADD</small></div>`;
    const card = document.createElement("button");
    card.innerHTML = `${photo}<i></i>
     <div class="event"><small>${event.date} ↗</small><h3>${event.title}</h3>
     <p>${event.place}</p><em>${event.rank}</em></div>`;
    card.onclick = () =>
      modal(`${photo}<strong>${event.date} · ${event.rank}</strong>
     <h3>${event.title}</h3><p>${event.place}</p><p>${event.detail}</p>
     ${external(event.link, "Paper")}${external(event.certificate, "Certificate")}`);
    track.append(card);
  });
  document.querySelectorAll("[data-move]").forEach((button) => {
    button.onclick = () =>
      track.scrollBy({
        left: Number(button.dataset.move) * track.firstElementChild.offsetWidth,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
  });
}
