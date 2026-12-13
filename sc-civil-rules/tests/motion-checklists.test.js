'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { loadUmd } = require('./helpers/load-umd');

const MotionChecklists = loadUmd('motion-checklists.js');
const jsonPath = path.resolve(__dirname, '..', 'motion-checklists.json');

describe('MotionChecklists', () => {
  it('loads five fixed motion types and expands compel with caption and certificate items', () => {
    const catalog = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    MotionChecklists.validate(catalog);
    // Node 22 deepStrictEqual rejects arrays created inside vm.runInNewContext (cross-realm).
    assert.deepEqual([...MotionChecklists.TYPE_IDS], [
      'rule-59e-52b', 'compel', 'leave-to-amend', 'continuance', 'protective-redaction',
    ]);
    const compel = MotionChecklists.expandType(catalog, 'compel');
    assert.equal(compel.label, 'Compel');
    assert.equal(compel.titleTemplate, 'MOTION TO COMPEL');
    const ids = compel.items.map((item) => item.id);
    assert.equal(ids.includes('plaintiff'), true);
    assert.equal(ids.includes('oralConferenceHeld'), true);
    assert.equal(ids.includes('certificateOfServiceDate'), true);
    assert.equal(ids.includes('notSeekingDayOfHearingResolution'), true);
    const oral = compel.items.find((item) => item.id === 'oralConferenceHeld');
    assert.equal(oral.kind, 'yesno');
    assert.equal(oral.readyWhen.equals, true);
    assert.match(oral.paragraphWhenTrue, /orally or in person/);
  });

  it('rejects an unknown type id instead of searching for a rule', () => {
    const catalog = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    assert.throws(() => MotionChecklists.expandType(catalog, 'summary-judgment'), /Unknown motion type/);
  });
});
