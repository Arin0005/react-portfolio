// Start here. Load only the features used by the current page.
import { navigation } from "./navigation.js";
import { working } from "./working.js";
import { showIcons } from "./ui.js";

const page = document.body.dataset.page;
const root = document.documentElement;
if (page !== "project") document.querySelector("#closing").innerHTML = working;
navigation(page);
showIcons();

if (page === "home") {
  // Start the intro independently of the below-the-fold Recruiter features.
  const hero = import("./hero-motion.js");
  if (root.classList.contains("intro-pending")) {
    import("./intro.js").then(({ playIntro }) => {
      const theme = getComputedStyle(root);
      const logo = getComputedStyle(document.querySelector(".logo"));
      const cleanup = playIntro({
        bg: theme.getPropertyValue("--bg").trim(),
        a: theme.getPropertyValue("--fg").trim(),
        t: theme.getPropertyValue("--accent").trim(),
        font: logo.fontFamily,
        weight: logo.fontWeight,
        deadline: Number(root.dataset.introDeadline),
      });
      window.addEventListener("pagehide", cleanup, { once: true });
    }).catch(() => {
      // The portfolio is still usable if the optional intro cannot load.
    }).finally(() => root.classList.remove("intro-pending"))
      .then(() => hero)
      .then(({ heroMotion }) => heroMotion());
  } else {
    hero.then(({ heroMotion }) => heroMotion());
  }
}

if (page === "project") {
  const { caseStudy } = await import("./projects.js");
  caseStudy();
}

if (page === "home" || page === "developer") {
  const [projectFeatures, skillFeatures, view] = await Promise.all([
    import("./projects.js"),
    import("./skills.js"),
    page === "home" ? import("./recruiter.js") : import("./developer.js"),
  ]);
  projectFeatures.projectRows();
  const toolNames = skillFeatures.skills();
  if (page === "home") view.recruiter(toolNames);
  else view.developer();
}
