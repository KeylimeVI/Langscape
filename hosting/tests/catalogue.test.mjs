import assert from 'node:assert/strict';
import test from 'node:test';
import { catalogue } from '../catalogue.mjs';

const site = {
  slug: 'test-vault', url: 'https://vault.example.org/', title: 'Test', description: 'A & B',
  tags: ['ɲ + #'], updated: Date.UTC(2026, 0, 2), starCount: 7,
};

test('renders a standalone accessible Langscape Catalogue page with tags, stars, sort controls and optional reporting', () => {
  const html = catalogue([site], { contact: 'abuse+test@example.org' });
  assert.match(html, /<title>Langscape Catalogue<\/title>/);
  assert.match(html, /<form role="search" action="\/catalogue" method="get">/);
  assert.match(html, /<label [^>]*for="query">/);
  assert.match(html, /href="https:\/\/vault.example.org\/" rel="ugc noreferrer"/);
  assert.match(html, /A &amp; B/);
  assert.match(html, /href="\/catalogue\?q=%C9%B2\+%2B\+%23"/);
  assert.match(html, /class="sort-tab active" href="\/catalogue" aria-current="true">Top<\/a>/);
  assert.match(html, /class="sort-tab" href="\/catalogue\?sort=newest">Newest<\/a>/);
  assert.match(html, /data-star-slug="test-vault" data-auth-required="1"/);
  assert.match(html, /<span class="star-count">7<\/span>/);
  assert.doesNotMatch(html, /Featured folders|<script|@import|<link|<nav/);
  assert.match(html, /<time datetime="2026-01-02T00:00:00.000Z">Updated 2 Jan 2026<\/time>/);
  assert.match(html, /href="mailto:abuse\+test@example.org\?subject=[^"]*test-vault"/);
  assert.doesNotMatch(catalogue([{ ...site, tags: [] }]), /mailto:|class="tags"|Featured folders/);
  // House Atreides theme & charcoal-ash haze/dust background parity
  assert.match(html, /#050607/);
  assert.match(html, /#1a3129/);
  assert.match(html, /#c4b08b/);
  assert.match(html, /class="sand-haze"/);
  assert.match(html, /class="sand-drift"/);
  assert.match(html, /at-sand-veil-a/);
  assert.match(html, /at-dust-grains/);
  assert.match(html, /at-orbit-fx/);
  assert.doesNotMatch(html, /#f8f5eb|#7a342c|122,\s*52,\s*44/i);
});

test('renders validated banner images, sort persistence, viewer sign-in state, and nonce-protected star script', () => {
  const html = catalogue([
    { ...site, bannerUrl: '/api/catalogue/banner/test-vault?v=abc123', starred: true },
    { ...site, slug: 'own-vault', bannerUrl: 'https://evil.example/img.png', isOwn: true, starCount: 2 },
  ], {
    sort: 'newest',
    viewer: { id: 'acct_1', displayName: 'Paul' },
    nonce: 'nonce_12345678',
  });
  assert.match(html, /<img src="\/api\/catalogue\/banner\/test-vault\?v=abc123"/);
  assert.doesNotMatch(html, /evil\.example/);
  assert.match(html, /<input type="hidden" name="sort" value="newest">/);
  assert.match(html, /class="sort-tab active" href="\/catalogue\?sort=newest" aria-current="true">Newest<\/a>/);
  assert.match(html, /class="viewer-pill"[^>]*>Paul<\/span>/);
  assert.match(html, /data-star-slug="test-vault" data-starred="1" aria-pressed="true"/);
  assert.match(html, /class="star-btn is-own" disabled[^>]*title="You cannot star your own listing"/);
  assert.match(html, /<script nonce="nonce_12345678">/);
});

test('keeps the server-filtered results and query when navigating, and resets page on new searches', () => {
  const html = catalogue([site], { query: 'a & b', page: 2, more: true });
  assert.match(html, /value="a &amp; b"/);
  assert.match(html, /<article>/);
  assert.match(html, /rel="prev" href="\/catalogue\?q=a\+%26\+b&amp;page=1"/);
  assert.match(html, /rel="next" href="\/catalogue\?q=a\+%26\+b&amp;page=3"/);
  assert.match(html, /href="\/catalogue">All vaults<\/a>/);
  assert.doesNotMatch(html, /name="page"/);
  const first = catalogue([site], { page: 1, more: true });
  assert.doesNotMatch(first, /rel="prev"/);
  assert.match(first, /href="\/catalogue\?page=2"/);
});

test('distinguishes an empty catalogue from no matches and an empty later page', () => {
  const empty = catalogue([]);
  assert.match(empty, /No vaults are listed yet/);
  assert.match(empty, /<summary>For publishers/);
  assert.doesNotMatch(empty, /<article>/);
  assert.match(catalogue([], { query: 'other' }), /No matches/);
  const later = catalogue([], { page: 3 });
  assert.match(later, /No more vaults/);
  assert.match(later, /rel="prev"/);
  assert.doesNotMatch(later, /rel="next"/);
});

test('escapes all untrusted text and rejects contact or subject header injection', () => {
  const attack = '"><script>alert(1)</script><img src=x>';
  const input = { ...site, title: attack, description: attack, tags: [attack],
    bannerUrl: attack, slug: 'x%0d%0aBcc:elsewhere', updated: NaN };
  const html = catalogue([input], { query: attack, page: attack, more: true, contact: 'a@example.org' });
  assert.doesNotMatch(html, /<script|<img|mailto:|<time/);
  assert.match(html, /&quot;&gt;&lt;script&gt;/);
  assert.doesNotMatch(catalogue([site], { contact: 'a@example.org?bcc=x@example.org' }), /mailto:/);
});

test('refuses active and deceptive URL schemes but supports local previews', () => {
  for (const url of ['javascript:alert(1)', 'data:text/html,x', '//example.org', 'https://trusted@evil.example', 'http://localhost.evil.org']) {
    const html = catalogue([{ ...site, url }]);
    assert.doesNotMatch(html, /rel="ugc/);
    assert.match(html, /<h3><bdi>Test<\/bdi><\/h3>/);
  }
  const html = catalogue([{ ...site, url: 'http://localhost:8080/?a=1&b=2' }]);
  assert.match(html, /href="http:\/\/localhost:8080\/\?a=1&amp;b=2"/);
});
