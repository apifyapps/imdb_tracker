// Checks whether the data sources behind the app still work:
//  1. the APIfy resource the page loads (apify.heroku.com), and
//  2. the IMDb page that APIfy resource scraped (imdb.com/chart/top), with the
//     CSS selectors APIfy's IMDb example used.
// Run with `npm run check-sources`. Exits with 1 when a source is broken.
import { parseMovies } from '../src/movies.ts';

const APIFY_URL = 'http://apify.heroku.com/api/imdb_top250_movies.json';
const IMDB_CHART_URL = 'https://www.imdb.com/chart/top/';

type Result = { source: string; ok: boolean; detail: string };

async function fetchText(url: string): Promise<{ status: number; body: string }> {
  const response = await fetch(url, {
    headers: { 'user-agent': 'imdb_tracker source check', 'accept-language': 'en' },
    signal: AbortSignal.timeout(15_000),
  });
  return { status: response.status, body: await response.text() };
}

async function checkApify(): Promise<Result> {
  const source = `APIfy resource ${APIFY_URL}`;
  try {
    const { status, body } = await fetchText(APIFY_URL);
    if (status !== 200) return { source, ok: false, detail: `HTTP ${status}` };
    const movies = parseMovies(JSON.parse(body));
    return { source, ok: true, detail: `${movies.length} movies` };
  } catch (error) {
    return { source, ok: false, detail: describe(error) };
  }
}

async function checkImdbChart(): Promise<Result> {
  const source = `IMDb chart ${IMDB_CHART_URL}`;
  try {
    const { status, body } = await fetchText(IMDB_CHART_URL);
    if (status !== 200) return { source, ok: false, detail: `HTTP ${status}` };
    // APIfy scraped "div#main table td:nth-child(1..4)".
    const oldLayout = /<div[^>]+id="main"/.test(body) && /<table/.test(body);
    if (oldLayout) return { source, ok: true, detail: 'old table layout still present' };
    const nextData = body.includes('__NEXT_DATA__');
    return {
      source,
      ok: false,
      detail: nextData
        ? 'page is up but redesigned: no div#main table; data now sits in the __NEXT_DATA__ JSON'
        : 'page is up but the div#main table that APIfy scraped is gone',
    };
  } catch (error) {
    return { source, ok: false, detail: describe(error) };
  }
}

function describe(error: unknown): string {
  if (error instanceof Error) {
    const cause = error.cause instanceof Error ? ` (${error.cause.message})` : '';
    return `unreachable: ${error.message}${cause}`;
  }
  return `unreachable: ${String(error)}`;
}

const results = await Promise.all([checkApify(), checkImdbChart()]);
for (const { source, ok, detail } of results) {
  console.log(`${ok ? 'OK    ' : 'BROKEN'} ${source}: ${detail}`);
}
process.exitCode = results.every((r) => r.ok) ? 0 : 1;
