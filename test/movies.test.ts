import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import {
  addSeen,
  fieldText,
  isFilter,
  isVisible,
  parseMovies,
  parseSeenList,
  removeSeen,
  serializeSeenList,
} from '../src/movies.ts';

const mockRecords = readFileSync(
  new URL('../data/mock/imdb_top250_movies.json', import.meta.url),
  'utf8',
);

describe('parseMovies', () => {
  it('parses the JSON string APIfy sends and keeps records as sent, in order', () => {
    const records = [
      { rank: '2.', rating: '9.2', title: 'The Godfather (1972)', votes: '1' },
      { rank: '1.', rating: '9.3', title: 'The Shawshank Redemption (1994)', votes: '1' },
    ];
    assert.deepEqual(parseMovies(JSON.stringify(records)), records);
  });

  it('accepts an already parsed array', () => {
    assert.deepEqual(parseMovies([{ rank: 3 }]), [{ rank: 3 }]);
  });

  it('rejects a payload that is not a list', () => {
    assert.throws(() => parseMovies('{"error":"not found"}'));
  });

  it('reads the sample data in data/mock', () => {
    const movies = parseMovies(mockRecords);
    assert.equal(movies.length, 25);
    assert.equal(movies[0]?.rank, '1.');
    assert.ok(movies.every((m) => typeof m.title === 'string' && typeof m.rating === 'string'));
  });
});

describe('fieldText', () => {
  it('shows values as text and missing ones as empty, like Handlebars', () => {
    assert.equal(fieldText('1.'), '1.');
    assert.equal(fieldText(9.1), '9.1');
    assert.equal(fieldText(undefined), '');
    assert.equal(fieldText(null), '');
  });
});

describe('seen list in stash.js format', () => {
  const titles = ["It's a Wonderful Life (1946)", 'Back\\slash', 'Amélie (2001)'];
  const stored = "['It\\'s a Wonderful Life (1946)','Back\\\\slash','Amélie (2001)']";

  it('writes the list the way stash.js did', () => {
    assert.equal(serializeSeenList(titles), stored);
    assert.equal(serializeSeenList([]), '[]');
  });

  it('reads a list stash.js wrote', () => {
    assert.deepEqual(parseSeenList(stored), titles);
    assert.deepEqual(parseSeenList('[]'), []);
  });

  it('round-trips titles with quotes and newlines', () => {
    const odd = ["a'b", 'line\nbreak', 'tab\there'];
    assert.deepEqual(parseSeenList(serializeSeenList(odd)), odd);
  });

  it('returns an empty list when nothing usable is stored', () => {
    assert.deepEqual(parseSeenList(null), []);
    assert.deepEqual(parseSeenList('nonsense'), []);
  });
});

describe('addSeen and removeSeen', () => {
  it('adds a title once and removes it', () => {
    const once = addSeen([], 'Up (2009)');
    assert.deepEqual(addSeen(once, 'Up (2009)'), ['Up (2009)']);
    assert.deepEqual(removeSeen(once, 'Up (2009)'), []);
  });
});

describe('isVisible and isFilter', () => {
  it('shows rows by filter', () => {
    assert.equal(isVisible('all', true), true);
    assert.equal(isVisible('all', false), true);
    assert.equal(isVisible('seen', true), true);
    assert.equal(isVisible('seen', false), false);
    assert.equal(isVisible('unseen', true), false);
    assert.equal(isVisible('unseen', false), true);
  });

  it('only accepts known filters', () => {
    assert.equal(isFilter('seen'), true);
    assert.equal(isFilter('watched'), false);
  });
});
