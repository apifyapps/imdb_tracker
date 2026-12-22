import {
  type Filter,
  type Movie,
  SEEN_KEY,
  addSeen,
  isFilter,
  isVisible,
  parseMovies,
  parseSeenList,
  removeSeen,
} from './movies.ts';

let seen: string[] = [];
let filter: Filter = 'all';

function loadSeen(): string[] {
  return parseSeenList(localStorage.getItem(SEEN_KEY));
}

function saveSeen(): void {
  localStorage.setItem(SEEN_KEY, JSON.stringify(seen));
}

// jQuery 4 no longer turns a JSON request with "callback=?" into JSONP, so
// JSONP is asked for explicitly. JSONP has no error event, hence the timeout.
function fetchMovies(url: string): JQuery.Promise<Movie[]> {
  return $.ajax({ url, dataType: 'jsonp', timeout: 8000 }).then((payload: unknown) =>
    parseMovies(payload),
  );
}

function movieRow(movie: Movie): JQuery<HTMLElement> {
  const isSeen = seen.includes(movie.title);
  const checkbox = $('<input>', {
    type: 'checkbox',
    class: 'form-check-input movie-check',
    'aria-label': `Seen ${movie.title}`,
  })
    .val(movie.title)
    .prop('checked', isSeen);

  // .text() escapes titles, which the old Handlebars template relied on too.
  return $('<tr>')
    .toggleClass('checked', isSeen)
    .append(
      $('<td>').append(checkbox),
      $('<td>').text(String(movie.rank)),
      $('<td>').text(movie.title),
      $('<td>').text(movie.rating),
    );
}

function showMovies(movies: Movie[]): void {
  $('.movierows').empty().append(movies.map(movieRow));
  applyFilter();
}

function applyFilter(): void {
  $('.movierows tr').each((_, row) => {
    $(row).toggle(isVisible(filter, $(row).hasClass('checked')));
  });
}

function showNotice(message: string): void {
  $('#source-notice').text(message).removeClass('d-none');
}

$(() => {
  const body = $('body');
  const moviesUrl = String(body.data('moviesUrl'));
  const mockUrl = String(body.data('mockUrl'));
  const usingMock = moviesUrl === mockUrl;

  seen = loadSeen();
  saveSeen(); // rewrites an old stash.js list as JSON

  fetchMovies(moviesUrl)
    .then((movies) => {
      if (usingMock) showNotice('Showing sample data, not the live APIfy source.');
      showMovies(movies);
    })
    .catch(() => {
      if (usingMock) {
        showNotice('Could not load the sample movies.');
        return;
      }
      showNotice('The APIfy movies source is not responding, so this is sample data.');
      fetchMovies(mockUrl)
        .then(showMovies)
        .catch(() => showNotice('Could not load movies from APIfy or the sample data.'));
    });

  $('.movierows').on('change', '.movie-check', (event) => {
    const box = $(event.currentTarget);
    const title = String(box.val());
    const checked = box.prop('checked') === true;
    box.closest('tr').toggleClass('checked', checked);
    seen = checked ? addSeen(seen, title) : removeSeen(seen, title);
    saveSeen();
  });

  $('.movie-filter').on('click', (event) => {
    event.preventDefault();
    const link = $(event.currentTarget);
    const value: unknown = link.data('filter');
    if (!isFilter(value)) return;
    filter = value;
    $('.movie-filter').removeClass('active').removeAttr('aria-current');
    link.addClass('active').attr('aria-current', 'page');
    applyFilter();
  });
});
