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
| Technical diagrams, tables, comparison | developer.html |
| Under-development AI Playground | playground.html |
| Shared project detail layout | project.html |
| Project facts, skills per project, CV path, jobs, education and events | js/content.js |
| Current work, footer and social links | js/working.js |
| Theme colours, fonts and navigation styling | css/theme.css |
| Avatar and hero layout | css/home.css |
| Rows, preview, skill results | css/projects.css |
| Timeline, experience, diagrams and other sections | css/sections.css |
| Modals and intro | css/dialogs.css |
| Phone and tablet overrides, reduced motion | css/responsive.css |

## How to describe the code

The browser opens a normal HTML page. js/main.js reads the body’s data-page attribute and starts the features that page needs. js/navigation.js handles the menu, active section and saved light mode. js/recruiter.js supplies the CV, career history, featured examples and timeline. js/skills.js builds a list of tools from the project data and shows matching work. js/projects.js draws the project rows and reads the URL query parameter id to fill the same case-study layout for each project. For example, project.html?id=weather opens the Irish Rail study. js/ui.js handles shared dialogs and icons. js/icons.js is an SVG catalogue. Local fonts, images and licences are in assets.

## Personalise

Put photos and documents under assets. In js/content.js use paths like photo: "assets/quiz.webp", certificate: "assets/quiz.pdf" and cv = "assets/Arin-CV.pdf". Set endDate once confirmed. Project images use just the file name because the renderer adds assets/ automatically. Keep text trusted and HTML-safe. The first five projects appear before More projects. Use the existing project IDs when updating entries.

## Working with Codex

Install Codex by OpenAI in VS Code and sign in with ChatGPT. Start a local conversation in this folder. Ask it to read AGENTS.md and this README before editing. A good first request is “Explain how index.html and js/recruiter.js work together. List any issues you find. Wait for my approval before editing.”

## Changes and limits

This local edition is based on the reconstructed Copper source. The deleted remote commit was unavailable for comparison. Split the old compressed app.js into small feature modules, made four editable HTML pages, separated CSS by area, addressed mobile portrait offsets and preserved the originating view in project links. Old #case/... URLs now use project.html?id=... . No new motion package was added. Existing basic transitions and the skippable AT intro remain.

Still needed: event photos, certificates, current CV, confirmed internship end date, actual screenshots and any additional verified project results and links. The AI Playground is a placeholder. Job-description matching, an AI assistant and the proposed advanced animations are not included.

Local checks used Chromium with local files supplied through Playwright request interception at widths of 1440, 390 and 320 CSS pixels, with reduced motion enabled. Checked all four pages, all 11 project records for visible detail rows and loaded covers, and page widths. Exercised Data selection, More projects, preview, case switching, React filtering, opening an event and switching to light mode. No physical phone, Windows VS Code, external links, full accessibility audit or animation timing tests were run.
