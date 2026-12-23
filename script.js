const requestInput = document.getElementById('requestInput');
const charCount = document.getElementById('charCount');
const toast = document.getElementById('toast');
const exampleRequests = [
  "Build a modern website quickly for my clothing brand. It should look premium and attract customers.",
  "Need a minimalist online store for a skincare brand. Target audience: Gen Z and Millennials. Use sage green and cream. Launch within a week.",
  "Create a sleek portfolio website for a photography studio — 5 pages, black and white palette, aimed at young professionals. Deadline: 12/10/26.",
  "We need a luxury landing page for a boutique hotel. Make it editorial and timeless, use navy blue, include booking enquiries, and deliver by December 10, 2026."
];
let exampleIndex = 0;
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
  requestInput.value = exampleRequests[exampleIndex];
  const shown = exampleIndex + 1;
  exampleIndex = (exampleIndex + 1) % exampleRequests.length;
  requestInput.dispatchEvent(new Event('input'));
  requestInput.focus();
  showToast(`Example ${shown} of ${exampleRequests.length} added.`);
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

const styleWords = ['minimalist','sleek','editorial','bespoke','luxury','refined','timeless','sophisticated','opulent','elevated','monochromatic','airy','architectural','avant-garde','crisp','high-contrast','boutique','streamlined','curated','futuristic'];
const vagueTerms = [
  ...['modern', ...styleWords].map(term => ({term,label:`“${term}”`,question:`What visual references or specific design characteristics do you mean by “${term}”?`})),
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
  {term:'fast',label:'“fast”',question:'What is the required delivery date, and are there interim milestones?'},
  {term:'within a week',label:'“within a week”',question:'Can you confirm the exact calendar date for delivery?'},
  {term:'one day',label:'“one day”',question:'Which date and time should the one-day turnaround be measured from?'}
];

const knownSignals = [
  {re:/\bwebsite\b|\bweb site\b/i,label:'A website is requested.'},
  {re:/\bmobile app\b|\bandroid app\b|\bios app\b|\bapplication\b/i,label:'An application is requested.'},
  {re:/\blogo\b/i,label:'Logo design is requested.'},
  {re:/\bbrand(?:ing)?\b/i,label:'Branding work is mentioned.'},
  {re:/\bclothing brand\b|\bfashion brand\b/i,label:'The project is for a clothing/fashion brand.'},
  {re:/\b(?:toy brand|skincare brand|jewelry brand|footwear brand|perfume brand|handbag brand|watch brand|eyewear brand|activewear brand|makeup brand|haircare brand|candle brand|furniture store|home decor store|electronics store|tech gadget store|mobile accessories store|coffee brand|tea brand|bakery|cafe|restaurant|organic food brand|supplement brand|pet store|book store|stationery brand|art gallery|handmade crafts store|wedding planner|event management|photography portfolio|interior design studio|architecture firm|real estate agency|travel agency|boutique hotel|gym and fitness studio|yoga studio|beauty salon|dental clinic|medical clinic|online course platform|coaching institute|digital marketing agency|saas startup|law firm|accounting firm|personal portfolio)\b/i,label:'A specific business or industry type is identified.'},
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

const colourPattern = /#(?:[0-9a-f]{3}|[0-9a-f]{6})\b|\b(?:red|blue|green|yellow|orange|purple|violet|pink|black|white|grey|gray|brown|beige|cream|ivory|navy|teal|cyan|magenta|maroon|burgundy|gold|silver|sage|mint|olive|coral|peach|lavender|lilac|turquoise|charcoal|monochrome|monochromatic|azure|aqua|indigo|crimson|scarlet|emerald|forest\s+green|sage\s+green|sky\s+blue|royal\s+blue|cobalt|mustard|plum|tan|rust|khaki|taupe|mauve|rose|fuchsia|bronze|copper|graphite|slate|stone|sand|mocha|chocolate|lemon|lime|seafoam|periwinkle|raspberry|peach|apricot|terracotta|wine|charcoal)\b/i;
const missingChecks = [
  {test:colourPattern,label:'Brand colour palette',question:'Which brand colours or colour palette should the design use?'},
  {test:hasDeadline,label:'Exact deadline or delivery date',question:'What is the required delivery date, and are there any milestones?'},
  {test:/\bbudget\b|₹|rs\.?|\binr\b|\$|\busd\b|€|£/i,label:'Budget or price range',question:'What budget range has been approved for this project?'},
  {test:hasAudience,label:'Target audience',question:'Who is the primary target audience?'},
  {test:/\bpages?\b|\bscreens?\b|\bhomepage\b|\bhome page\b/i,label:'Number and names of pages/screens',question:'Which pages or screens are required, and how many?'},
  {test:/\bfeatures?\b|\bfunctionality\b|\bbooking\b|\bpayment\b|\bcheckout\b|\blogin\b|\bsearch\b/i,label:'Detailed feature list and behaviour',question:'Which specific features must the product include, and how should each work?'},
  {test:/\bcontent\b|\bcopy\b|\btext\b|\bproduct descriptions?\b/i,label:'Content owner and source materials',question:'Who will provide the text, images, and other content?'},
  {test:/\bbrand guidel|\bcolour palette\b|\bcolor palette\b|\bfont\b|\bdesign reference\b|\bstyle guide\b/i,label:'Design references or brand guidelines',question:'Do you have brand guidelines, preferred colours, fonts, or reference examples?'},
  {test:/\bhosting\b|\bdomain\b|\bserver\b|\bdeploy\b|\bpublish\b/i,label:'Hosting, domain, and deployment responsibility',question:'Who will arrange the domain, hosting, and deployment?'},
  {test:/\bacceptance criteria\b|\bdefinition of done\b|\bapproved\b|\brevision\b|\bfeedback\b/i,label:'Acceptance criteria and revision limits',question:'How will the final work be approved, and how many revision rounds are expected?'}
];

// Accept common relative timelines and numeric / written calendar dates.
const deadlinePattern = /\b(?:within\s+(?:(?:one|a|an|the|\d+)\s+)?(?:day|days|week|weeks|month|months)|today|tomorrow|tonight|end\s+of\s+(?:day|week|month)|next\s+(?:day|week|month|monday|tuesday|wednesday|thursday|friday|saturday|sunday)|(?:one|a|an)\s+(?:day|week|month)|(?:deadline|due\s+date|by|before|on|within|in)\s+(?:\d{4}-\d{2}-\d{2}|\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?|one|a|an|\d+|\w+\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+\d{4})?))\b|\b\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?\b|\b\d{4}-\d{2}-\d{2}\b/i;
const audiencePattern = /\b(?:target\s+audience|gen\s?z|gen\s?zs|genz|genzs|generation\s+z|millennials?|millenials?|gen\s?y|generation\s+y|gen\s?x|generation\s+x|baby\s+boomers?|boomers?|gen\s?alpha|generation\s+alpha|teens?|teenagers?|tweens?|young\s+adults?|adults?|children|kids|students?|college\s+students?|graduates?|young\s+professionals?|professionals?|working\s+professionals?|middle[- ]aged|families|newlyweds|empty\s+nesters?|parents?|mothers?|fathers?|women|men|seniors?|retirees?|older\s+adults?|businesses|customers|users|creators|freelancers|founders|startups?)\b/i;
function hasDeadline(text) { return deadlinePattern.test(text); }
function hasAudience(text) { return audiencePattern.test(text); }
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
      // Checks may be regular expressions or helper functions.
      const isPresent = typeof check.test === 'function'
        ? check.test(text)
        : check.test.test(text);
      if (!isPresent) {
        missing.push(check.label);
        questions.push(check.question);
      }
    });
  } else {
    if (!hasDeadline(text)) missing.push('Exact deadline or delivery date');
    if (!/\bbudget\b|₹|rs\.?|\binr\b|\$|\busd\b|€|£/i.test(text)) missing.push('Budget or price range');
    if (!hasAudience(text)) missing.push('Target audience');
    if (!colourPattern.test(text)) {
      missing.push('Brand colour palette');
      questions.push('Which brand colours or colour palette should the design use?');
    }
    if (!/\bdeliverable\b|\bprovide\b|\bcreate\b|\bdesign\b|\bbuild\b|\bdevelop\b|\bmake\b/i.test(text)) missing.push('Specific deliverables and scope');
  }
  const deadlineMatch = text.match(deadlinePattern);
  if (deadlineMatch) confirmed.push(`A deadline or timeline is stated: “${deadlineMatch[0]}”.`);
  const audienceMatch = text.match(audiencePattern);
  if (audienceMatch) confirmed.push(`The target audience includes: “${audienceMatch[0]}”.`);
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

function makeTextSpan(text) {
  const span = document.createElement('span');
  span.className = 'editable-text';
  span.textContent = text;
  return span;
}

function makeDeleteButton(label, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'delete-item';
  button.textContent = '×';
  button.setAttribute('aria-label', `Delete ${label}`);
  button.title = `Delete ${label}`;
  button.addEventListener('click', onClick);
  return button;
}

function fillTextList(id, items, emptyText) {
  const list = document.getElementById(id);
  list.replaceChildren();
  (items.length ? items : [emptyText]).forEach(value => {
    const li = document.createElement('li');
    li.appendChild(makeTextSpan(value));
    list.appendChild(li);
  });
}

function checkDeliverablesCompletion() {
  const list = document.getElementById('deliverablesList');
  const boxes = [...list.querySelectorAll('input[type="checkbox"]')];
  const allComplete = boxes.length > 0 && boxes.every(box => box.checked);
  if (allComplete && list.dataset.completionNotified !== 'true') {
    list.dataset.completionNotified = 'true';
    showToast('Checklist completed');
  } else if (!allComplete) {
    list.dataset.completionNotified = 'false';
  }
}

function fillDeliverables(items) {
  const list = document.getElementById('deliverablesList');
  list.replaceChildren();
  list.dataset.completionNotified = 'false';
  items.forEach(value => {
    const li = document.createElement('li');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.setAttribute('aria-label', 'Mark deliverable complete');
    checkbox.addEventListener('change', checkDeliverablesCompletion);
    const label = makeTextSpan(value);
    li.append(checkbox, label, makeDeleteButton('deliverable', () => { li.remove(); showToast('Deliverable removed.'); }));
    list.appendChild(li);
  });
}

function fillQuestions(items) {
  const list = document.getElementById('questionsList');
  list.replaceChildren();
  items.forEach(value => {
    const li = document.createElement('li');
    li.appendChild(makeTextSpan(value));
    li.appendChild(makeDeleteButton('question', () => { li.remove(); updateQuestionCount(); showToast('Question removed.'); }));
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
    'DELIVERABLES CHECKLIST',
    ...(deliverables.length ? deliverables : ['[ ] No deliverables']),
    '',
    'QUESTIONS FOR THE CLIENT',
    ...(questions.length ? questions.map((x,i) => `${i+1}. ${x}`) : ['No questions listed']),
    '',
    'Note: This is a draft. Draft tasks and detected gaps require human review and client confirmation.'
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
  checkbox.addEventListener('change', checkDeliverablesCompletion);
  li.append(checkbox, makeTextSpan(value), makeDeleteButton('deliverable', () => { li.remove(); showToast('Deliverable removed.'); }));
  document.getElementById('deliverablesList').appendChild(li);
  input.value = '';
  showToast('Deliverable added.');
});
document.getElementById('addQuestionBtn').addEventListener('click', () => {
  const input = document.getElementById('newQuestionInput');
  const value = input.value.trim();
  if (!value) { showToast('Enter a question first.'); input.focus(); return; }
  const li = document.createElement('li');
  li.appendChild(makeTextSpan(value));
  li.appendChild(makeDeleteButton('question', () => { li.remove(); updateQuestionCount(); showToast('Question removed.'); }));
  document.getElementById('questionsList').appendChild(li);
  input.value = '';
  updateQuestionCount();
  showToast('Client question added.');
});

document.getElementById('analyzeBtn').addEventListener('click', () => {
  const raw = requestInput.value;
  if (!raw.trim()) { requestInput.focus(); showToast('Paste a client request first.'); return; }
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
  document.getElementById('emptyState').hidden = true;
  document.getElementById('results').hidden = false;
  showToast('Draft brief generated. Review and copy it when ready.');
  document.getElementById('outputPanel').scrollIntoView({behavior:'smooth',block:'nearest'});
});

