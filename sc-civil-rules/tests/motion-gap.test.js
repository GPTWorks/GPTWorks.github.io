'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { loadUmd } = require('./helpers/load-umd');

const MotionChecklists = loadUmd('motion-checklists.js');
const MotionGap = loadUmd('motion-gap.js');
const catalog = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'motion-checklists.json'), 'utf8'));
const compel = MotionChecklists.expandType(catalog, 'compel');

describe('MotionGap', () => {
  it('marks caption fields present from the case and asks only the next missing question', () => {
    const fields = { plaintiff: 'Jane Doe', defendant: 'John Roe', caseNumber: '2024-CP-23-1', movingParty: 'Jane Doe', opposingParty: 'John Roe' };
    const evaluated = MotionGap.evaluate(compel.items, fields, {});
    const plaintiff = evaluated.find((row) => row.id === 'plaintiff');
    assert.equal(plaintiff.status, 'present');
    assert.equal(plaintiff.source, 'case');
    const next = MotionGap.nextMissing(evaluated);
    assert.equal(next.id, 'counselName');
    assert.equal(next.item.kind, 'short');
  });

  it('uses an interview answer instead of an empty case field', () => {
    const evaluated = MotionGap.evaluate(
      compel.items,
      { plaintiff: '' },
      { plaintiff: { value: 'Jane Doe' } }
    );
    const plaintiff = evaluated.find((row) => row.id === 'plaintiff');
    assert.equal(plaintiff.status, 'present');
    assert.equal(plaintiff.source, 'prompt');
    assert.equal(plaintiff.value, 'Jane Doe');
  });

  it('keeps the motion in draft when the Greenville oral conference is answered no', () => {
    const answers = {};
    compel.items.forEach((item) => {
      answers[item.id] = { value: item.kind === 'yesno' ? true : 'x' };
    });
    answers.oralConferenceHeld = { value: false };
    const evaluated = MotionGap.evaluate(compel.items, {}, answers);
    assert.equal(evaluated.find((row) => row.id === 'oralConferenceHeld').status, 'present');
    assert.equal(MotionGap.motionStatus(evaluated), 'draft');
  });

  it('returns ready only when every required item is present and readyWhen passes', () => {
    const answers = {};
    compel.items.forEach((item) => {
      answers[item.id] = { value: item.kind === 'yesno' ? true : 'x' };
    });
    const evaluated = MotionGap.evaluate(compel.items, {}, answers);
    assert.equal(MotionGap.nextMissing(evaluated), null);
    assert.equal(MotionGap.motionStatus(evaluated), 'ready');
  });

  it('does not treat a body answer stored on the case as present for a new motion', () => {
    const fields = {
      plaintiff: 'Jane Doe',
      counselName: 'Pat Lee',
      consultedOpposing: true,
      oralConferenceHeld: true,
    };
    const evaluated = MotionGap.evaluate(compel.items, fields, {});
    assert.equal(evaluated.find((row) => row.id === 'plaintiff').status, 'present');
    assert.equal(evaluated.find((row) => row.id === 'counselName').status, 'present');
    assert.equal(evaluated.find((row) => row.id === 'oralConferenceHeld').status, 'missing');
    assert.equal(MotionGap.nextMissing(evaluated).id, 'defendant');
  });

  it('skips conference follow-up questions when the oral conference was not held', () => {
    const answers = { oralConferenceHeld: { value: false } };
    const evaluated = MotionGap.evaluate(compel.items, {}, answers);
    assert.equal(evaluated.find((row) => row.id === 'conferenceDate').status, 'present');
    assert.equal(evaluated.find((row) => row.id === 'conferenceResult').status, 'present');
    assert.equal(MotionGap.nextMissing(evaluated).id, 'plaintiff');
    assert.equal(MotionGap.motionStatus(evaluated), 'draft');
  });

  it('does not block preview on an optional missing hearing date', () => {
    const continuance = MotionChecklists.expandType(catalog, 'continuance');
    const answers = {};
    continuance.items.forEach((item) => {
      if (item.id === 'hearingDate') return;
      answers[item.id] = { value: item.kind === 'yesno' ? true : 'x' };
    });
    const evaluated = MotionGap.evaluate(continuance.items, {}, answers);
    assert.equal(evaluated.find((row) => row.id === 'hearingDate').status, 'missing');
    assert.equal(MotionGap.nextMissing(evaluated), null);
    assert.equal(MotionGap.motionStatus(evaluated), 'ready');
  });
});