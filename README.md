# IMDB Movie Tracker

IMDB Movie Tracker is a personal Top 250 movie tracker built using APIfy. It
lists the IMDb Top 250 and lets you tick off the movies you've seen, with All,
Unseen and Seen filters. Your seen list is kept in the browser's localStorage.

## Requirements

- Ruby 4.0 (see `.ruby-version`) and Bundler
- Node.js 22.18 or later (runs the TypeScript scripts without a compile step)

## Run it

```sh
bundle install
npm install
npm run build        # compiles src/*.ts to public/javascripts and copies jQuery and Bootstrap to public/vendor
bundle exec rackup   # serves the app on http://localhost:9292
```

`public/javascripts/` and `public/vendor/` are build output and are not committed,
so run `npm run build` before starting the app and after changing anything in `src/`.

## Movie data

The page loads the movies in the browser, by JSONP, from the APIfy resource
`http://apify.heroku.com/api/imdb_top250_movies.json`. APIfy ran on Heroku's free
plan, which ended in November 2022, so that source is most likely offline.

- When the live source doesn't answer within 8 seconds, the page shows a notice
  and falls back to sample data served by the app at
  `/mock/api/imdb_top250_movies.json` (from `data/mock/`, see its README).
- `MOVIES_API=mock bundle exec rackup` uses the sample data only.
- `MOVIES_API_URL=<url> bundle exec rackup` points the page at another
  APIfy-compatible endpoint (a JSONP list of `{rank, title, rating}` records).
- `npm run check-sources` checks whether the APIfy resource and the IMDb chart
  page it scraped still work.

## Tests

```sh
bundle exec rake test   # Sinatra routes, page markup, SCSS and the mock API
npm test                # TypeScript logic in src/movies.ts and the sample data
npm run typecheck       # strict type check of the app, tests and scripts
```

## Layout

- `app.rb`, `config.rb`, `helper.rb`, `config.ru`: the Sinatra app
- `views/`: Haml templates
- `public/stylesheets/sass/`: SCSS, compiled on request with Dart Sass (`sass-embedded`)
- `src/`: TypeScript for the page (`movies.ts` holds the logic, `app.ts` wires it to the page)
- `data/mock/`: sample data that stands in for the APIfy resource
- `scripts/copy-vendor.ts`: copies browser libraries from `node_modules` into `public/vendor`
- `scripts/check-sources.ts`: checks the live data sources
