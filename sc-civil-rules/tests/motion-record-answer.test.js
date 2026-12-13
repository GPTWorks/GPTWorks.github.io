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
const catalog = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'motion-checklists.json'), 'utf8'));
const compel = MotionChecklists.expandType(catalog, 'compel');

describe('MotionRecordAnswer', () => {
  it('stores the answer on both the case field and the motion, then returns the next missing item', () => {
    const api = MotionStore.createMotionStore({
      storage: memoryStorage(),
      now: () => '2026-12-10T12:00:00.000Z',
      id: (() => { let n = 0; return () => 'id-' + (++n); })(),
    });
    api.createCase({ plaintiff: 'Jane Doe' });
    api.createMotion('id-1', { typeId: 'compel', title: 'MOTION TO COMPEL', answers: {} });
    const item = compel.items.find((row) => row.id === 'defendant');
    const result = MotionRecordAnswer.applyAnswer(api, {
      caseId: 'id-1',
      motionId: 'id-2',
      checklist: compel,
      item,
      value: 'John Roe',
      Gap: MotionGap,
    });
    assert.equal(result.caseRecord.fields.defendant, 'John Roe');
    assert.equal(result.motion.answers.defendant.value, 'John Roe');
    assert.equal(result.next.id, 'caseNumber');
    assert.equal(result.motion.status, 'draft');
  });
});