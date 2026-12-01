# Health Coach

Offline desktop app: calorie, fat, protein, fibre and water targets, a daily coach score, exercise and weight trend tracking.
Data stays on your computer. Estimates only, not medical advice.

## Run
    npm install
    npm start        # open the app
    npm test         # check the calculations

## Build the Windows .exe
Locally on Windows: `npm run dist` (installer and portable .exe appear in `dist/`).
On GitHub: push a tag (`git tag v1.0.0 && git push origin v1.0.0`) or run the "Build Windows EXE" workflow;
the .exe files appear as a build artifact and, for tags, on the Releases page.
