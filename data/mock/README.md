# Sample movie data

`imdb_top250_movies.json` stands in for the APIfy resource
`/api/imdb_top250_movies.json`, which was served from apify.heroku.com and is
no longer online. The app serves it at `/mock/api/imdb_top250_movies.json` in
the same shape APIfy used (the records as a JSON string, wrapped in a JSONP
callback). The page uses it only when the app is started with `MOVIES_API=mock`.

The records keep the fields of the original IMDb Top 250 scrape (`rank` such
as `"1."`, `rating`, `title` with the year, `votes`). It is sample data for
testing only: 25 well-known films, ratings rounded and illustrative, `votes`
left at `"0"`. It is not a copy of the current IMDb chart.
