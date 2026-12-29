import { cv, education, jobs, projects, jobDescription } from "./content.js";
import { contact, modal, external } from "./ui.js";
import { url, image, tools } from "./projects.js";
import { timeline } from "./timeline.js";
import { reveal } from "./motion.js";
import { jobMatch } from "./job-match.js";

function historyRows(items) {
  return items
    .map(
      ([date, title, role, description, explored]) => `
  <article>
    <strong>${date}</strong>
    <div><h3>${title}</h3><h4>${role}</h4><p>${jobDescription(description, explored)}</p></div>
  </article>`,
    )
    .join("");
}
export function recruiter(toolNames) {
  jobMatch(toolNames);
  document.querySelector("#jobs").innerHTML = historyRows(jobs);
  document.querySelector("#degrees").innerHTML = historyRows(education);
  document.querySelectorAll("#jobs article, #degrees article").forEach(reveal);
  const cvButton = document.querySelector("[data-cv]");
  cvButton.firstChild.textContent = cv ? " View CV " : " View profile ";
  cvButton.onclick = () =>
    modal(
      "<h3>Arin Thamke</h3><p>AI engineer · Dublin, Ireland</p>" +
        external(cv, "Download CV") +
        historyRows([...jobs, ...education]) +
        contact,
      cvButton,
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
