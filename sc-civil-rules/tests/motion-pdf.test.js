'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { loadUmd } = require('./helpers/load-umd');
const MotionPdf = loadUmd('motion-pdf.js');

describe('MotionPdf', () => {
  it('writes each printable line through jsPDF and saves the filename', () => {
    const calls = [];
    function FakeJsPDF() {
      return {
        setFont: function (name, style) { calls.push(['setFont', name, style]); },
        setFontSize: function (size) { calls.push(['setFontSize', size]); },
        splitTextToSize: function (text) { return [text]; },
        text: function (text, x, y) { calls.push(['text', text, x, y]); },
        addPage: function () { calls.push(['addPage']); },
        save: function (name) { calls.push(['save', name]); },
      };
    }
    MotionPdf.download(
      { filename: '2024-CP-23-01234-motion-to-compel.pdf', lines: ['STATE OF SOUTH CAROLINA', 'MOTION TO COMPEL'] },
      FakeJsPDF
    );
    assert.deepEqual(calls[0], ['setFont', 'times', 'normal']);
    assert.deepEqual(calls[1], ['setFontSize', 12]);
    assert.equal(calls.some((c) => c[0] === 'text' && c[1] === 'STATE OF SOUTH CAROLINA'), true);
    assert.equal(calls.some((c) => c[0] === 'text' && c[1] === 'MOTION TO COMPEL'), true);
    assert.deepEqual(calls[calls.length - 1], ['save', '2024-CP-23-01234-motion-to-compel.pdf']);
  });
});