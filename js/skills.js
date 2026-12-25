import { projects } from "./content.js";
import { url, image } from "./projects.js";

// Tool names come from each project's comma-separated tools field.
export function skills() {
  const names = [...new Set(projects.flatMap((p) => p.tools.split(",")))];
  const chips = document.querySelector(".skill");
  const results = document.querySelector("#matches");
  const search = document.querySelector("input[type=search]");
  function select(name) {
    const matches = projects.filter((p) => p.tools.split(",").includes(name));
    for (const button of chips.children)
      button.setAttribute("aria-pressed", button.textContent === name);
    results.innerHTML =
      `<h4>${name} · ${matches.length} project${matches.length === 1 ? "" : "s"}</h4>` +
      matches
        .map(
          (p) =>
            `<a href="${url(p)}">${image(p)}<div><h4>${p.title} ↗</h4><p>${p.summary}</p></div></a>`,
        )
        .join("");
  }
  for (const name of names) {
    const button = document.createElement("button");
    button.textContent = name;
    button.draggable = true;
    button.ondragstart = (e) => e.dataTransfer.setData("text/plain", name);
    button.onclick = () => {
      select(name);
      if (innerWidth < 760) results.scrollIntoView({ block: "start" });
    };
    chips.append(button);
  }
  results.ondragover = (e) => e.preventDefault();
  results.ondrop = (e) => {
    e.preventDefault();
    const name = e.dataTransfer.getData("text/plain");
    if (names.includes(name)) select(name);
  };
  search.oninput = () => {
    const query = search.value.trim().toLowerCase();
    for (const button of chips.children)
      button.hidden = !button.textContent.toLowerCase().includes(query);
    document.querySelector("#none").hidden = !!chips.querySelector(
      "button:not([hidden])",
    );
  };
  select("Python");
}
