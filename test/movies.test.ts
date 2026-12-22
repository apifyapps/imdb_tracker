import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

import {
  addSeen,
  isFilter,
  isVisible,
  parseMovies,
  parseSeenList,
  removeSeen,
} from '../src/movies.ts';

const mockRecords = readFileSync(
  new URL('../data/mock/imdb_top250_movies.json', import.meta.url),
  'utf8',
);

describe('parseMovies', () => {
  it('parses the JSON string APIfy sends and turns "1." ranks into numbers', () => {
    const payload = JSON.stringify([
      { rank: '2.', rating: '9.2', title: 'The Godfather (1972)', votes: '1' },
      { rank: '1.', rating: '9.3', title: 'The Shawshank Redemption (1994)', votes: '1' },
    ]);
    assert.deepEqual(parseMovies(payload), [
      { rank: 1, title: 'The Shawshank Redemption (1994)', rating: '9.3' },
      { rank: 2, title: 'The Godfather (1972)', rating: '9.2' },
    ]);
  });

  it('accepts an already parsed array and numeric fields', () => {
    assert.deepEqual(parseMovies([{ rank: 3, rating: 9, title: 'Up (2009)' }]), [
      { rank: 3, title: 'Up (2009)', rating: '9' },
    ]);
  });

  it('skips records without a title or rank', () => {
    const movies = parseMovies([{ rank: '1.', title: 'Up (2009)' }, { rank: 'x', title: 'A' }, {}]);
    assert.equal(movies.length, 1);
  });

  it('rejects an error payload or an empty list', () => {
    assert.throws(() => parseMovies('{"error":"not found"}'));
    assert.throws(() => parseMovies('[]'));
  });

  it('reads the sample data in data/mock', () => {
    const movies = parseMovies(mockRecords);
    assert.equal(movies.length, 25);
    assert.equal(movies[0]?.rank, 1);
    assert.ok(movies.every((m) => m.title !== '' && m.rating !== ''));
  });
});

describe('parseSeenList', () => {
  it('returns an empty list when nothing is stored', () => {
    assert.deepEqual(parseSeenList(null), []);
    assert.deepEqual(parseSeenList(''), []);
  });

  it('reads the JSON list the app stores now', () => {
    assert.deepEqual(parseSeenList('["Up (2009)","Heat (1995)"]'), ['Up (2009)', 'Heat (1995)']);
  });

  it('reads the list stash.js stored in older versions', () => {
    const stash = "['It\\'s a Wonderful Life (1946)','Back\\\\slash','Amélie (2001)']";
    assert.deepEqual(parseSeenList(stash), [
      "It's a Wonderful Life (1946)",
      'Back\\slash',
      'Amélie (2001)',
    ]);
    assert.deepEqual(parseSeenList('[]'), []);
  });

  it('ignores anything that is not a list of titles', () => {
    assert.deepEqual(parseSeenList('{"a":1}'), []);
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
