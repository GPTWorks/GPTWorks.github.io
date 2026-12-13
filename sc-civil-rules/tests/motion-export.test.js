'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { loadUmd } = require('./helpers/load-umd');
const MotionExport = loadUmd('motion-export.js');

const doc = {
  captionLines: ['STATE OF SOUTH CAROLINA', 'COUNTY OF GREENVILLE', 'COURT OF COMMON PLEAS', 'THIRTEENTH JUDICIAL CIRCUIT'],
  rightCourtLines: ['IN THE COURT OF COMMON PLEAS', 'THIRTEENTH JUDICIAL CIRCUIT'],
  partiesBlock: { plaintiff: 'Jane Doe', defendant: 'John Roe' },
  caseNumber: '2024-CP-23-01234',
  title: 'MOTION TO COMPEL',
  intro: 'Compel answers to the first set of interrogatories.',
  paragraphs: [{ number: 1, text: 'On January 6, 2026, Jane Doe served interrogatories on John Roe.' }],
  certificate: 'CERTIFICATE OF SERVICE\n\nI certify that on February 12, 2026 I served this motion on Alex Kim, counsel for John Roe by e-file and email.',
  signatureBlock: 'Respectfully submitted,\n\nPat Lee',
};

describe('MotionExport', () => {
  it('writes markdown a person can open in Word', () => {
    const md = MotionExport.toMarkdown(doc);
    assert.match(md, /\*\*STATE OF SOUTH CAROLINA\*\*/);
    assert.match(md, /C\.A\. No\. 2024-CP-23-01234/);
    assert.match(md, /## MOTION TO COMPEL/);
    assert.match(md, /1\. On January 6, 2026/);
    assert.match(md, /CERTIFICATE OF SERVICE/);
  });

  it('writes plain text with the same body and a safe filename', () => {
    const txt = MotionExport.toPlainText(doc);
    assert.match(txt, /STATE OF SOUTH CAROLINA/);
    assert.match(txt, /1\. On January 6, 2026/);
    assert.equal(MotionExport.filename(doc, 'md'), '2024-CP-23-01234-motion-to-compel.md');
    assert.equal(MotionExport.filename(doc, 'txt'), '2024-CP-23-01234-motion-to-compel.txt');
    assert.equal(MotionExport.filename(doc, 'pdf'), '2024-CP-23-01234-motion-to-compel.pdf');
  });
});