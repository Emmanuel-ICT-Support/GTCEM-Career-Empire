import {mountNotesWorksheet} from './notes-worksheet.mjs?v=notes-worksheet-20261112';
/** Read-only shared content; host owns persistence, rewards and navigation. */
export function validateLibrary(library) {
  if (library?.schemaVersion !== '1.0.0') throw new Error('Unsupported learning schema');
  const all = [...library.terms, ...library.checks, ...library.lessons, ...library.sources];
  const ids = new Set();
  for (const item of all) { if (!item.id || ids.has(item.id)) throw new Error('Missing or duplicate ID'); ids.add(item.id); }
  const requireIds = values => { for (const id of values || []) if (!ids.has(id)) throw new Error(`Unknown content ID: ${id}`); };
  for (const item of [...library.terms, ...library.checks, ...library.lessons]) { requireIds(item.termIds); requireIds(item.sourceIds); }
  for (const check of library.checks) {
    if (new Set(check.options.map(x => x.id)).size !== check.options.length || !check.options.some(x => x.id === check.answerId)) throw new Error('Invalid check options');
  }
  for (const lesson of library.lessons) { requireIds(lesson.guidedCheckIds); requireIds(lesson.independentCheckIds); }
  return library;
}
export function gradeCheck(library, checkId, answerId) {
  const q = library.checks.find(x => x.id === checkId);
  if (!q || !q.options.some(x => x.id === answerId)) throw new Error('Unknown check or option');
  const correct = q.answerId === answerId;
  return { checkId, answerId, correct, feedback: correct ? q.feedback : `${q.retryHint} ${q.feedback}` };
}
export function mountLesson(root, library, { lessonId = 'ce.lesson.initiative.foundation', onEvidence = () => {}, onExit = () => {} } = {}) {
  validateLibrary(library);
  const lesson = library.lessons.find(x => x.id === lessonId);
  if (!lesson) throw new Error('Unknown lesson');
  const doc = root.ownerDocument;
  let disposed = false;
  function el(tag, text, className) { const node = doc.createElement(tag); if (text) node.textContent = text; if (className) node.className = className; return node; }
  function button(text, fn) { const b = el('button', text); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function emit(detail) { if (!disposed) onEvidence({ schemaVersion: library.schemaVersion, libraryRevision: library.revision, lessonId, ...detail }); }
  const article = el('article', null, 'ce-lesson');
  const header = el('header'); header.append(el('p', 'FIELD GUIDE / INITIATIVE', 'ce-eyebrow'), el('h1', 'Where could you take initiative?'), el('p', lesson.subtitle, 'ce-lead'));
  const goal = el('details');
  goal.append(el('summary', 'What am I learning?'), el('p', lesson.objective));
  header.append(goal);
  header.append(button('Return to game', () => onExit())); article.append(header);
  const worksheet = mountNotesWorksheet(article, library, {emit,el,button});
  const more = el('details', null, 'ce-more-practice');more.append(el('summary','More guided practice: vocabulary, safe decisions and benefits'));article.append(more);
  const goals = el('section'); goals.append(el('h2', 'Your mission')); for (const c of lesson.successCriteria) goals.append(el('p', c)); goals.append(el('p', lesson.priorKnowledge)); more.append(goals);
  const vocab = el('section'); vocab.append(el('h2', 'Learn the signals'));
  const grid = el('div', null, 'ce-card-grid');
  for (const id of lesson.termIds) { const term = library.terms.find(t => t.id === id); const card = el('details', null, 'ce-card'); card.append(el('summary', term.label), el('p', term.definition)); if (term.example) card.append(el('p', `Useful action: ${term.example}`), el('p', `Compare: ${term.nonExample}`)); grid.append(card); } vocab.append(grid); more.append(vocab);
  const model = el('section'); model.append(el('h2', 'Watch the thinking'), el('p', lesson.model.context)); const steps = el('ol'); const next = button('Reveal next thought', () => { if (step < lesson.model.steps.length) { steps.append(el('li', lesson.model.steps[step++], 'ce-reveal')); if (step === lesson.model.steps.length) next.disabled = true; } }); let step = 0; model.append(steps, next, el('p', `Non-example: ${lesson.model.nonExample}`)); more.append(model);
  const answers = new Map();
  function checkSection(title, checkIds) {
    const section = el('section'); section.append(el('h2', title));
    for (const id of checkIds) {
      const q = library.checks.find(x => x.id === id); const field = el('fieldset'); field.append(el('legend', q.prompt));
      const feedback = el('p'); feedback.setAttribute('role', 'status'); const options = el('div', null, 'ce-options');
      for (const option of q.options) options.append(button(option.text, () => {
        const result = gradeCheck(library, id, option.id); answers.set(id, result); feedback.textContent = result.feedback;
        emit({ type: 'practice-attempt', ...result });
      }));
      field.append(options, feedback); section.append(field);
    } more.append(section);
  }
  checkSection('Try it together', lesson.guidedCheckIds); checkSection('Try a new situation', lesson.independentCheckIds);
  const transfer = el('section', null, 'ce-notes-transfer'); transfer.append(el('p','03 / APPLY','ce-notes-kicker'), el('h2', '5. Make it your own'), el('p', lesson.transfer.prompt));
  const label = el('label', 'Your workplace explanation'); const text = el('textarea'); text.rows = 6; text.maxLength = 4000; worksheet.attachTransfer(text); label.append(text); transfer.append(label);
  const hint = el('details'); hint.append(el('summary', 'Show a writing scaffold'), el('p', lesson.transfer.scaffold)); transfer.append(hint);
  const status = el('p'); status.setAttribute('role', 'status');
  transfer.append(button('Keep my explanation with these notes', () => { if (!text.value.trim()) { status.textContent = 'Add an explanation first.'; text.focus(); return; } emit({ type: 'transfer-draft', evidenceId: lesson.transfer.id, text: text.value.trim(), teacherReviewRequired: true }); status.textContent = 'Explanation sent with your worksheet. Check the save message above; written responses still need human review.'; }), status);
  transfer.append(button('Save my completed notes as PDF', () => {
    const page = root.ownerDocument.defaultView.open('', '_blank');
    if (!page) { status.textContent = 'Allow the print window to open, then try again.'; return; }
    page.opener = null;
    const output = page.document;
    output.title = 'Career Empire - My Initiative Notes';
    output.documentElement.lang = 'en-AU';
    const style = output.createElement('style');
    style.textContent = '@page{size:A4;margin:18mm}body{font:12pt/1.45 system-ui;color:#173a36;max-width:48rem;margin:auto}h2{font-size:14pt;break-after:avoid}p{white-space:pre-wrap;overflow-wrap:anywhere}@media print{button{display:none}}';
    output.head.append(style);
    function line(tag, value) {
      const element = output.createElement(tag);
      element.textContent = value;
      output.body.append(element);
      return element;
    }
    line('h1', 'My Initiative Notes');
    line('p', 'Year 12 Careers and Employability · Career Empire');
    for (const block of article.querySelectorAll('.ce-written-block, .ce-notes-check')) {
      const written = block.querySelector('textarea');
      line('h2', block.querySelector('label,legend').textContent);
      line('p', block.querySelector('p').textContent);
      line('p', (written ? written.value : block.querySelector('[aria-pressed="true"]')?.textContent) || 'No response recorded.');
    }
    line('h2', '5. Make it your own');
    line('p', lesson.transfer.prompt);
    line('p', text.value || 'No response recorded.');
    line('button', 'Print or save as PDF').onclick = () => page.print();
    status.textContent = 'Choose Save as PDF in the print window to keep your notes.';
    page.focus();
    page.print();
  }));
  const rubric = el('details'); rubric.append(el('summary', 'What makes a strong explanation?')); for (const row of lesson.transfer.rubric) rubric.append(el('p', row.criterion)); transfer.append(rubric); article.append(transfer);
  const retrieval = el('section'); retrieval.append(el('h2', 'Recall before you return'), el('p', lesson.retrieval.prompt), el('p', lesson.retrieval.mastery)); article.append(retrieval);
  const sources = el('details'); sources.append(el('summary', 'Sources and review status')); for (const s of library.sources) sources.append(el('p', `${s.title}. ${s.edition}. ${s.pages}. ${s.verification}`)); sources.append(el('p', 'The reading is an attributed adaptation of the supplied Carolan p. 24 extract. Practice uses the shared Initiative library. School teaching-year alignment and classroom acceptance remain separate.')); article.append(sources);
  root.replaceChildren(article);
  return { destroy() { disposed = true; root.replaceChildren(); }, getPractice() { return [...answers.values()]; }, serializeDraft: worksheet.serializeDraft, restoreDraft: worksheet.restoreDraft };
}
