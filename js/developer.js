import { projects } from "./content.js";
import { evaluations, percent, railResult, railLimitation } from "./evidence.js";
import { url } from "./projects.js";
import { reduced, reveal, rearrange } from "./motion.js";

// Irish Rail, oracle-integration branch. See README for the source files.
const stages = [
  ["Collect", "Irish Rail API", "Python requests train movements from Irish Rail. Each service has a sequence of stops."],
  ["Validate", "Python ETL", "Check the route and stop order, flag duplicates and convert times to UTC before loading."],
  ["Store", "Oracle", "Reuse existing service IDs. Merge movements by service and stop order so another load does not duplicate a stop."],
  ["Link", "Open-Meteo", "Match hourly observations by station and scheduled time. Separate left joins keep a movement even if arrival or departure weather is missing."],
  ["Explore", "Streamlit", railResult + " " + railLimitation],
];

const tables = [
  ["TRAIN_SERVICES", ["PK ServiceID", "TrainCode", "TrainDate"], "One service can have many movements. Both tables use ServiceID."],
  ["TRAIN_MOVEMENTS", ["FK ServiceID", "LocationOrder", "FK ArrivalWeatherID", "FK DepartureWeatherID"], "ServiceID points to TRAIN_SERVICES. Both weather references point to WEATHER.WeatherID, so conditions can differ between arrival and departure."],
  ["WEATHER", ["PK WeatherID", "FK WeatherLocationID", "WeatherTimestamp"], "The arrival and departure joins each use WeatherID. WeatherLocationID identifies where the observation was taken."],
  ["WEATHER_LOCATIONS", ["PK WeatherLocationID", "StationCode"], "The station lookup provides the location used to associate hourly weather records with a stop."],
];

function diagram(id, items, noteId) {
  const chain = document.getElementById(id);
  const note = document.getElementById(noteId);
  const schema = id === "schema";
  // Tables are laid out in join order, with two distinct weather references.
  const arrows = schema ? ["←", "⇉", "→"] : ["→", "→", "→", "→"];
  items.forEach(([name, detail], i) => {
    if (i) {
      const arrow = document.createElement("span");
      arrow.className = "connector";
      arrow.ariaHidden = "true";
      arrow.textContent = arrows[i - 1];
      arrow.style.setProperty("--step", i - 1);
      chain.append(arrow);
    }
    const button = document.createElement("button");
    button.style.setProperty("--step", i);
    button.innerHTML = schema
      ? `<code>${name}</code>` + detail.map(column =>
          `<span>${column.replace(/^(PK|FK)/, "<b>$1</b>")}</span>`).join("")
      : `<small>0${i + 1}</small><strong>${name}</strong><span>${detail}</span>`;
    chain.append(button);
  });
  const nodes = [...chain.querySelectorAll("button")];
  const lines = [...chain.querySelectorAll(".connector")];
  function select(index) {
    nodes.forEach((node, i) => {
      node.setAttribute("aria-pressed", i === index);
      node.classList.toggle("related", Math.abs(i - index) === 1);
      if (i === index) node.setAttribute("aria-describedby", noteId);
      else node.removeAttribute("aria-describedby");
    });
    lines.forEach((line, i) => line.classList.toggle("linked", i === index || i === index - 1));
    note.innerHTML = `<strong>${items[index][0]}</strong> · ${items[index][2]}`;
  }
  nodes.forEach((node, i) => {
    node.onpointerenter = event => {
      if (event.pointerType === "mouse" && !chain.querySelector(":focus-visible")) select(i);
    };
    node.addEventListener("focus", () => select(i));
    node.addEventListener("click", () => select(i));
  });
  select(schema ? 1 : 0);
  return chain;
}

// Only the two results for the same graph task share a bar chart.
const { graph, maintenance, waste } = evaluations;
const metrics = {
  "ROC AUC": {
    compare: true,
    note: "Disease graph · Mean ROC AUC. The baseline and graph features address the same classification task.",
    rows: [
      ["graph", "graph", "Graph features", graph.rocAuc, graph.rocAuc.toFixed(3),
        `Graph features evaluated in scikit-learn. The reported standard deviation was ${graph.standardDeviation.toFixed(3)}.`],
      ["graph-base", "graph", "Baseline", graph.baseline, graph.baseline.toFixed(3),
        "Reference for the disease graph study. The baseline algorithm is unspecified."],
    ],
  },
  Accuracy: {
    note: "Reported results for two separate tasks on different datasets. Read each score in the context of its own study.",
    rows: [
      ["maintenance", "maintenance", "Fault detection · Voting ensemble", maintenance.faultAccuracy,
        percent(maintenance.faultAccuracy, 1), "The ensemble detects equipment faults. No baseline is documented for this task."],
      ["waste", "waste", "Waste classification · CNN", waste.accuracy, percent(waste.accuracy),
        "The CNN classifies waste images. No baseline is documented for this task."],
    ],
  },
  F1: {
    note: "Fault detection · F1 combines precision and recall. The averaging method and baseline were not reported here.",
    rows: [
      ["maintenance", "maintenance", "Fault detection · Voting ensemble", maintenance.faultF1,
        percent(maintenance.faultF1, 1), "The ensemble detects equipment faults. Remaining life is a separate regression task."],
    ],
  },
};

function comparison() {
  const chart = document.querySelector("#chart");
  const controls = document.querySelector("#metrics");
  const detail = document.querySelector("#model-detail");
  let selected;
  function show(name) {
    const { rows, note, compare } = metrics[name];
    chart.setAttribute("aria-label", compare ? "ROC AUC comparison on a zero to one scale" : "Reported " + name + " results");
    for (const button of controls.children) button.setAttribute("aria-pressed", button.textContent === name);
    document.querySelector("#metric-note").textContent = note;
    const previous = selected;
    function inspect(index) {
      const [id, projectId, label, , score, explanation] = rows[index];
      selected = id;
      const project = projects.find(p => p.id === projectId);
      Array.from(chart.children).forEach((row, i) => row.setAttribute("aria-pressed", i === index));
      detail.innerHTML = `<p><strong>${label} · ${score}</strong> — ${explanation}
        ${project.limits || ""}</p>
        <a class="pill accent" href="${url(project)}">${project.title} ↗</a>`;
    }
    rearrange(chart, () => {
      const buttons = rows.map(([id, , label, value, score, info], i) => {
        const button = chart.querySelector('[data-id="' + id + '"]') || document.createElement("button");
        button.dataset.id = id;
        if (!button.children.length) {
          button.innerHTML = `<span>${label}</span><strong></strong><span class="scale"><i></i></span>
            <span class="hint" role="tooltip" id="tip-${id}"></span>`;
          button.setAttribute("aria-describedby", "tip-" + id);
        }
        button.setAttribute("aria-label", label + " · " + name + " " + score);
        button.querySelector("strong").textContent = score;
        button.querySelector(".hint").textContent = info;
        button.querySelector(".scale").hidden = !compare;
        button.style.setProperty("--value", value);
        button.onclick = () => inspect(i);
        return button;
      });
      // Keep shared rows mounted so the same model can animate between metrics.
      for (const old of [...chart.children]) {
        if (!buttons.includes(old)) old.remove();
      }
      buttons.forEach((button, index) => {
        if (chart.children[index] !== button) chart.insertBefore(button, chart.children[index] || null);
      });
    });
    inspect(Math.max(0, rows.findIndex(row => row[0] === previous)));
  }
  for (const name of Object.keys(metrics)) {
    const button = document.createElement("button");
    button.textContent = name;
    button.onclick = () => show(name);
    controls.append(button);
  }
  show("ROC AUC");
  reveal(chart);
}

export function developer() {
  const pipeline = diagram("pipeline", stages, "stage-note");
  diagram("schema", tables, "table-note");
  reveal(pipeline);
  const replay = document.querySelector("#replay");
  replay.hidden = reduced.matches;
  reduced.addEventListener("change", () => {
    replay.hidden = reduced.matches;
    pipeline.classList.remove("entered");
  });
  replay.onclick = () => {
    pipeline.classList.remove("entered");
    void pipeline.offsetWidth; // Restart only on explicit replay.
    pipeline.classList.add("entered");
  };
  comparison();
}
