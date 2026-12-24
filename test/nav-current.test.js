'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chooseCurrentSection } = require('../script.js');

const root = path.join(__dirname, '..');

describe('chooseCurrentSection', function () {
  it('returns null while the hero is the most visible region', function () {
    assert.equal(
      chooseCurrentSection(0.8, [
        { id: 'who', ratio: 0.2 },
        { id: 'team', ratio: 0 }
      ]),
      null
    );
  });

  it('returns the section with the highest intersection ratio', function () {
    assert.equal(
      chooseCurrentSection(0.1, [
        { id: 'who', ratio: 0.2 },
        { id: 'team', ratio: 0.7 },
        { id: 'research', ratio: 0.45 }
      ]),
      'team'
    );
  });

  it('lets a section win a tie with the hero, matching the previous spy rule', function () {
    assert.equal(
      chooseCurrentSection(0.45, [{ id: 'who', ratio: 0.45 }]),
      'who'
    );
  });

  it('can mark contact current so research does not stay highlighted at the bottom', function () {
    assert.equal(
      chooseCurrentSection(0, [
        { id: 'who', ratio: 0 },
        { id: 'team', ratio: 0 },
        { id: 'what', ratio: 0 },
        { id: 'research', ratio: 0.2 },
        { id: 'contact', ratio: 0.7 }
      ]),
      'contact'
    );
  });

  it('marks the last section current at the bottom even if an earlier section still has the higher ratio', function () {
    assert.equal(
      chooseCurrentSection(0, [
        { id: 'research', ratio: 0.33 },
        { id: 'contact', ratio: 0.11 }
      ], true),
      'contact'
    );
  });

  it('clears the highlight when no tracked section is visible', function () {
    assert.equal(
      chooseCurrentSection(0, [
        { id: 'who', ratio: 0 },
        { id: 'research', ratio: 0 },
        { id: 'contact', ratio: 0 }
      ]),
      null
    );
  });
});

describe('page wiring for the section spy', function () {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const script = fs.readFileSync(path.join(root, 'script.js'), 'utf8');

  it('observes every in-page nav link, including Work with us', function () {
    assert.match(html, /<nav class="nav" id="site-nav"/);
    assert.match(html, /<a class="btn btn-dark" href="#contact">/);
    assert.match(html, /id="contact"/);
    assert.match(script, /nav\.querySelectorAll\('a\[href\^="#"\]'\)/);
    assert.doesNotMatch(script, /a\[href\^="#"\]:not\(\.btn\)/);
    assert.match(script, /pageAtBottom/);
  });

  it('keeps local hash targets and assets resolvable', function () {
    const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
    for (const match of html.matchAll(/\bhref="#([^"]+)"/g)) {
      assert.ok(ids.has(match[1]), 'missing hash target #' + match[1]);
    }
    for (const match of html.matchAll(/\b(?:href|src)="((?!https?:|mailto:|#)[^"]+)"/g)) {
      const file = path.join(root, match[1]);
      assert.ok(fs.existsSync(file), 'missing local file ' + match[1]);
    }
  });
});
