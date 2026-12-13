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

  it('skips caption and counsel already on the case, not a prior motion body answer', () => {
    const { ui, store } = session();
    const caption = {
      plaintiff: 'Jane Doe', defendant: 'John Roe', caseNumber: '2024-CP-23-01234',
      movingParty: 'Jane Doe', opposingParty: 'John Roe', counselName: 'Pat Lee',
      counselBarNumber: '12345', counselAddress: '1 Main St', counselEmail: 'pat@example.com',
      counselPhone: '864-555-0100', opposingCounselName: 'Alex Kim',
      discoveryResponseDueDate: '2026-02-05',
    };
    ui.dispatch({ type: 'CREATE_CASE', fields: caption });
    ui.dispatch({ type: 'START_MOTION', typeId: 'compel', reliefSentence: 'Compel answers.' });
    let state = ui.getState();
    assert.equal(state.view, 'question');
    assert.equal(state.question.id, 'servedPersons');

    const answers = {
      discoveryVehicle: { value: 'interrogatories' },
      discoveryServedDate: { value: '2026-01-06' },
      discoveryResponseDueDate: { value: '2026-02-05' },
      oralConferenceHeld: { value: true },
      conferenceDate: { value: '2026-02-10' },
      conferenceResult: { value: 'no privilege log' },
      requestedRelief: { value: 'serve complete answers' },
      notSeekingDayOfHearingResolution: { value: true },
      servedPersons: { value: 'Alex Kim' },
      serviceMethod: { value: 'email' },
      certificateOfServiceDate: { value: '2026-02-12' },
    };
    store.updateMotion('id-1', 'id-2', { answers: answers, status: 'ready' });
    ui.dispatch({ type: 'SELECT_MOTION', motionId: 'id-2' });
    state = ui.getState();
    assert.equal(state.view, 'preview');
    assert.match(state.preview.title, /MOTION TO COMPEL/);
    assert.equal(store.getMotion('id-1', 'id-2').status, 'ready');
    assert.equal(state.deadlines.find((d) => d.id === 'file').requirement, '0 calendar days.');
    assert.equal(state.deadlines.find((d) => d.id === 'file').date, null);
    ui.dispatch({ type: 'SET_INTENDED_FILE_DATE', date: '2026-02-05' });
    state = ui.getState();
    assert.equal(state.intendedFileDate, '2026-02-05');
    assert.equal(state.deadlines.find((d) => d.id === 'file').date, '2026-02-05');
    assert.equal(state.deadlines.find((d) => d.id === 'serve').date, '2026-02-05');
    assert.equal(store.getMotion('id-1', 'id-2').intendedFileDate, '2026-02-05');
  });

  it('keeps the file date on the motion, not as a case-wide due date', () => {
    const { ui, store } = session();
    ui.dispatch({ type: 'CREATE_CASE', fields: { plaintiff: 'Ada' } });
    ui.dispatch({ type: 'START_MOTION', typeId: 'rule-59e-52b', reliefSentence: '' });
    ui.dispatch({ type: 'SET_INTENDED_FILE_DATE', date: '2026-03-12' });
    assert.equal(ui.getState().deadlines.find((d) => d.id === 'file').requirement, '10 calendar days.');
    assert.equal(ui.getState().deadlines.find((d) => d.id === 'file').date, '2026-03-12');
    assert.equal(store.getMotion('id-1', ui.getState().activeMotionId).intendedFileDate, '2026-03-12');
    assert.equal(store.getCase('id-1').fields.orderReceivedDate, '');
  });

  it('rejects a motion type that is not on the fixed list', () => {
    const { ui } = session();
    ui.dispatch({ type: 'CREATE_CASE', fields: { plaintiff: 'A' } });
    ui.dispatch({ type: 'START_MOTION', typeId: 'summary-judgment', reliefSentence: '' });
    assert.match(ui.getState().error, /Unknown motion type/);
    assert.equal(ui.getState().view, 'cases');
  });

  it('clears the checklist and deadlines when a case switch leaves the question', () => {
    const { ui } = session();
    ui.dispatch({ type: 'CREATE_CASE', fields: { plaintiff: 'Ada' } });
    const firstId = ui.getState().activeCaseId;
    ui.dispatch({ type: 'START_MOTION', typeId: 'compel', reliefSentence: '' });
    assert.equal(ui.getState().view, 'question');
    assert.ok(ui.getState().evaluated.length > 0);
    assert.ok(ui.getState().deadlines.length > 0);
    ui.dispatch({ type: 'MARK_EXPORTED' });
    assert.equal(ui.getState().notice, 'PDF saved on this device.');

    ui.dispatch({ type: 'SELECT_CASE', caseId: firstId });
    const selected = ui.getState();
    assert.equal(selected.view, 'cases');
    assert.ok(Array.isArray(selected.evaluated));
    assert.equal(selected.evaluated.length, 0);
    assert.ok(Array.isArray(selected.deadlines));
    assert.equal(selected.deadlines.length, 0);
    assert.equal(selected.question, null);
    assert.equal(selected.preview, null);
    assert.equal(selected.notice, '');

    ui.dispatch({ type: 'START_MOTION', typeId: 'compel', reliefSentence: '' });
    assert.equal(ui.getState().view, 'question');
    assert.ok(ui.getState().evaluated.length > 0);
    ui.dispatch({ type: 'CREATE_CASE', fields: { plaintiff: 'Bea', defendant: 'Cy', caseNumber: '2026-CP-23-00002' } });
    const created = ui.getState();
    assert.equal(created.view, 'cases');
    assert.notEqual(created.activeCaseId, firstId);
    assert.ok(Array.isArray(created.evaluated));
    assert.equal(created.evaluated.length, 0);
    assert.ok(Array.isArray(created.deadlines));
    assert.equal(created.deadlines.length, 0);
    assert.equal(created.question, null);
    assert.equal(created.preview, null);
  });

  it('clears the checklist and deadlines when the motion type is unknown', () => {
    const { ui } = session();
    ui.dispatch({ type: 'CREATE_CASE', fields: { plaintiff: 'Ada' } });
    ui.dispatch({ type: 'START_MOTION', typeId: 'compel', reliefSentence: '' });
    assert.equal(ui.getState().view, 'question');
    assert.ok(ui.getState().evaluated.length > 0);
    assert.ok(ui.getState().deadlines.length > 0);

    ui.dispatch({ type: 'START_MOTION', typeId: 'summary-judgment', reliefSentence: '' });
    const state = ui.getState();
    assert.match(state.error, /Unknown motion type/);
    assert.equal(state.view, 'cases');
    assert.ok(Array.isArray(state.evaluated));
    assert.equal(state.evaluated.length, 0);
    assert.ok(Array.isArray(state.deadlines));
    assert.equal(state.deadlines.length, 0);
    assert.equal(state.question, null);
    assert.equal(state.preview, null);
  });
});
