import { projects, jobs, jobDescription } from "./content.js";
import { url } from "./projects.js";
import { rearrange } from "./motion.js";

// The vocabulary is public. A match needs a project or a job record as evidence.
const synonyms = {
  "scikit-learn": ["sklearn", "scikit learn"],
  "Node.js": ["nodejs", "node js"],
  React: ["react.js", "reactjs"],
  ETL: ["data pipeline", "data pipelines", "extract transform load"],
  "REST APIs": ["rest api", "restful api", "restful apis"],
  "Machine learning": ["ml"],
  "Computer vision": ["image classification"],
  CNN: ["convolutional neural network"],
  SVM: ["support vector machine"],
  "Data engineering": ["data engineer"],
  "Feature engineering": ["engineered features"],
  "Random Forest": ["random forests"],
  "Graph learning": ["graph ml"],
  "Artificial intelligence": ["ai"],
  Kubernetes: ["k8s"],
  AWS: ["amazon web services"],
};
const additional = [
  "Pandas", "PHP", "Firebase", "PyTorch", "Random Forest", "LightGBM", "XGBoost",
  "SVM", "Machine learning", "Data engineering", "Computer vision", "Graph learning",
  "Feature engineering", "Artificial intelligence", "Transfer learning", "Data augmentation",
  "AWS", "Azure", "GCP", "Docker", "Kubernetes", "Spark", "Airflow", "Kafka",
  "Power BI", "Tableau", "PostgreSQL", "MySQL", "Java", "JavaScript", "TypeScript",
  "C++", "C#", "Git", "CI/CD", "Excel", "Golang", "Rust", "Scala", "Snowflake",
];

// Compare complete terms so Java doesn't match JavaScript and SQL doesn't match MySQL.
function contains(text, name) {
  return [name, ...(synonyms[name] || [])].some(term => {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp("(^|[^a-z0-9])" + escaped + "(?![a-z0-9])", "i").test(text);
  });
}

export function jobMatch(names) {
  const vocabulary = [...new Set([...names, ...additional])];
  const input = document.querySelector("#description");
  const summary = document.querySelector("#job-summary");
  const list = document.querySelector("#job-projects");
  const historyHeading = document.querySelector("#job-history-heading");
  const history = document.querySelector("#job-history");
  const labels = terms => terms.map(term => `<mark>${term}</mark>`).join(" ");
  const evidence = projects.map(project => {
    const text = [project.tools, project.category, project.method].join(" ");
    return { project, tags: vocabulary.filter(term => contains(text, term)) };
  });

  function clearResults() {
    summary.textContent = "";
    list.replaceChildren();
    history.replaceChildren();
    historyHeading.hidden = true;
  }

  function compare() {
    // Only predefined names and trusted portfolio text are rendered, never the input.
    const terms = vocabulary.filter(name => contains(input.value, name));
    const matches = evidence.map(({ project, tags }) => ({
      project, hits: terms.filter(term => tags.includes(term)),
    })).filter(item => item.hits.length).sort((a, b) => b.hits.length - a.hits.length);
    const demonstrated = new Set(matches.flatMap(item => item.hits));
    const explored = new Set();
    history.innerHTML = jobs.map(([, company, role, description, tried = []]) => {
      const hits = terms.filter(term => contains(description + " " + role, term));
      const trials = terms.filter(term => tried.includes(term));
      hits.forEach(term => demonstrated.add(term));
      trials.forEach(term => explored.add(term));
      if (!hits.length && !trials.length) return "";
      return `<article><strong>${company}</strong><div><h4>${role}</h4>
        <p>${jobDescription(description, tried)}</p>${labels(hits)}
        ${trials.length ? " Explored " + labels(trials) : ""}</div></article>`;
    }).join("");
    historyHeading.hidden = !history.firstElementChild;

    const gaps = terms.filter(name => !demonstrated.has(name) && !explored.has(name));
    const lines = [];
    if (!input.value.trim()) lines.push("Paste a description to check for evidence.");
    else if (!terms.length) lines.push("No recognised keywords. Try a specific tool such as Python or React.");
    if (demonstrated.size) lines.push("Documented skills · " + labels([...demonstrated]));
    if (explored.size) lines.push("Explored during an internship · " + labels([...explored]));
    if (gaps.length) lines.push("No evidence in these records · " + gaps.join(", "));
    if (terms.length && !matches.length) lines.push("No matching case studies.");
    summary.innerHTML = lines.join("<br>");
    rearrange(list, () => {
      list.innerHTML = matches.map(({ project, hits }) =>
        `<a data-id="${project.id}" href="${url(project)}"><h4>${project.title} ↗</h4>
          <p>${project.method}</p>Matched · ${labels(hits)}</a>`).join("");
    });
  }
  document.querySelector("#compare").onclick = compare;
  document.querySelector("#reset-match").onclick = () => {
    input.value = "";
    clearResults();
    input.focus();
  };
  input.oninput = () => {
    if (!input.value.trim()) clearResults();
  };
}
