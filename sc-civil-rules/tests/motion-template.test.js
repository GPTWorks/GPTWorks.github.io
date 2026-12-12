'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { loadUmd } = require('./helpers/load-umd');

const MotionCaption = loadUmd('motion-caption.js');
const MotionChecklists = loadUmd('motion-checklists.js');
const MotionTemplate = loadUmd('motion-template.js');
const catalog = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'motion-checklists.json'), 'utf8'));
const compel = MotionChecklists.expandType(catalog, 'compel');

const fields = {
  plaintiff: 'Jane Doe',
  defendant: 'John Roe',
  caseNumber: '2024-CP-23-01234',
  movingParty: 'Jane Doe',
  opposingParty: 'John Roe',
  counselName: 'Pat Lee',
  counselBarNumber: '12345',
  counselAddress: '1 Main St, Greenville, SC',
  counselEmail: 'pat@example.com',
  counselPhone: '864-555-0100',
  opposingCounselName: 'Alex Kim',
  discoveryVehicle: 'interrogatories',
  discoveryServedDate: '2026-01-06',
  discoveryResponseDueDate: '2026-02-05',
  oralConferenceHeld: true,
  conferenceDate: '2026-02-10',
  conferenceResult: 'no dates for a privilege log',
  requestedRelief: 'serve complete answers and a privilege log within fourteen days',
  notSeekingDayOfHearingResolution: true,
  servedPersons: 'Alex Kim, counsel for John Roe',
  serviceMethod: 'e-file and email',
  certificateOfServiceDate: '2026-02-12',
};

function answersFrom(record) {
  const answers = {};
  Object.keys(record).forEach((key) => {
    answers[key] = { value: record[key] };
  });
  return answers;
}

describe('MotionTemplate', () => {
  it('fills numbered paragraphs from the compel checklist without adding extra sentences', () => {
    const doc = MotionTemplate.build(compel, { fields: fields }, {
      typeId: 'compel',
      title: 'MOTION TO COMPEL',
      reliefSentence: 'Compel answers to the first set of interrogatories.',
      answers: answersFrom(fields),
    }, MotionCaption);
    assert.deepEqual(doc.captionLines[0], 'STATE OF SOUTH CAROLINA');
    assert.equal(doc.captionLines[1], 'COUNTY OF GREENVILLE');
    assert.equal(doc.caseNumber, '2024-CP-23-01234');
    assert.equal(doc.title, 'MOTION TO COMPEL');
    assert.equal(doc.intro, 'Compel answers to the first set of interrogatories.');
    assert.equal(doc.paragraphs[0].number, 1);
    assert.match(doc.paragraphs[0].text, /interrogatories/);
    assert.match(doc.paragraphs.map((p) => p.text).join('\n'), /orally or in person/);
    assert.match(doc.certificate, /Alex Kim/);
    assert.match(doc.certificate, /e-file and email/);
    assert.equal(doc.paragraphs.some((p) => /therefore, the Court should find/i.test(p.text)), false);
    assert.match(doc.paragraphs.map((p) => p.text).join('\n'), /January 6, 2026/);
    assert.equal(doc.paragraphs.some((p) => /2026-01-06/.test(p.text)), false);
  });

  it('does not describe a conference that was not held', () => {
    const noConference = Object.assign({}, fields, { oralConferenceHeld: false });
    const doc = MotionTemplate.build(compel, { fields: noConference }, {
      typeId: 'compel',
      title: 'MOTION TO COMPEL',
      reliefSentence: '',
      answers: answersFrom(noConference),
    }, MotionCaption);
    const body = doc.paragraphs.map((p) => p.text).join('\n');
    assert.match(body, /not conferred orally or in person/);
    assert.equal(/That conference took place/.test(body), false);
    assert.equal(/conference did not resolve/.test(body), false);
  });

  it('substitutes only {{field}} placeholders', () => {
    assert.equal(
      MotionTemplate.fillTemplate('Counsel for {{movingParty}} conferred.', { movingParty: 'Jane Doe' }),
      'Counsel for Jane Doe conferred.'
    );
  });

  it('omits the optional hearing-date sentence when the date is blank', () => {
    const continuance = MotionChecklists.expandType(catalog, 'continuance');
    const record = {
      plaintiff: 'Jane Doe',
      defendant: 'John Roe',
      caseNumber: '2024-CP-23-01234',
      movingParty: 'Jane Doe',
      opposingParty: 'John Roe',
      counselName: 'Pat Lee',
      counselBarNumber: '12345',
      counselAddress: '1 Main St, Greenville, SC',
      counselEmail: 'pat@example.com',
      counselPhone: '864-555-0100',
      opposingCounselName: 'Alex Kim',
      rosterType: 'jury trial',
      trialRosterPublishedDate: '2026-01-06',
      continuanceBasis: 'a medical procedure',
      consultedOpposing: true,
      copyToCajAndCoordinator: true,
      servedPersons: 'Alex Kim, counsel for John Roe',
      serviceMethod: 'e-file and email',
      certificateOfServiceDate: '2026-01-08',
    };
    const doc = MotionTemplate.build(continuance, { fields: record }, {
      typeId: 'continuance',
      title: continuance.titleTemplate,
      reliefSentence: '',
      answers: answersFrom(record),
    }, MotionCaption);
    const body = doc.paragraphs.map((p) => p.text).join('\n');
    assert.equal(/presently set for/.test(body), false);
    assert.match(body, /jury trial/);
  });

  it('prints the optional hearing-date sentence when the date is known', () => {
    const continuance = MotionChecklists.expandType(catalog, 'continuance');
    const record = {
      plaintiff: 'Jane Doe',
      defendant: 'John Roe',
      caseNumber: '2024-CP-23-01234',
      movingParty: 'Jane Doe',
      opposingParty: 'John Roe',
      counselName: 'Pat Lee',
      counselBarNumber: '12345',
      counselAddress: '1 Main St, Greenville, SC',
      counselEmail: 'pat@example.com',
      counselPhone: '864-555-0100',
      opposingCounselName: 'Alex Kim',
      rosterType: 'jury trial',
      trialRosterPublishedDate: '2026-01-06',
      hearingDate: '2026-01-15',
      continuanceBasis: 'a medical procedure',
      consultedOpposing: true,
      copyToCajAndCoordinator: true,
      servedPersons: 'Alex Kim, counsel for John Roe',
      serviceMethod: 'e-file and email',
      certificateOfServiceDate: '2026-01-08',
    };
    const doc = MotionTemplate.build(continuance, { fields: record }, {
      typeId: 'continuance',
      title: continuance.titleTemplate,
      reliefSentence: '',
      answers: answersFrom(record),
    }, MotionCaption);
    const body = doc.paragraphs.map((p) => p.text).join('\n');
    assert.match(body, /presently set for January 15, 2026/);
  });
});