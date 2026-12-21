# BriefReady — Round 2 Testing Checklist

## Code-level checks performed

- [x] `script.js` passes Node.js syntax validation (`node --check`).
- [x] `index.html` links to `style.css` and `script.js`.
- [x] The HTML contains the controls and output containers referenced by the script.
- [x] Generate, edit, add-deliverable, add-question, full-brief-copy, and question-copy handlers are present.
- [x] The app uses `textContent` when inserting the client's original request and generated text, so pasted HTML is not executed as markup.

A full automated browser run was attempted in the build environment but did not complete, so it is not marked as passed. Perform the manual checks below in Chrome/Edge before submitting the live link.

## Manual end-to-end checks (run after opening the local or live site)

Use this sample request:

> Build a modern website quickly for my clothing brand. It should look premium and attract customers. Include product pages, cart and checkout. We will provide product images and descriptions.

- [ ] Page opens without a broken/unformatted layout.
- [ ] **Try an example** fills the text box.
- [ ] Character counter updates as text is typed.
- [ ] **Generate draft brief** displays the results.
- [ ] Original request is displayed exactly as pasted.
- [ ] Confirmed, unclear, and missing buckets contain appropriate detected items.
- [ ] Deliverables checklist is generated and a checkbox can be ticked.
- [ ] Client questions are generated.
- [ ] **Edit brief** enables editing; **Save edits** returns to read-only mode.
- [ ] A new deliverable can be added.
- [ ] A new client question can be added.
- [ ] **Copy full brief** copies the original request, current edited sections, checklist states, and questions.
- [ ] **Copy questions** copies only the question list.
- [ ] **Clear text** resets the input and output state.
- [ ] Layout remains usable at a narrow/mobile viewport.
- [ ] Live site URL works in a private/incognito browser window.

## Test status

Code-level validation: passed for the checks listed above.

Manual browser acceptance: pending user verification. Do not claim all end-to-end tests passed until these boxes have been checked in a real browser.
