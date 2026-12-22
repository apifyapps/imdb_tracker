// Logic for the IMDB Movie Tracker page, ported from public/javascripts/app.js.
// No DOM or jQuery here, so it can be tested with node:test. Behaviour is
// kept as it was; suggested changes are listed in the pull request instead.

/** The APIfy resource the app was built on (APIfy ran on Heroku). */
export const LIVE_MOVIES_URL = 'http://apify.heroku.com/api/imdb_top250_movies.json';

/** localStorage key that holds the titles the user has marked as seen. */
export const SEEN_KEY = 'imdb_movies';

/** A record as APIfy sends it; the page shows the fields as they come. */
export interface Movie {
  rank?: unknown;
  title?: unknown;
  rating?: unknown;
}

export type Filter = 'all' | 'seen' | 'unseen';

/**
 * APIfy's JSONP answer is the records as a JSON string, which the old app
 * passed to JSON.parse. Records are kept in the order and form APIfy sent.
 */
export function parseMovies(payload: unknown): Movie[] {
  const data: unknown = typeof payload === 'string' ? JSON.parse(payload) : payload;
  if (!Array.isArray(data)) {
    throw new Error('Expected a list of movies from the movies API');
  }
  return data as Movie[];
}

/** Shows a record field the way the old Handlebars template did. */
export function fieldText(value: unknown): string {
  return value === undefined || value === null ? '' : String(value);
}

// The seen list is stored in the format stash.js used, a JavaScript literal
// with single-quoted strings such as ['Up (2009)','It\'s a Wonderful Life (1946)'],
// so lists saved by the old version keep working and the stored data doesn't change.
const STASH_ESCAPES: Record<string, string> = { n: '\n', r: '\r', t: '\t' };

export function parseSeenList(raw: string | null): string[] {
  const titles: string[] = [];
  if (raw === null) return titles;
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

/** Writes the seen list exactly as stash.set did. */
export function serializeSeenList(titles: readonly string[]): string {
  const quoted = titles.map(
    (title) =>
      `'${title
        .replace(/\\/g, '\\\\')
        .replace(/'/g, "\\'")
        .replace(/\n/g, '\\n')
        .replace(/\r/g, '\\r')
        .replace(/\t/g, '\\t')}'`,
  );
  return `[${quoted.join(',')}]`;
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
