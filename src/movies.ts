// Pure logic for the IMDB Movie Tracker page. No DOM or jQuery here, so it
// can be tested with node:test.

/** The APIfy resource the app was built on (APIfy ran on Heroku). */
export const LIVE_MOVIES_URL = 'http://apify.heroku.com/api/imdb_top250_movies.json';

/** localStorage key that holds the titles the user has marked as seen. */
export const SEEN_KEY = 'imdb_movies';

export interface Movie {
  rank: number;
  title: string;
  rating: string;
}

export type Filter = 'all' | 'seen' | 'unseen';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const text = (value: unknown): string =>
  typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';

/**
 * Turns an APIfy payload into movies, sorted by rank. APIfy's JSONP answer is
 * a JSON string (the old app called JSON.parse on it), so both a string and
 * an already parsed array are accepted. Ranks such as "1." become numbers.
 */
export function parseMovies(payload: unknown): Movie[] {
  const data: unknown = typeof payload === 'string' ? JSON.parse(payload) : payload;
  if (!Array.isArray(data)) {
    throw new Error('Expected a list of movies from the movies API');
  }

  const movies: Movie[] = [];
  for (const item of data) {
    if (!isRecord(item)) continue;
    const title = text(item.title);
    const rank = Number.parseInt(text(item.rank), 10);
    if (title === '' || Number.isNaN(rank)) continue;
    movies.push({ rank, title, rating: text(item.rating) });
  }
  if (movies.length === 0) {
    throw new Error('The movies API returned no movies');
  }
  return movies.sort((a, b) => a.rank - b.rank);
}

/**
 * Reads the seen list from localStorage. It is stored as JSON now. Older
 * versions of the app used stash.js, which wrote a JavaScript literal with
 * single-quoted strings, e.g. ['Up (2009)','It\'s a Wonderful Life (1946)'];
 * that format is still read so nobody loses their list.
 */
export function parseSeenList(raw: string | null): string[] {
  if (raw === null || raw.trim() === '') return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((t): t is string => typeof t === 'string') : [];
  } catch {
    return parseStashArray(raw);
  }
}

const STASH_ESCAPES: Record<string, string> = { n: '\n', r: '\r', t: '\t' };

function parseStashArray(raw: string): string[] {
  const titles: string[] = [];
  const source = raw.trim();
  if (!source.startsWith('[') || !source.endsWith(']')) return titles;

  let i = 1;
  while (i < source.length - 1) {
    if (source[i] !== "'") {
      i += 1;
      continue;
    }
    let value = '';
    i += 1;
    while (i < source.length && source[i] !== "'") {
      if (source[i] === '\\' && i + 1 < source.length) {
        const next = source[i + 1];
        value += STASH_ESCAPES[next] ?? next;
        i += 2;
      } else {
        value += source[i];
        i += 1;
      }
    }
    titles.push(value);
    i += 1;
  }
  return titles;
}

export function addSeen(seen: readonly string[], title: string): string[] {
  return seen.includes(title) ? [...seen] : [...seen, title];
}

export function removeSeen(seen: readonly string[], title: string): string[] {
  return seen.filter((t) => t !== title);
}

/** Whether a movie row shows under a filter (All, Seen or Unseen). */
export function isVisible(filter: Filter, seen: boolean): boolean {
  if (filter === 'seen') return seen;
  if (filter === 'unseen') return !seen;
  return true;
}

export function isFilter(value: unknown): value is Filter {
  return value === 'all' || value === 'seen' || value === 'unseen';
}
