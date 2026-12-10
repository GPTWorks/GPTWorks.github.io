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

  it('treats Christmas Eve, the day after Christmas, and the Friday after Thanksgiving as holidays', () => {
    assert.equal(MotionDeadlines.isNonBusiness(new Date(Date.UTC(2026, 10, 27))), true);
    assert.equal(MotionDeadlines.isNonBusiness(new Date(Date.UTC(2026, 11, 24))), true);
    assert.equal(MotionDeadlines.isNonBusiness(new Date(Date.UTC(2026, 11, 26))), true);
  });

  it('observes a Sunday Independence Day on Monday without moving the March 2026 pins', () => {
    assert.equal(MotionDeadlines.addPeriod('2026-03-02', { days: 10, countMethod: 'calendar' }), '2026-03-12');
    assert.equal(
      MotionDeadlines.addPeriod('2021-07-02', { days: 1, countMethod: 'calendar' }),
      '2021-07-06'
    );
  });

  it('observes a Saturday day-after-Christmas on Monday when Friday is already Christmas', () => {
    assert.equal(MotionDeadlines.isNonBusiness(new Date(Date.UTC(2026, 11, 28))), true);
    assert.equal(
      MotionDeadlines.addPeriod('2026-12-18', { days: 10, countMethod: 'calendar' }),
      '2026-12-29'
    );
  });

  it('observes Saturday New Year\'s Day on the previous Friday', () => {
    assert.equal(MotionDeadlines.isNonBusiness(new Date(Date.UTC(2021, 11, 31))), true);
    assert.equal(
      MotionDeadlines.addPeriod('2021-12-21', { days: 10, countMethod: 'calendar' }),
      '2022-01-03'
    );
  });
});
