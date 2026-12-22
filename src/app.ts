// Port of public/javascripts/app.js to TypeScript. Handlebars, Underscore and
// stash.js are replaced by plain code with the same behaviour.
import {
  type Filter,
  type Movie,
  SEEN_KEY,
  addSeen,
  fieldText,
  isFilter,
  isVisible,
  parseMovies,
  parseSeenList,
  removeSeen,
  serializeSeenList,
} from './movies.ts';

let seen: string[] = [];

function saveSeen(): void {
  localStorage.setItem(SEEN_KEY, serializeSeenList(seen));
}

function movieRow(movie: Movie): JQuery<HTMLElement> {
  const title = fieldText(movie.title);
  const checkbox = $('<input>', { type: 'checkbox', class: 'movie-check' }).val(title);

  // .text() escapes the fields, as the Handlebars {{ }} expressions did.
  // Bootstrap 2's span1/span5 classes became col-1/col-5.
  return $('<tr>').append(
    $('<td>', { class: 'col-1' }).append(checkbox),
    $('<td>', { class: 'col-1' }).text(fieldText(movie.rank)),
    $('<td>', { class: 'col-5' }).text(title),
    $('<td>', { class: 'col-1' }).text(fieldText(movie.rating)),
  );
}

function fillMovies(movies: Movie[]): void {
  $('.movierows').append(movies.map(movieRow));
}

function checkMovies(): void {
  $('.movie-check').each((_, element) => {
    const box = $(element);
    if (seen.includes(String(box.val()))) {
      box.prop('checked', true);
      box.closest('tr').addClass('checked');
    }
  });
}

function viewMovies(link: JQuery<HTMLElement>, filter: Filter): void {
  $('.nav .active').removeClass('active');
  link.addClass('active');
  $('.movierows tr').each((_, row) => {
    $(row).toggle(isVisible(filter, $(row).hasClass('checked')));
  });
}

$(() => {
  const moviesUrl = String($('body').data('moviesUrl'));

  if (localStorage.getItem(SEEN_KEY) === null) {
    saveSeen();
  }
  seen = parseSeenList(localStorage.getItem(SEEN_KEY));

  // jQuery 4 no longer turns a JSON request with "callback=?" into JSONP, so
  // JSONP is asked for explicitly.
  $.ajax({ url: moviesUrl, dataType: 'jsonp' }).done((payload: unknown) => {
    fillMovies(parseMovies(payload));
    checkMovies();
  });

  $('.movierows').on('click', '.movie-check', (event) => {
    const box = $(event.currentTarget);
    const title = String(box.val());
    if (box.prop('checked') === true) {
      box.closest('tr').addClass('checked');
      seen = addSeen(seen, title);
    } else {
      box.closest('tr').removeClass('checked');
      seen = removeSeen(seen, title);
    }
    saveSeen();
  });

  $('.movie-filter').on('click', (event) => {
    const link = $(event.currentTarget);
    const filter: unknown = link.data('filter');
    if (isFilter(filter)) viewMovies(link, filter);
  });
});
