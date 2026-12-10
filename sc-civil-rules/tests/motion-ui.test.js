'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { loadUmd } = require('./helpers/load-umd');
const { memoryStorage } = require('./helpers/memory-storage');

const MotionStore = loadUmd('motion-store.js');
const MotionChecklists = loadUmd('motion-checklists.js');
const MotionGap = loadUmd('motion-gap.js');
const MotionRecordAnswer = loadUmd('motion-record-answer.js');
const MotionCaption = loadUmd('motion-caption.js');
const MotionTemplate = loadUmd('motion-template.js');
const MotionExport = loadUmd('motion-export.js');
const MotionDeadlines = loadUmd('motion-deadlines.js');
const MotionUi = loadUmd('motion-ui.js');
const catalog = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'motion-checklists.json'), 'utf8'));

function session() {
  const store = MotionStore.createMotionStore({
    storage: memoryStorage(),
    now: () => '2026-12-10T12:00:00.000Z',
    id: (() => { let n = 0; return () => 'id-' + (++n); })(),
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
  return { store, ui };
}

describe('MotionUi', () => {
  it('starts on the case list with no search and no ranking', () => {
    const { ui } = session();
    assert.equal(ui.getState().view, 'cases');
    assert.equal(ui.getState().question, null);
  });

  it('after creating a case and starting compel, asks the first missing caption field', () => {
    const { ui } = session();
    ui.dispatch({ type: 'CREATE_CASE', fields: {} });
    ui.dispatch({ type: 'START_MOTION', typeId: 'compel', reliefSentence: '' });
    const state = ui.getState();
    assert.equal(state.view, 'question');
    assert.equal(state.question.id, 'plaintiff');
    assert.equal(state.question.kind, 'short');
  });

  it('skips fields already on the case and reaches preview when the checklist is complete', () => {
    const { ui, store } = session();
    const filled = {
      plaintiff: 'Jane Doe', defendant: 'John Roe', caseNumber: '2024-CP-23-01234',
      movingParty: 'Jane Doe', opposingParty: 'John Roe', counselName: 'Pat Lee',
      counselBarNumber: '12345', counselAddress: '1 Main St', counselEmail: 'pat@example.com',
      counselPhone: '864-555-0100', opposingCounselName: 'Alex Kim',
      discoveryVehicle: 'interrogatories', discoveryServedDate: '2026-01-06',
      discoveryResponseDueDate: '2026-02-05', oralConferenceHeld: true,
      conferenceDate: '2026-02-10', conferenceResult: 'no privilege log',
      requestedRelief: 'serve complete answers', notSeekingDayOfHearingResolution: true,
      servedPersons: 'Alex Kim', serviceMethod: 'email', certificateOfServiceDate: '2026-02-12',
    };
    ui.dispatch({ type: 'CREATE_CASE', fields: filled });
    ui.dispatch({ type: 'START_MOTION', typeId: 'compel', reliefSentence: 'Compel answers.' });
    const state = ui.getState();
    assert.equal(state.view, 'preview');
    assert.match(state.preview.title, /MOTION TO COMPEL/);
    assert.equal(store.getMotion('id-1', 'id-2').status, 'ready');
    assert.equal(state.deadlines.find((d) => d.id === 'file').date, '2026-02-05');
  });

  it('rejects a motion type that is not on the fixed list', () => {
    const { ui } = session();
    ui.dispatch({ type: 'CREATE_CASE', fields: { plaintiff: 'A' } });
    ui.dispatch({ type: 'START_MOTION', typeId: 'summary-judgment', reliefSentence: '' });
    assert.match(ui.getState().error, /Unknown motion type/);
    assert.equal(ui.getState().view, 'cases');
  });
});
