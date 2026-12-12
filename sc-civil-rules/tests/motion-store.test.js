'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { loadUmd } = require('./helpers/load-umd');
const { memoryStorage, throwingStorage } = require('./helpers/memory-storage');

const MotionStore = loadUmd('motion-store.js');

function store(overrides) {
  let n = 0;
  return MotionStore.createMotionStore({
    storage: memoryStorage(),
    now: () => '2026-12-10T12:00:00.000Z',
    id: () => 'id-' + (++n),
    ...overrides,
  });
}

describe('MotionStore', () => {
  it('uses the same local-only pattern as Saved research with its own key', () => {
    assert.equal(MotionStore.STORE_KEY, 'sc-motion-cases-v1');
  });

  it('starts empty with no active case', () => {
    const api = store();
    // Node 22 deepStrictEqual rejects arrays created inside vm.runInNewContext (cross-realm).
    assert.deepEqual([...api.listCases()], []);
    assert.equal(api.getActiveCase(), null);
  });

  it('creates a case, makes it active, and seeds structured fields only', () => {
    const api = store();
    const created = api.createCase({ plaintiff: 'Jane Doe', defendant: 'John Roe', caseNumber: '2024-CP-23-01234' });
    assert.equal(created.id, 'id-1');
    assert.equal(api.getActiveCase().id, 'id-1');
    assert.equal(created.fields.plaintiff, 'Jane Doe');
    assert.equal(created.fields.caseNumber, '2024-CP-23-01234');
    assert.equal(created.fields.oralConferenceHeld, null);
    assert.equal(created.fields.counselEmail, '');
    assert.equal('notes' in created.fields, false);
    assert.deepEqual([...created.motions], []);
  });

  it('switches the active case without deleting the other', () => {
    const api = store();
    api.createCase({ plaintiff: 'A' });
    api.createCase({ plaintiff: 'B' });
    assert.equal(api.getActiveCase().fields.plaintiff, 'B');
    api.setActiveCase('id-1');
    assert.equal(api.getActiveCase().fields.plaintiff, 'A');
    assert.equal(api.listCases().length, 2);
  });

  it('updates structured fields on a case and bumps updated', () => {
    const times = ['2026-12-10T12:00:00.000Z', '2026-12-10T13:00:00.000Z'];
    let i = 0;
    const api = store({ now: () => times[i++] || times[1] });
    api.createCase({ plaintiff: 'A' });
    const updated = api.updateCaseFields('id-1', { plaintiff: 'A LLC', movingParty: 'A LLC' });
    assert.equal(updated.fields.plaintiff, 'A LLC');
    assert.equal(updated.fields.movingParty, 'A LLC');
    assert.equal(updated.updated, '2026-12-10T13:00:00.000Z');
  });

  it('throws the Saved-research-style message when storage is blocked', () => {
    const api = store({ storage: throwingStorage() });
    assert.throws(
      () => api.createCase({ plaintiff: 'A' }),
      /Your browser blocked saving \(storage full or private mode\)\. Download or copy the motion instead\./
    );
  });

  it('ignores a corrupted stored value and starts fresh', () => {
    const storage = memoryStorage();
    storage.setItem(MotionStore.STORE_KEY, '{not json');
    const api = store({ storage });
    assert.deepEqual([...api.listCases()], []);
  });
});

describe('motions under a case', () => {
  it('keeps two motions on the same case without overwriting', () => {
    const api = store();
    api.createCase({ plaintiff: 'A' });
    const first = api.createMotion('id-1', { typeId: 'compel', title: 'Motion to Compel', status: 'draft' });
    const second = api.createMotion('id-1', { typeId: 'continuance', title: 'Motion for Continuance', status: 'draft' });
    assert.equal(first.id, 'id-2');
    assert.equal(second.id, 'id-3');
    const listed = api.listMotions('id-1');
    assert.equal(listed.length, 2);
    assert.equal(listed[0].title, 'Motion for Continuance');
    assert.equal(listed[1].title, 'Motion to Compel');
    assert.equal(api.getMotion('id-1', first.id).typeId, 'compel');
  });

  it('records date, title, and status for the case list', () => {
    const api = store();
    api.createCase({ plaintiff: 'A' });
    const motion = api.createMotion('id-1', {
      typeId: 'rule-59e-52b',
      title: 'Motion to Alter or Amend',
      reliefSentence: 'Alter the order entered March 1, 2026.',
      status: 'draft',
    });
    assert.equal(motion.created, '2026-12-10T12:00:00.000Z');
    assert.equal(motion.title, 'Motion to Alter or Amend');
    assert.equal(motion.status, 'draft');
    assert.equal(motion.reliefSentence, 'Alter the order entered March 1, 2026.');
    assert.equal(motion.intendedFileDate, '');
    api.updateMotion('id-1', motion.id, { intendedFileDate: '2026-03-12' });
    assert.equal(api.getMotion('id-1', motion.id).intendedFileDate, '2026-03-12');
  });
});