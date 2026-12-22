# Simulation accuracy check

Annotation page: are our simulation-based evaluations accurate for what the customer asked?

- Link: `index.html?GROUP=<1-6>&ID=<name>` (optional `&lang=en|zh|hi`). Pages 1+4, 2+5 and 3+6 show the same objects.
- Answers are saved after every change through the Apps Script in `apps_script/Code.gs` into a Google Sheet (`answers`: latest answer per requirement, `log`: every save).
- `config.js` holds the web app URL. Without it, answers stay in the browser and can be copied.
