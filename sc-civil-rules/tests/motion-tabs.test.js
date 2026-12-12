'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const readers = ['index.html', 'elements.html', 'greenville.html', 'landlord-tenant-act.html', 'court-forms.html'];

describe('Motion tool tab', () => {
  it('adds a sixth Motion tool link on every existing page without loading motion scripts on the readers', () => {
    readers.forEach((file) => {
      const html = fs.readFileSync(path.join(root, file), 'utf8');
      assert.match(html, /<a href="motion-tool.html">Motion tool<\/a>/);
      assert.equal(html.includes('motion-tool.js'), false);
      assert.equal(html.includes('motion-store.js'), false);
    });
    const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    assert.match(index, /<script src="app.js" defer><\/script>/);
  });

  it('gives the new page its own title and does not load app.js', () => {
    const html = fs.readFileSync(path.join(root, 'motion-tool.html'), 'utf8');
    assert.match(html, /<title>Motion tool · Greenville Common Pleas<\/title>/);
    assert.equal(html.includes('app.js'), false);
    assert.match(html, /motion-tool.js/);
    assert.match(html, /jspdf@2\.5\.2/);
    assert.match(html, /aria-current="page">Motion tool</);
  });
});
