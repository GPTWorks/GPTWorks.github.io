'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { loadUmd } = require('./helpers/load-umd');

const MotionChecklists = loadUmd('motion-checklists.js');
const MotionDeadlines = loadUmd('motion-deadlines.js');
const catalog = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'motion-checklists.json'), 'utf8'));

describe('MotionDeadlines', () => {
  it('computes a 10-day Rule 59(e) filing date from receipt of the order', () => {
    const type = MotionChecklists.expandType(catalog, 'rule-59e-52b');
    const result = MotionDeadlines.compute(type.deadlines, { orderReceivedDate: '2026-03-02' });
    const file = result.find((row) => row.id === 'file');
    assert.equal(file.date, '2026-03-12');
    const serve = result.find((row) => row.id === 'serve');
    assert.equal(serve.date, '2026-03-12');
  });

  it('rolls a last day that falls on Saturday', () => {
    assert.equal(
      MotionDeadlines.addPeriod('2026-03-06', { days: 1, countMethod: 'calendar' }),
      '2026-03-09'
    );
  });

  it('excludes weekend days when counting a 5-day reply', () => {
    const type = MotionChecklists.expandType(catalog, 'compel');
    const result = MotionDeadlines.compute(type.deadlines, { oppositionServedDate: '2026-03-18' });
    const reply = result.find((row) => row.id === 'reply');
    assert.equal(reply.date, '2026-03-25');
  });

  it('leaves a deadline empty until the source date is in the case record', () => {
    const type = MotionChecklists.expandType(catalog, 'compel');
    const result = MotionDeadlines.compute(type.deadlines, {});
    const reply = result.find((row) => row.id === 'reply');
    assert.equal(reply.date, null);
    assert.match(reply.note, /oppositionServedDate/);
  });
});
