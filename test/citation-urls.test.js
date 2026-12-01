/**
 * Citation URL cleanup tests.
 * Run: node --test test/citation-urls.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { stripCitationTracking } from '../lib/citation-urls.js';

test('trims simple UTM-only queries from Markdown, image, angle, and delimited URLs', () => {
  const input = [
    '- [Docs](https://example.com/docs?utm_source=openai)',
    '- ![Photo](https://img.example.com/cat.png?utm_source=openai&utm_medium=image)',
    '- <https://example.com/angle?utm_source=openai>',
    '- Bare: https://example.com/bare?utm_source=openai end',
    '| https://example.com/table?utm_source=openai | note |',
  ].join('\n');
  const expected = [
    '- [Docs](https://example.com/docs)',
    '- ![Photo](https://img.example.com/cat.png)',
    '- <https://example.com/angle>',
    '- Bare: https://example.com/bare end',
    '| https://example.com/table | note |',
  ].join('\n');

  assert.strictEqual(stripCitationTracking(input), expected);
});

test('preserves fragments, path, and protocol after removing a simple UTM-only query', () => {
  const input = [
    '[Section](https://example.com/page?utm_source=openai#part?keep=1)',
    '<https://example.com/a/b?utm_source=openai&utm_medium=search#frag?x=1>',
    '[Encoded](https://example.com/a%20b/CaseSensitive?utm_source=openai)',
    '[Scheme](HTTPS://example.com/Path?utm_source=openai)',
  ].join('\n');
  const expected = [
    '[Section](https://example.com/page#part?keep=1)',
    '<https://example.com/a/b#frag?x=1>',
    '[Encoded](https://example.com/a%20b/CaseSensitive)',
    '[Scheme](HTTPS://example.com/Path)',
  ].join('\n');

  assert.strictEqual(stripCitationTracking(input), expected);
});

test('leaves mixed, non-UTM, signed, non-HTTP, fragment-only, and prose text byte-identical', () => {
  const input = [
    '[Mixed](https://example.com/x?utm_source=openai&gclid=abc)',
    '[Ref](https://example.com/x?ref=abc)',
    '[Signed](https://example.com/x?utm_source=openai&sig=deadbeef)',
    '<https://example.com/y?utm_source=openai&ref=1>',
    '<https://example.com/y?utm_source=%41>',
    '<https://example.com/y?utm_source=>',
    'https://example.com/z#utm_source=openai',
    'ftp://example.com/f?utm_source=openai',
    'Citation links often append utm_source=openai to URLs.',
    'The parameter "utm_source=openai" is only stripped inside HTTP(S) links.',
  ].join('\n');

  assert.strictEqual(stripCitationTracking(input), input);
});
