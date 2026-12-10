(() => {
  const $ = (s) => document.querySelector(s);

  function downloadFile(filename, text, type) {
    const url = URL.createObjectURL(new Blob([text], { type: type }));
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function escape(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  async function boot() {
    const response = await fetch('motion-checklists.json');
    const catalog = MotionChecklists.parseCatalog(await response.json());
    const store = MotionStore.createMotionStore({
      storage: localStorage,
      now: () => new Date().toISOString(),
      id: () => crypto.randomUUID(),
    });
    const ui = MotionUi.create({
      store,
      catalog,
      libs: {
        Checklists: MotionChecklists,
        Gap: MotionGap,
        RecordAnswer: MotionRecordAnswer,
        Caption: MotionCaption,
        Template: MotionTemplate,
        Export: MotionExport,
        Deadlines: MotionDeadlines,
      },
    });

    function paint() {
      const state = ui.getState();
      $('#motion-notice').textContent = state.notice || '';
      $('#motion-error').textContent = state.error || '';
      const cases = store.listCases();
      $('#case-list').innerHTML = cases.length
        ? cases.map((item) => `<article class="motion-case${item.id === store.getActiveCase()?.id ? ' active' : ''}"><p><strong>${escape(item.fields.plaintiff || 'Untitled')}</strong> v. ${escape(item.fields.defendant || '—')}<br><span class="muted">${escape(item.fields.caseNumber || 'No number')}</span></p><button type="button" data-select-case="${escape(item.id)}">Use this case</button></article>`).join('')
        : '<p class="muted">No cases yet. Save plaintiff, defendant, and case number.</p>';
      const active = store.getActiveCase();
      const motions = active ? store.listMotions(active.id) : [];
      $('#motion-list').innerHTML = motions.length
        ? motions.map((item) => `<article class="motion-item${item.id === state.activeMotionId ? ' active' : ''}"><p>${escape(item.title)}<br><span class="muted">${escape(item.created.slice(0, 10))} · ${escape(item.status)}</span></p><button type="button" data-select-motion="${escape(item.id)}">Open</button></article>`).join('')
        : '<p class="muted">Motions for the active case will list here. They do not overwrite each other.</p>';
      const qForm = $('#question-form');
      const preview = $('#preview');
      qForm.hidden = state.view !== 'question';
      preview.hidden = state.view !== 'preview';
      if (state.view === 'question') {
        $('#question-label').textContent = state.question.label;
        const kind = state.question.kind;
        $('#question-short').hidden = kind !== 'short';
        $('#question-date').hidden = kind !== 'date';
        $('#question-yesno').hidden = kind !== 'yesno';
        $('#question-submit').hidden = kind === 'yesno';
        $('#question-short').required = kind === 'short';
        $('#question-date').required = kind === 'date';
      }
      if (state.view === 'preview' && state.preview) {
        $('#preview-text').textContent = MotionExport.toPlainText(state.preview);
      }
      $('#checklist-status').innerHTML = (state.evaluated || []).map((row) => `<li class="status-${row.status}"><strong>${row.status === 'present' ? 'Present' : 'Missing'}</strong> — ${escape(row.item.label)}</li>`).join('');
      $('#deadline-list').innerHTML = (state.deadlines || []).map((row) => `<li><strong>${escape(row.label)}</strong><br>${row.date ? escape(row.date) : escape(row.note || '')}</li>`).join('');
    }

    $('#case-form').onsubmit = (event) => {
      event.preventDefault();
      ui.dispatch({
        type: 'CREATE_CASE',
        fields: {
          plaintiff: $('#field-plaintiff').value,
          defendant: $('#field-defendant').value,
          caseNumber: $('#field-caseNumber').value,
          movingParty: $('#field-plaintiff').value,
          opposingParty: $('#field-defendant').value,
        },
      });
      paint();
    };
    $('#case-list').onclick = (event) => {
      const id = event.target.closest('[data-select-case]')?.dataset.selectCase;
      if (!id) return;
      ui.dispatch({ type: 'SELECT_CASE', caseId: id });
      paint();
    };
    $('#start-form').onsubmit = (event) => {
      event.preventDefault();
      ui.dispatch({
        type: 'START_MOTION',
        typeId: $('#motion-type').value,
        reliefSentence: $('#relief-sentence').value,
      });
      paint();
    };
    $('#motion-list').onclick = (event) => {
      const id = event.target.closest('[data-select-motion]')?.dataset.selectMotion;
      if (!id) return;
      ui.dispatch({ type: 'SELECT_MOTION', motionId: id });
      paint();
    };
    $('#question-form').onsubmit = (event) => {
      event.preventDefault();
      const kind = ui.getState().question.kind;
      if (kind === 'yesno') return;
      const value = kind === 'date' ? $('#question-date').value : $('#question-short').value;
      ui.dispatch({ type: 'ANSWER', value });
      $('#question-short').value = '';
      $('#question-date').value = '';
      paint();
    };
    $('#question-yes').onclick = () => { ui.dispatch({ type: 'ANSWER', value: true }); paint(); };
    $('#question-no').onclick = () => { ui.dispatch({ type: 'ANSWER', value: false }); paint(); };
    $('#export-txt').onclick = () => {
      const doc = ui.getState().preview;
      if (!doc) return;
      downloadFile(MotionExport.filename(doc, 'txt'), MotionExport.toPlainText(doc), 'text/plain;charset=utf-8');
    };
    $('#export-md').onclick = () => {
      const doc = ui.getState().preview;
      if (!doc) return;
      downloadFile(MotionExport.filename(doc, 'md'), MotionExport.toMarkdown(doc), 'text/markdown;charset=utf-8');
    };
    $('#export-pdf').onclick = () => {
      const doc = ui.getState().preview;
      if (!doc) return;
      MotionPdf.download(MotionExport.toPrintable(doc), window.jspdf.jsPDF);
      ui.dispatch({ type: 'MARK_EXPORTED' });
      paint();
    };
    paint();
  }

  boot().catch((error) => {
    const el = document.getElementById('motion-error');
    if (el) el.textContent = error.message;
  });
})();
