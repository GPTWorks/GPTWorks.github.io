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
  it('shows Rule 59(e) as 10 calendar days and does not turn the order date into a due date', () => {
    const type = MotionChecklists.expandType(catalog, 'rule-59e-52b');
    const result = MotionDeadlines.compute(type.deadlines, { orderReceivedDate: '2026-03-02' });
    const file = result.find((row) => row.id === 'file');
    assert.equal(file.days, 10);
    assert.equal(file.countMethod, 'calendar');
    assert.equal(file.requirement, '10 calendar days.');
    assert.equal(file.date, null);
    assert.match(file.note, /date you will file/);
    const serve = result.find((row) => row.id === 'serve');
    assert.equal(serve.requirement, 'Same day as filing.');
    assert.equal(serve.date, null);
  });

  it('calculates file, serve, and reply from the date the user will file', () => {
    const type = MotionChecklists.expandType(catalog, 'rule-59e-52b');
    const result = MotionDeadlines.compute(type.deadlines, { intendedFileDate: '2026-03-02' });
    const file = result.find((row) => row.id === 'file');
    assert.equal(file.requirement, '10 calendar days.');
    assert.equal(file.date, '2026-03-02');
    const serve = result.find((row) => row.id === 'serve');
    assert.equal(serve.date, '2026-03-02');
    const reply = result.find((row) => row.id === 'reply');
    assert.equal(reply.requirement, '5 days, skipping weekends and holidays.');
    assert.equal(reply.date, '2026-03-09');
  });

  it('rolls the date they will file when that date is a Saturday', () => {
    const type = MotionChecklists.expandType(catalog, 'compel');
    const result = MotionDeadlines.compute(type.deadlines, { intendedFileDate: '2026-03-07' });
    assert.equal(result.find((row) => row.id === 'file').date, '2026-03-09');
    assert.equal(result.find((row) => row.id === 'serve').date, '2026-03-09');
    assert.equal(result.find((row) => row.id === 'reply').date, '2026-03-16');
  });

  it('rolls a last day that falls on Saturday', () => {
    assert.equal(
      MotionDeadlines.addPeriod('2026-03-06', { days: 1, countMethod: 'calendar' }),
      '2026-03-09'
    );
  });

  it('excludes weekend days when counting a 5-day reply from the file date', () => {
    const type = MotionChecklists.expandType(catalog, 'compel');
    const result = MotionDeadlines.compute(type.deadlines, { intendedFileDate: '2026-03-18' });
    const reply = result.find((row) => row.id === 'reply');
    assert.equal(reply.date, '2026-03-25');
  });

  it('leaves calculated dates empty until the user enters a file date', () => {
    const type = MotionChecklists.expandType(catalog, 'compel');
    const result = MotionDeadlines.compute(type.deadlines, {});
    const file = result.find((row) => row.id === 'file');
    assert.equal(file.requirement, '0 calendar days.');
    assert.equal(file.date, null);
    const reply = result.find((row) => row.id === 'reply');
    assert.equal(reply.date, null);
    assert.match(reply.note, /date you will file/);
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
