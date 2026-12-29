import { projects } from "./content.js";
import { url, image } from "./projects.js";
import { rearrange } from "./motion.js";

const groups = {
  "Programming": ["Python"],
  "Data engineering": ["Oracle", "SQL", "Neo4j", "MongoDB", "ETL", "BeautifulSoup"],
  "Web applications": ["React", "Node.js", "Django", "Flask", "REST APIs", "Streamlit"],
  "Evaluation and sampling": ["Train/test split", "Undersampling", "PSNR", "SSIM"],
};

export function skills() {
  const names = [...new Set(projects.flatMap(p => p.tools.split(",")))];
  const chips = document.querySelector(".skill");
  const results = document.querySelector("#matches");
  const search = document.querySelector("input[type=search]");
  const developer = !!document.querySelector("#toolbox");
  const buttons = [];
  const selected = new Set(["Python"]);
  const clear = document.createElement("button");
  clear.className = "pill";
  clear.textContent = "Clear filters";
  const controls = document.createElement("div");
  controls.className = "filter-actions";
  const count = document.createElement("span");
  controls.append(count, clear);
  chips.before(controls);
  const heading = document.createElement("h4");
  heading.setAttribute("aria-live", "polite");
  results.removeAttribute("aria-live");
  const list = document.createElement("div");
  results.append(heading, list);

  function render() {
    for (const button of buttons) {
      button.setAttribute("aria-pressed", selected.has(button.dataset.tool));
    }
    count.textContent = selected.size + " selected";
    clear.disabled = !selected.size && !search.value;
    const matches = projects.map(project => ({
      project,
      hits: project.tools.split(",").filter(tool => selected.has(tool)),
    })).filter(item => !selected.size || item.hits.length)
      .sort((a, b) => b.hits.length - a.hits.length);
    heading.textContent = (selected.size ? [...selected].join(" + ") : "All tools") +
      " · " + matches.length + (matches.length === 1 ? " project" : " projects");
    rearrange(list, () => {
      list.innerHTML = matches.map(({ project, hits }) => {
        const labels = project.tools.split(",").map(tool =>
          hits.includes(tool) ? `<mark>${tool}</mark>` : tool);
        return `<a data-id="${project.id}" href="${url(project)}">${image(project)}
          <div><h4>${project.title} ↗</h4>
          <p>${developer ? project.method : project.summary}</p>
          <small>${labels.join(" · ")}</small></div></a>`;
      }).join("");
    });
  }
  function toggle(name) {
    if (selected.has(name)) selected.delete(name);
    else selected.add(name);
    render();
  }
  function addTool(parent, name) {
    const button = document.createElement("button");
    button.dataset.tool = name;
    button.textContent = name;
    button.draggable = true;
    button.ondragstart = event => event.dataTransfer.setData("text/plain", name);
    button.onclick = () => toggle(name);
    buttons.push(button);
    parent.append(button);
  }
  if (developer) {
    const grouped = Object.values(groups).flat();
    const other = names.filter(name => !grouped.includes(name));
    for (const [label, tools] of Object.entries({ ...groups, "AI and machine learning": other })) {
      const group = document.createElement("div");
      group.className = "chips tool-group";
      group.innerHTML = `<strong>${label}</strong>`;
      tools.filter(name => names.includes(name)).forEach(name => addTool(group, name));
      chips.append(group);
    }
  } else {
    names.forEach(name => addTool(chips, name));
  }
  function filter() {
    const query = search.value.trim().toLowerCase();
    for (const button of buttons) {
      const name = button.dataset.tool;
      const start = name.toLowerCase().indexOf(query);
      button.hidden = start < 0;
      button.textContent = name;
      if (query && start >= 0) {
        const end = start + query.length;
        button.innerHTML = name.slice(0, start) + "<u>" + name.slice(start, end) + "</u>" + name.slice(end);
      }
    }
    for (const group of chips.querySelectorAll(".tool-group")) {
      group.hidden = !group.querySelector("button:not([hidden])");
    }
    document.querySelector("#none").hidden = buttons.some(button => !button.hidden);
    clear.disabled = !selected.size && !search.value;
  }
  clear.onclick = () => {
    selected.clear();
    search.value = "";
    filter();
    render();
    search.focus();
  };
  results.ondragover = event => event.preventDefault();
  results.ondrop = event => {
    event.preventDefault();
    const name = event.dataTransfer.getData("text/plain");
    if (names.includes(name)) {
      selected.add(name);
      render();
    }
  };
  search.oninput = filter;
  render();
  return names;
}
