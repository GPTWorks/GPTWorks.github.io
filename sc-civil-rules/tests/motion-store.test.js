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