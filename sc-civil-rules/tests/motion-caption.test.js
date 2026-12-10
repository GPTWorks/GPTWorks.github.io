'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { loadUmd } = require('./helpers/load-umd');

const MotionCaption = loadUmd('motion-caption.js');

describe('MotionCaption', () => {
  it('returns the four Greenville Common Pleas caption lines in order', () => {
    // Node 22 deepStrictEqual rejects arrays created inside vm.runInNewContext (cross-realm).
    assert.deepEqual([...MotionCaption.captionLines()], [
      'STATE OF SOUTH CAROLINA',
      'COUNTY OF GREENVILLE',
      'COURT OF COMMON PLEAS',
      'THIRTEENTH JUDICIAL CIRCUIT',
    ]);
  });

  it('freezes the caption object so a caller cannot switch county', () => {
    assert.equal(Object.isFrozen(MotionCaption.GREENVILLE_CAPTION), true);
    assert.throws(() => {
      MotionCaption.GREENVILLE_CAPTION.county = 'COUNTY OF PICKENS';
    }, TypeError);
    assert.equal(MotionCaption.GREENVILLE_CAPTION.county, 'COUNTY OF GREENVILLE');
  });

  it('exposes the two right-hand court lines used on the caption block', () => {
    assert.equal(MotionCaption.courtLine(), 'IN THE COURT OF COMMON PLEAS');
    assert.equal(MotionCaption.circuitLine(), 'THIRTEENTH JUDICIAL CIRCUIT');
  });
});