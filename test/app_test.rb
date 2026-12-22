ENV['APP_ENV'] = 'test'

require 'json'
require 'minitest/autorun'
require 'rack/test'
require_relative '../app'

class IMDBTest < Minitest::Test
  include Rack::Test::Methods

  def app
    IMDB
  end

  def test_home_page_renders_the_tracker
    get '/'

    assert last_response.ok?
    body = last_response.body
    assert_includes body, '<title>IMDB Movie Tracker</title>'
    assert_includes body, 'class="movierows"'
    %w[all unseen seen].each { |filter| assert_includes body, %(data-filter="#{filter}") }
    assert_includes body, 'src="/javascripts/app.js"'
    assert_includes body, 'href="/vendor/bootstrap/bootstrap.min.css"'
    assert_includes body, %(data-movies-url="#{IMDB::LIVE_MOVIES_URL}")
    refute_includes body, IMDB::MOCK_MOVIES_URL, 'sample data is only used with MOVIES_API=mock'
  end

  def test_styles_are_compiled_from_scss
    get '/stylesheets/styles.css'

    assert last_response.ok?
    assert_match %r{text/css}, last_response.content_type
    assert_match(/\.checked\s*\{\s*text-decoration:\s*line-through;?\s*\}/, last_response.body)
  end

  def test_unknown_stylesheet_is_not_found
    get '/stylesheets/missing.css'

    assert_equal 404, last_response.status
  end

  def test_mock_api_serves_records_like_apify
    get '/mock/api/imdb_top250_movies.json'

    assert last_response.ok?
    assert_match %r{application/json}, last_response.content_type
    movies = JSON.parse(last_response.body)
    assert_equal 25, movies.size
    assert_equal %w[rank rating title votes], movies.first.keys.sort
  end

  def test_mock_api_wraps_a_json_string_in_the_jsonp_callback
    get '/mock/api/imdb_top250_movies.json', callback: 'jQuery123_456'

    assert last_response.ok?
    assert_match %r{javascript}, last_response.content_type
    match = last_response.body.match(/\AjQuery123_456\((.*)\)\z/m)
    refute_nil match
    payload = JSON.parse(match[1])
    assert_kind_of String, payload, 'APIfy sent the records as a JSON string'
    assert_equal 'The Shawshank Redemption (1994)', JSON.parse(payload).first['title']
  end

  def test_mock_api_rejects_unsafe_callbacks_and_unknown_resources
    get '/mock/api/imdb_top250_movies.json', callback: 'alert(1)//'
    assert_equal 400, last_response.status

    get '/mock/api/unknown.json'
    assert_equal 404, last_response.status
  end
end
