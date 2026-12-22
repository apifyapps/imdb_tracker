require 'sinatra/base'

class IMDB < Sinatra::Base
  # The APIfy resource the app was built on. APIfy ran on Heroku's free plan,
  # which ended in November 2022, so this URL is most likely gone; the page
  # then falls back to the sample data in data/mock.
  LIVE_MOVIES_URL = 'http://apify.heroku.com/api/imdb_top250_movies.json'.freeze
  MOCK_MOVIES_URL = '/mock/api/imdb_top250_movies.json'.freeze

  configure do
    enable :sessions
  end

  set :root, File.dirname(__FILE__)
  set :stylesheets, File.join(root, 'public', 'stylesheets', 'sass')
  set :mock_data, File.join(root, 'data', 'mock')
  set :mock_movies_url, MOCK_MOVIES_URL

  # MOVIES_API=mock uses the sample data only; MOVIES_API_URL points the page
  # at another APIfy-compatible endpoint.
  set :movies_url, (
    if ENV['MOVIES_API'] == 'mock'
      MOCK_MOVIES_URL
    else
      ENV.fetch('MOVIES_API_URL', LIVE_MOVIES_URL)
    end
  )
end
