'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

describe('member website links', function () {
  it('does not send Andreas Website to the disconnected custom domain', function () {
    assert.doesNotMatch(html, /https:\/\/(?:www\.)?andreasharnindito\.com\/?/);
  });

  it('points Andreas Website at the live Wix site', function () {
    assert.match(
      html,
      /<a href="https:\/\/andreasharnindito\.wixsite\.com\/mysite" target="_blank" rel="noopener" aria-label="Andreas Harnindito’s website">/
    );
  });
});
