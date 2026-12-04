# Employee Attendance App

Static app (HTML + CSS + JavaScript). No build step, no server needed.

## Files
- index.html  – page structure
- style.css   – all styling (light and dark mode)
- app.js      – logic: punch in/out, absent/leave, monthly report, team list

## Run locally
Open index.html in a browser, or from this folder run:
    python3 -m http.server 8000
then visit http://localhost:8000

## Settings
In app.js, change LATE="09:30" to your office's late cutoff.
Data is saved in the browser (localStorage). Clear it by clearing site data.

## Deploy (pick one)
GitHub Pages: push this folder to a repo > Settings > Pages > Deploy from branch (main, / root).
Netlify: drag the folder onto app.netlify.com/drop.
Vercel: run `npx vercel` inside this folder (framework: Other, no build command).
Any web host / Nginx / Apache: upload the three files to the web root.
