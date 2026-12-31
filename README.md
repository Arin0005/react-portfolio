# Arin Thamke · Copper portfolio

## Start locally in VS Code on Windows

1. Extract the whole ZIP. Open the Copper-VSCode folder using File > Open Folder. You should see index.html at the top level.
2. Select Terminal > New Terminal and run this command with Python 3 installed.

    py -m http.server 5500 --bind 127.0.0.1

3. Open http://127.0.0.1:5500/ and refresh after saving edits. Stop the server with Ctrl+C. If 5500 is busy, use 5501 in both places.
4. Alternatively use the VS Code Live Server extension and right-click index.html > Open with Live Server. Double-clicking the HTML file directly can block JavaScript modules.

No npm install, build, account, API key or database is required. The four HTML pages live in the root. The previous dist folder is gone. Keep this folder separate from the previous ZIP.

## Editing map

| What you want to change | Where to edit |
| --- | --- |
| Recruiter headline, profile, section order | index.html |
| Technical diagrams, tables, comparisons | developer.html, js/developer.js, css/developer.css |
| Under-development AI Playground | playground.html |
| Shared project detail layout | project.html |
| Project facts, skills per project, CV path, jobs, education and events | js/content.js |
| Current work, footer and social links | js/working.js |
| Theme colours, fonts and navigation styling | css/theme.css |
| Avatar and hero layout | css/home.css |
| Rows, preview, case study, skill results | js/projects.js, js/skills.js, css/projects.css |
| Recruiter Job Match vocabulary and results | js/job-match.js, index.html |
| Shared entrances and list movement | js/motion.js |
| Timeline, experience, diagrams and other sections | css/sections.css |
| Modals and intro | css/dialogs.css |
| Phone and tablet overrides, reduced motion | css/responsive.css |

## How to describe the code

The browser opens a normal HTML page. js/main.js reads the body’s data-page attribute and starts the features that page needs. js/navigation.js handles the menu, active section and saved light mode. js/recruiter.js supplies the CV, career history, featured examples and timeline. js/skills.js builds a list of tools from the project data and shows matching work. js/projects.js draws the project rows and reads the URL query parameter id to fill the same case-study layout for each project. For example, project.html?id=weather opens the Irish Rail study. js/ui.js handles shared dialogs and icons. js/icons.js is an SVG catalogue. Local fonts, images and licences are in assets.

## Personalise

Put photos and documents under assets. In js/content.js use paths like photo: "assets/quiz.webp", certificate: "assets/quiz.pdf" and cv = "assets/Arin-CV.pdf". Set endDate once confirmed. Project images use just the file name because the renderer adds assets/ automatically. Keep text trusted and HTML-safe. The first five projects appear before More projects. Use the existing project IDs when updating entries.

Add milestones to the `events` list in `js/content.js` in newest-first order. The timeline measures the rendered cards automatically. Keep the static timeline in `index.html` in sync for visitors whose JavaScript does not load.

## Working with Codex

Install Codex by OpenAI in VS Code and sign in with ChatGPT. Start a local conversation in this folder. Ask it to read AGENTS.md and this README before editing. A good first request is “Explain how index.html and js/recruiter.js work together. List any issues you find. Wait for my approval before editing.”

## Changes and limits

This local edition is based on the reconstructed Copper source. The deleted remote commit was unavailable for comparison. The former compressed app.js is split into feature modules. The four editable HTML pages share stylesheets and project data. Old #case/... URLs now use project.html?id=... . The AI Playground remains under development.

## Evidence and maintenance

The Developer page uses the [Irish Rail oracle-integration branch](https://github.com/Arin0005/CA02-Programming-for-Data-Analysis-DBS/tree/oracle-integration). The pipeline illustrates the route described in `scripts/irish_rail_dashboard.py`. Collection, validation and duplicate handling are documented in `collect_train_movements.py`, `transform_movements.py` and `load_trains.py`. The table diagram follows the joins in `link_weather.py`, `collect_required_weather.py` and `export_rail_weather_eda.py`. These queries show logical keys. They do not establish which constraints the database enforces.

Update rail counts and reported evaluation values in `js/evidence.js`. Both the case study and Developer view read those values. Only the disease graph study and its baseline share a bar chart. Scores for unrelated tasks are displayed as labelled values without bars. Remaining-life R² stays in the case study. The conference paper URL is shared by the publication event and case study independently of event order.

Skills use the comma-separated tools in each project. Selecting multiple tools includes projects matching any tool and sorts by number of matches. Add new tools to the appropriate group in `js/skills.js`. Job Match compares a fixed vocabulary with project tools, categories, methods and internship descriptions. It recognises synonyms, ignores unrecognised terms and cannot interpret negation or seniority. Keep exploratory skills separate from demonstrated work when editing jobs. The text is processed in the page without a server or persistent storage.

The project switcher keeps the original query format. It decodes the next cover before replacing the content, records the URL in browser history and reads the URL again on Back or Forward. Shared entrances use one IntersectionObserver. List changes measure the starting and ending row positions and animate only the difference. Reduced motion skips those transitions.

## Metadata and project URLs

Every entry page has a static title, description and social description. After JavaScript resolves a valid project ID, the shared case-study page updates the document and Open Graph title and description from that project’s verified summary. Crawlers or link-preview bots that only read the initial HTML will see generic case-study metadata. The host still returns the static template for every query string. Missing and unknown IDs get a recovery screen in the browser with a project chooser and a return link. True HTTP 404 responses and crawler-visible case-specific cards would require static per-project pages or host-side rendering. No public domain is assumed.

## TO ADD when verified

Use [CONTENT_CHECKLIST.md](CONTENT_CHECKLIST.md) for the itemised list.

- Current CV, internship end date, event photos and certificates, and actual project screenshots.
- Institution or employer photos, tool logos and any current learning list.
- Oracle DDL for constraints and any additional tables. Only include further model comparisons with their original task, features, scores and evaluation method.
- Additional public links, co-author details and contribution data where available. Do not infer percentages from the existing role descriptions.

## Quick regression check

Serve locally as above. Test both themes and enable reduced motion in the operating system or browser tools. Tab through Developer stages, compare the models and follow a case-study link. Switch projects and use Back and Forward. In Recruiter, filter by React and Python, clear, and try Job Match with "sklearn, Python, PyTorch and Kubernetes". Check the difference between documented, explored and missing evidence. Try a project preview and milestone with keyboard and touch. To replay the existing intro, run `sessionStorage.removeItem("at-intro")` in the browser console and open the home page without a hash.
