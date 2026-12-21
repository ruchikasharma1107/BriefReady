const requestInput = document.getElementById('requestInput');
const charCount = document.getElementById('charCount');
const toast = document.getElementById('toast');
const exampleRequest = "Build a modern website quickly for my clothing brand. It should look premium and attract customers.";
let editMode = false;
let lastAnalysis = null;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2400);
}
requestInput.addEventListener('input', () => {
  charCount.textContent = `${requestInput.value.length.toLocaleString()} / 12,000 characters`;
});
document.getElementById('exampleBtn').addEventListener('click', () => {
  requestInput.value = exampleRequest;
  requestInput.dispatchEvent(new Event('input'));
  requestInput.focus();
  showToast('Example request added.');
});
document.getElementById('clearBtn').addEventListener('click', () => {
  requestInput.value = '';
  requestInput.dispatchEvent(new Event('input'));
  requestInput.focus();
  document.getElementById('results').hidden = true;
  document.getElementById('emptyState').hidden = false;
  lastAnalysis = null;
  showToast('Request cleared.');
});

const vagueTerms = [
  {term:'modern',label:'“modern”',question:'What visual style, references, or design characteristics do you mean by “modern”?'},
  {term:'quickly',label:'“quickly”',question:'What is the required delivery date or deadline?'},
  {term:'soon',label:'“soon”',question:'What date should the work be completed by?'},
  {term:'asap',label:'“ASAP”',question:'What is the exact deadline for this request?'},
  {term:'premium',label:'“premium”',question:'What should “premium” look and feel like? Please share references.'},
  {term:'user-friendly',label:'“user-friendly”',question:'Which user tasks should be especially easy to complete?'},
  {term:'attractive',label:'“attractive”',question:'Who is the target audience, and what visual direction appeals to them?'},
  {term:'simple',label:'“simple”',question:'What should be included, and what should be kept out, to make it “simple”?'},
  {term:'professional',label:'“professional”',question:'Are there brand guidelines or examples that define the expected professional style?'},
  {term:'high-quality',label:'“high-quality”',question:'What quality standards or acceptance criteria should the final work meet?'},
  {term:'affordable',label:'“affordable”',question:'What budget range should the project stay within?'},
  {term:'fast',label:'“fast”',question:'What is the required delivery date, and are there interim milestones?'}
];

const knownSignals = [
  {re:/\bwebsite\b|\bweb site\b/i,label:'A website is requested.'},
  {re:/\bmobile app\b|\bandroid app\b|\bios app\b|\bapplication\b/i,label:'An application is requested.'},
  {re:/\blogo\b/i,label:'Logo design is requested.'},
  {re:/\bbrand(?:ing)?\b/i,label:'Branding work is mentioned.'},
  {re:/\bclothing brand\b|\bfashion brand\b/i,label:'The project is for a clothing/fashion brand.'},
  {re:/\be-?commerce\b|\bonline store\b|\bshop online\b/i,label:'Online shopping / e-commerce is mentioned.'},
  {re:/\bmobile responsive\b|\bresponsive\b/i,label:'Responsive layout is requested.'},
  {re:/\bSEO\b/i,label:'SEO is mentioned.'},
  {re:/\bblog\b/i,label:'A blog is mentioned.'},
  {re:/\bbooking\b|\breservation\b/i,label:'Booking or reservation functionality is mentioned.'},
  {re:/\bpayment\b|\bcheckout\b/i,label:'Payment or checkout functionality is mentioned.'},
  {re:/\bportfolio\b/i,label:'A portfolio is requested.'},
  {re:/\bhomepage\b|\bhome page\b/i,label:'A homepage is mentioned.'},
  {re:/\bcontact form\b|\bcontact us\b/i,label:'A contact form / contact section is mentioned.'},
  {re:/\badmin dashboard\b|\bdashboard\b/i,label:'A dashboard is mentioned.'},
  {re:/\bcontent\b|\bcopywriting\b|\btext\b/i,label:'Content or written copy is mentioned.'},
  {re:/\bproduct images?\b|\bphotos?\b|\bphotography\b/i,label:'Images or photography are mentioned.'},
  {re:/\blaunch\b|\bdeploy(?:ment)?\b|\bpublish\b/i,label:'Launch or deployment is mentioned.'},
  {re:/\bmaintenance\b|\bsupport\b/i,label:'Maintenance or support is mentioned.'},
  {re:/\btest(?:ing)?\b/i,label:'Testing is mentioned.'}
];

const missingChecks = [
  {test:/\bdeadline\b|\bdue date\b|\bby\s+\w+\s+\d{1,2}\b|\bbefore\s+\w+\s+\d{1,2}\b/i,label:'Exact deadline or delivery date',question:'What is the required delivery date, and are there any milestones?'},
  {test:/\bbudget\b|₹|rs\.?|\binr\b|\$|\busd\b|€|£/i,label:'Budget or price range',question:'What budget range has been approved for this project?'},
  {test:/\btarget audience\b|\bfor\s+(?:men|women|children|students|businesses|customers|users)\b/i,label:'Target audience',question:'Who is the primary target audience?'},
  {test:/\bpages?\b|\bscreens?\b|\bhomepage\b|\bhome page\b/i,label:'Number and names of pages/screens',question:'Which pages or screens are required, and how many?'},
  {test:/\bfeatures?\b|\bfunctionality\b|\bbooking\b|\bpayment\b|\bcheckout\b|\blogin\b|\bsearch\b/i,label:'Detailed feature list and behaviour',question:'Which specific features must the product include, and how should each work?'},
  {test:/\bcontent\b|\bcopy\b|\btext\b|\bproduct descriptions?\b/i,label:'Content owner and source materials',question:'Who will provide the text, images, and other content?'},
  {test:/\bbrand guidel|\bcolour palette\b|\bcolor palette\b|\bfont\b|\bdesign reference\b|\bstyle guide\b/i,label:'Design references or brand guidelines',question:'Do you have brand guidelines, preferred colours, fonts, or reference examples?'},
  {test:/\bhosting\b|\bdomain\b|\bserver\b|\bdeploy\b|\bpublish\b/i,label:'Hosting, domain, and deployment responsibility',question:'Who will arrange the domain, hosting, and deployment?'},
  {test:/\bacceptance criteria\b|\bdefinition of done\b|\bapproved\b|\brevision\b|\bfeedback\b/i,label:'Acceptance criteria and revision limits',question:'How will the final work be approved, and how many revision rounds are expected?'}
];

function unique(items) { return [...new Set(items)]; }

function classifyRequest(raw) {
  const text = raw.trim();
  const lower = text.toLowerCase();
  const confirmed = knownSignals.filter(x => x.re.test(text)).map(x => x.label);
  const unclear = [];
  const questions = [];
  vagueTerms.forEach(item => {
    if (lower.includes(item.term)) {
      unclear.push(`The term ${item.label} needs a measurable definition.`);
      questions.push(item.question);
    }
  });
  const missing = [];
  const isWebsiteOrApp = /\bwebsite\b|\bweb site\b|\bapp\b|\bapplication\b/i.test(text);
  if (isWebsiteOrApp) {
    missingChecks.forEach(check => {
      if (!check.test.test(text)) {
        missing.push(check.label);
        questions.push(check.question);
      }
    });
  } else {
    if (!/\bdeadline\b|\bdue date\b|\bby\s+\w+\s+\d{1,2}\b/i.test(text)) missing.push('Exact deadline or delivery date');
    if (!/\bbudget\b|₹|rs\.?|\binr\b|\$|\busd\b|€|£/i.test(text)) missing.push('Budget or price range');
    if (!/\btarget audience\b|\bfor\s+(?:men|women|children|students|businesses|customers|users)\b/i.test(text)) missing.push('Target audience');
    if (!/\bdeliverable\b|\bprovide\b|\bcreate\b|\bdesign\b|\bbuild\b|\bdevelop\b|\bmake\b/i.test(text)) missing.push('Specific deliverables and scope');
  }
  const deadlineMatch = text.match(/\b(?:by|before|on)\s+(?:\w+\s+\d{1,2}(?:st|nd|rd|th)?(?:,\s*\d{4})?|\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?)\b/i);
  if (deadlineMatch) confirmed.push(`A deadline/date is stated: “${deadlineMatch[0]}”.`);
  const budgetMatch = text.match(/(?:₹|rs\.?|inr|\$|usd|€|£)\s?\d[\d,]*(?:\.\d{1,2})?/i);
  if (budgetMatch) confirmed.push(`A budget or price amount is stated: “${budgetMatch[0]}”.`);
  const pagesMatch = text.match(/\b\d+\s+(?:pages?|screens?)\b/i);
  if (pagesMatch) confirmed.push(`A page/screen quantity is stated: “${pagesMatch[0]}”.`);
  return {quote:raw,confirmed:unique(confirmed),unclear:unique(unclear),missing:unique(missing),questions:unique(questions)};
}

function makeDeliverables(raw, analysis) {
  const text = raw.toLowerCase();
  const items = [];
  const add = value => { if (!items.includes(value)) items.push(value); };
  if (/\bwebsite\b|\bweb site\b/.test(text)) {
    add('Confirm the website goals, audience, and success criteria');
    add('Agree the sitemap and required page list');
    add('Prepare the approved page layouts and visual design');
    add('Build the agreed website pages and features');
    add('Review responsive behaviour on mobile and desktop');
    add('Run functional and content checks before handover');
    if (/\be-?commerce\b|\bonline store\b|\bshop online\b/.test(text)) add('Confirm product catalogue, cart, checkout, and payment requirements');
    if (/\bblog\b/.test(text)) add('Set up the agreed blog structure and initial content');
    if (/\bSEO\b/i.test(raw)) add('Apply the agreed basic SEO items');
    if (/\bcontact\b/.test(text)) add('Test the contact form and enquiry flow');
    add('Confirm hosting, domain, and launch responsibility');
  } else if (/\bmobile app\b|\bandroid app\b|\bios app\b|\bapplication\b/.test(text)) {
    add('Confirm user roles, target devices, and app goals');
    add('Map the main user journeys and required screens');
    add('Prepare approved screen designs');
    add('Build the agreed app screens and functionality');
    add('Test core user flows on target devices');
    add('Prepare the agreed release and handover materials');
  } else if (/\blogo\b/.test(text)) {
    add('Confirm brand name, audience, and logo usage');
    add('Prepare initial logo concepts');
    add('Review and refine the selected concept');
    add('Prepare final logo files in agreed formats');
    add('Provide basic usage guidance and handover files');
  } else if (/\bbranding\b|\bbrand identity\b/.test(text)) {
    add('Confirm brand positioning, audience, and personality');
    add('Agree the visual direction and reference examples');
    add('Create the agreed identity elements');
    add('Prepare a concise brand style guide');
    add('Package approved brand assets for handover');
  } else {
    add('Confirm project scope, audience, and expected outcome');
    add('List and approve the required deliverables');
    add('Prepare the agreed first draft or solution');
    add('Review feedback and apply approved revisions');
    add('Complete quality checks and hand over final files');
  }
  if (analysis.unclear.length) add('Resolve all flagged vague terms with the client before work begins');
  if (analysis.missing.length) add('Collect the missing project decisions listed in the brief');
  return items;
}

function makeClientQuestions(analysis) {
  const questions = [...analysis.questions];
  if (analysis.missing.length && !questions.some(q => /deadline|delivery date/i.test(q))) questions.push('What is the required delivery date?');
  if (analysis.missing.length && !questions.some(q => /budget/i.test(q))) questions.push('What budget range should the project stay within?');
  if (!questions.length) questions.push('Can you confirm the scope, expected outcome, and acceptance criteria for this project?');
  return unique(questions).slice(0, 12);
}

function setEditable(isEditable) {
  editMode = isEditable;
  document.querySelectorAll('.editable-text').forEach(el => {
    el.contentEditable = isEditable ? 'true' : 'false';
    el.setAttribute('aria-label', isEditable ? 'Editable generated text' : 'Generated text');
  });
  document.getElementById('editBtn').textContent = isEditable ? '✓ Save edits' : '✎ Edit brief';
  document.getElementById('editStatus').innerHTML = isEditable
    ? '<span class="status-dot small" style="background:#d18a28"></span> Editing enabled — click Save edits when done'
    : '<span class="status-dot small"></span> Read-only view';
}

function makeEditableSpan(text) {
  const span = document.createElement('span');
  span.className = 'editable-text';
  span.textContent = text;
  span.contentEditable = editMode ? 'true' : 'false';
  return span;
}

function fillTextList(id, items, emptyText) {
  const list = document.getElementById(id);
  list.replaceChildren();
  (items.length ? items : [emptyText]).forEach(value => {
    const li = document.createElement('li');
    li.appendChild(makeEditableSpan(value));
    list.appendChild(li);
  });
}

function fillDeliverables(items) {
  const list = document.getElementById('deliverablesList');
  list.replaceChildren();
  items.forEach(value => {
    const li = document.createElement('li');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.setAttribute('aria-label', 'Mark deliverable complete');
    const label = makeEditableSpan(value);
    li.append(checkbox, label);
    list.appendChild(li);
  });
}

function fillQuestions(items) {
  const list = document.getElementById('questionsList');
  list.replaceChildren();
  items.forEach(value => {
    const li = document.createElement('li');
    li.appendChild(makeEditableSpan(value));
    list.appendChild(li);
  });
  updateQuestionCount();
}

function updateQuestionCount() {
  const count = document.querySelectorAll('#questionsList li').length;
  document.getElementById('questionCount').textContent = `${count} question${count === 1 ? '' : 's'}`;
}

function getTexts(selector) {
  return [...document.querySelectorAll(selector)].map(el => el.innerText.trim()).filter(Boolean);
}

function getBriefText() {
  const quote = document.getElementById('previewQuote').innerText.trim();
  const confirmed = getTexts('#confirmedList .editable-text');
  const unclear = getTexts('#unclearList .editable-text');
  const missing = getTexts('#missingList .editable-text');
  const deliverables = [...document.querySelectorAll('#deliverablesList li')].map(li => {
    const checked = li.querySelector('input[type="checkbox"]').checked;
    const label = li.querySelector('.editable-text').innerText.trim();
    return `${checked ? '[x]' : '[ ]'} ${label}`;
  }).filter(x => !x.endsWith(' '));
  const questions = getTexts('#questionsList .editable-text');
  return [
    'BRIEFREADY — DRAFT PROJECT BRIEF',
    '',
    'ORIGINAL CLIENT REQUEST',
    quote,
    '',
    'CONFIRMED REQUIREMENTS',
    ...(confirmed.length ? confirmed.map(x => `• ${x}`) : ['• None detected']),
    '',
    'UNCLEAR WORDING',
    ...(unclear.length ? unclear.map(x => `• ${x}`) : ['• None detected']),
    '',
    'MISSING DECISIONS',
    ...(missing.length ? missing.map(x => `• ${x}`) : ['• None detected']),
    '',
    'SUGGESTED DELIVERABLES CHECKLIST',
    ...(deliverables.length ? deliverables : ['[ ] No deliverables']),
    '',
    'QUESTIONS FOR THE CLIENT',
    ...(questions.length ? questions.map((x,i) => `${i+1}. ${x}`) : ['No questions listed']),
    '',
    'Note: This is an editable draft. Suggested tasks and detected gaps require human review and client confirmation.'
  ].join('\n');
}

function getQuestionsText() {
  const questions = getTexts('#questionsList .editable-text');
  return ['QUESTIONS FOR THE CLIENT', '', ...(questions.length ? questions.map((x,i) => `${i+1}. ${x}`) : ['No questions listed'])].join('\n');
}

async function copyText(text, successMessage) {
  if (!text.trim()) {
    showToast('There is no content to copy.');
    return;
  }
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const temp = document.createElement('textarea');
      temp.value = text;
      temp.setAttribute('readonly', '');
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      const copied = document.execCommand('copy');
      temp.remove();
      if (!copied) throw new Error('Clipboard copy was blocked by the browser.');
    }
    showToast(successMessage);
  } catch (error) {
    showToast('Copy was blocked by the browser. Try opening the page in Chrome and allowing clipboard access.');
  }
}

document.getElementById('editBtn').addEventListener('click', () => {
  setEditable(!editMode);
  showToast(editMode ? 'Editing enabled. Update the highlighted text.' : 'Edits saved in this draft.');
});
document.getElementById('copyBriefBtn').addEventListener('click', () => copyText(getBriefText(), 'Complete project brief copied.'));
document.getElementById('copyBriefBottomBtn').addEventListener('click', () => copyText(getBriefText(), 'Complete project brief copied.'));
document.getElementById('copyQuestionsBtn').addEventListener('click', () => copyText(getQuestionsText(), 'Client questions copied.'));
document.getElementById('copyQuestionsBottomBtn').addEventListener('click', () => copyText(getQuestionsText(), 'Client questions copied.'));

document.getElementById('addDeliverableBtn').addEventListener('click', () => {
  const input = document.getElementById('newDeliverableInput');
  const value = input.value.trim();
  if (!value) { showToast('Enter a deliverable first.'); input.focus(); return; }
  const li = document.createElement('li');
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.setAttribute('aria-label', 'Mark deliverable complete');
  li.append(checkbox, makeEditableSpan(value));
  document.getElementById('deliverablesList').appendChild(li);
  input.value = '';
  showToast('Deliverable added.');
});
document.getElementById('addQuestionBtn').addEventListener('click', () => {
  const input = document.getElementById('newQuestionInput');
  const value = input.value.trim();
  if (!value) { showToast('Enter a question first.'); input.focus(); return; }
  const li = document.createElement('li');
  li.appendChild(makeEditableSpan(value));
  document.getElementById('questionsList').appendChild(li);
  input.value = '';
  updateQuestionCount();
  showToast('Client question added.');
});

document.getElementById('analyzeBtn').addEventListener('click', () => {
  const raw = requestInput.value;
  if (!raw.trim()) { requestInput.focus(); showToast('Paste a client request first.'); return; }
  setEditable(false);
  const analysis = classifyRequest(raw);
  const deliverables = makeDeliverables(raw, analysis);
  const questions = makeClientQuestions(analysis);
  lastAnalysis = analysis;

  document.getElementById('previewQuote').textContent = raw;
  document.getElementById('confirmedCount').textContent = analysis.confirmed.length;
  document.getElementById('unclearCount').textContent = analysis.unclear.length;
  document.getElementById('missingCount').textContent = analysis.missing.length;
  fillTextList('confirmedList', analysis.confirmed, 'No explicit facts detected. Review the quote.');
  fillTextList('unclearList', analysis.unclear, 'No recognised vague terms. Human review is still recommended.');
  fillTextList('missingList', analysis.missing, 'No gaps detected by these rules. Verify before proceeding.');
  fillDeliverables(deliverables);
  fillQuestions(questions);
  document.getElementById('analysisNote').textContent =
    'This draft is created with transparent keyword and phrase rules. Suggested deliverables are a starting checklist, not approved scope. Questions are prompts for human follow-up. Review every item with the client.';
  document.getElementById('emptyState').hidden = true;
  document.getElementById('results').hidden = false;
  showToast('Draft brief generated. You can edit and copy it.');
  document.getElementById('outputPanel').scrollIntoView({behavior:'smooth',block:'nearest'});
});

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2400);
}
