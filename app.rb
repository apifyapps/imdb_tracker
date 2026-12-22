require 'bundler/setup'
require 'json'
require 'sinatra/base'
require 'haml'
require 'sass-embedded'
require './config'
require './helper'

class IMDB < Sinatra::Base
  get '/' do
    haml :index
  end

  # Replaces Sass::Plugin::Rack from the old Ruby Sass gem, which no longer
  # works. The SCSS is compiled with Dart Sass (sass-embedded) on request.
  get '/stylesheets/:name.css' do
    template = params[:name]
    pass unless File.exist?(File.join(settings.stylesheets, "#{template}.scss"))

    content_type :css
    scss template.to_sym, views: settings.stylesheets
  end

  # Stand-in for APIfy's /api/:resource.json, serving data/mock/:resource.json
  # the way APIfy did: the records as a JSON string, wrapped in the JSONP
  # callback when one is given.
  get '/mock/api/:resource.json' do
    resource = params[:resource]
    pass unless resource.match?(/\A[a-z0-9_]+\z/)
    file = File.join(settings.mock_data, "#{resource}.json")
    pass unless File.file?(file)

    records = File.read(file)
    callback = params[:callback]
    if callback
      halt 400, 'Invalid callback' unless callback.match?(/\A[A-Za-z_$][\w$.]*\z/)
      content_type :js
      "#{callback}(#{JSON.generate(records)})"
    else
      content_type :json
      records
    end
  end
end
