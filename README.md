# BriefReady — Round 2

**Clarity before work begins.** BriefReady turns a client's vague project request into a first-draft brief with the original request preserved, requirements grouped into three buckets, a suggested deliverables checklist, and follow-up questions.

## Features
- Paste a client request (up to 12,000 characters).
- Preserve the original wording verbatim in a locked quote panel.
- Rule-based first-pass classification into **Confirmed**, **Unclear**, and **Missing**.
- Generate a suggested deliverables checklist for common project types.
- Generate client clarification questions.
- Remove generated or added deliverables and client questions.
- Add deliverables and questions; tick checklist items.
- Copy the complete brief or only the client questions.
- Responsive layout for desktop and mobile.

## Technology
- HTML5 for structure.
- CSS3 for styling and responsive layout.
- Vanilla JavaScript for the rule-based analysis, generation, editing, and clipboard workflow.
- No backend, login, database, paid API, or build step is required for this version.

## Run locally
1. Download and extract the project folder.
2. Keep `index.html`, `style.css`, and `script.js` in the same folder.
3. Double-click `index.html` to open it in Chrome, Edge, or Firefox.
4. Click **Try an example**, then **Generate draft brief**.

For reliable clipboard access, test on an HTTPS deployment or a local development server. The app includes a fallback copy method for browsers that restrict clipboard access from local files.

## Deploy on Netlify (static site)
1. Extract the ZIP on your computer.
2. Open https://app.netlify.com/drop and sign in to the Netlify account where you want the site.
3. Drag the **BriefReady_Round2_Final** folder (the folder containing `index.html`) onto the drop area.
4. Wait for Netlify to publish it and copy the generated `*.netlify.app` URL.
5. Open the live URL in an incognito/private window and test the workflow using `TESTING.md`.

There is no build command. `netlify.toml` sets the publish directory to the project root. Netlify's current guide confirms that a folder containing the HTML/CSS/JS site files can be deployed using Drop; the ZIP should be extracted first if you are dropping the archive.

## Publish source code on GitHub
1. Create a new repository named `BriefReady` at https://github.com/new.
2. Choose Public if the competition requires judges to inspect the source; otherwise follow the competition's visibility rules.
3. Upload the contents of this folder using **Add file → Upload files**, then commit the changes.
4. Copy the repository URL for the competition submission.
5. Optional: connect the GitHub repository to Netlify so future commits trigger deployments.

Do not upload passwords, API keys, personal information, or private client requests to a public repository.

## Known limitations
- The classifier is a transparent keyword/phrase rule engine, not an AI model. It can miss synonyms and context.
- Deliverables are suggestions, not confirmed client scope.
- The app does not yet store drafts across browser sessions or connect to a backend.
- Client approval is still needed for proposed scope, deadlines, budget, and other assumptions.

## License
For this competition project. Add a license only if the team/competition requires one.
