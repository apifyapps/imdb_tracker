# imdb_tracker

IMDB Movie Tracker: lists the IMDb Top 250 and lets you tick off the movies
you've seen (All, Unseen and Seen filters). The seen list is kept in the
browser's localStorage, and the movies load as JSONP from an APIfy resource
(`imdb_top250_movies`). Sinatra on Ruby 4.0 with TypeScript in the browser. One
of the APIfy apps (github.com/apifyapps). The APIfy host (apify.heroku.com) is
offline, so use the mock data when running or testing.

## Commands

```sh
bundle install && npm install
npm run build                       # src/*.ts -> public/javascripts, jQuery and Bootstrap -> public/vendor
MOVIES_API=mock bundle exec rackup  # http://localhost:9292 on sample data
bundle exec rake test               # routes, markup, SCSS, mock API
npm test                            # logic in src/movies.ts and the sample data
npm run typecheck
npm run check-sources               # do the APIfy resource and the IMDb chart page still work?
```

## Layout

- `app.rb`, `config.rb`, `helper.rb`, `config.ru`: the Sinatra app; serves `/mock/api/imdb_top250_movies.json` from `data/mock/`
- `src/movies.ts`: logic; `src/app.ts`: page wiring
- `views/`: Haml templates; `public/stylesheets/sass/`: SCSS compiled on request with `sass-embedded`
- `scripts/`: `copy-vendor.ts` and `check-sources.ts`

## Conventions

- `public/javascripts/` and `public/vendor/` are build output; never commit them.
- Keep the sample data in the same shape as the APIfy resource so the app works against either.

<!-- agentic-engineering:skills:start (managed by apify-commons/agentic-engineering-setup.sh) -->
## Agent skills

Skills live in `.agents/skills`, and `.claude/skills` is a symlink to it.
`.agents/skills.yaml` lists them: the pstack skills (start with `poteto-mode`,
which picks the right workflow for a task), the `pdlc-*` product development
skills, and `ponytail-review` for reviewing a change before a PR.

The skills come from git repos pinned as submodules in `.agents/skills-repos`,
which `git clone --recurse-submodules` leaves out. After cloning, and after editing `.agents/skills.yaml`, run
`.agents/install-skills.sh`. Don't edit files under `.agents/skills-repos`:
change a source's `ref` in `.agents/skills.yaml` instead. A skill made for this
repo alone goes in `.agents/skills/<name>/SKILL.md` as a normal folder.
Skills that need per-repo settings (the `pdlc-*` skills) keep them under
`config:` in `.agents/skills.yaml`, which is committed.
<!-- agentic-engineering:skills:end -->
