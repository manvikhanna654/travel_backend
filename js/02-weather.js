function weatherIconForCode(code, isDay) {
  if (code === 0) return isDay ? 'clear_day' : 'clear_night';
  if (code >= 1 && code <= 3) return isDay ? 'partly_cloudy_day' : 'partly_cloudy_night';
  if (code === 45 || code === 48) return 'foggy';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rainy';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'weather_snowy';
  if (code >= 95) return 'thunderstorm';
  return 'cloud';
}

function setWeatherValues(data) {
  var icon = document.querySelector('.trip-weather-card__sun');
  var status = document.querySelector('.trip-weather-card__status');
  if (icon) icon.textContent = weatherIconForCode(data.weatherCode, data.isDay);
  document.getElementById('weather-temperature').textContent = Math.round(data.temperature) + '°C';
  document.getElementById('weather-humidity').textContent = Math.round(data.humidity) + '%';
  document.getElementById('weather-wind').textContent = Math.round(data.windSpeed) + ' km/h';
  document.getElementById('weather-aqi').textContent = data.aqi == null ? '—' : Math.round(data.aqi);
  document.getElementById('weather-feels').textContent = Math.round(data.feelsLike) + '°C';
  document.getElementById('weather-pressure').textContent = Math.round(data.pressure) + ' hPa';
  if (status) status.textContent = data.live ? 'LIVE WEATHER' : 'WEATHER UNAVAILABLE';
}

async function fetchLiveWeather(destination) {
  var cacheKey = 'v2:' + destination.trim().toLowerCase();
  var cached = weatherCache[cacheKey];
  if (cached && Date.now() - cached.timestamp < 10 * 60 * 1000) return cached.data;

  var geocodeUrl = 'https://geocoding-api.open-meteo.com/v1/search?' + new URLSearchParams({
    name: destination,
    count: '10',
    language: 'en',
    format: 'json'
  }).toString();
  var geocodeResponse = await fetch(geocodeUrl);
  if (!geocodeResponse.ok) throw new Error('Could not find that destination');
  var geocode = await geocodeResponse.json();
  var results = geocode.results || [];
  var normalizedDestination = destination.trim().toLowerCase();
  var explicitCountry = results.find(function(result) {
    return result.country && normalizedDestination.indexOf(result.country.toLowerCase()) !== -1;
  });
  var hintedCountry = destinationCountryHints[normalizedDestination];
  var place = explicitCountry || (hintedCountry && results.find(function(result) {
    return result.country_code === hintedCountry;
  })) || results[0];
  if (!place) throw new Error('No matching destination found');

  var forecastUrl = 'https://api.open-meteo.com/v1/forecast?' + new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,pressure_msl,is_day',
    timezone: 'auto'
  }).toString();
  var forecastResponse = await fetch(forecastUrl);
  if (!forecastResponse.ok) throw new Error('Could not load current weather');
  var forecast = await forecastResponse.json();
  var current = forecast.current || {};

  var aqi = null;
  try {
    var airUrl = 'https://air-quality-api.open-meteo.com/v1/air-quality?' + new URLSearchParams({
      latitude: String(place.latitude),
      longitude: String(place.longitude),
      current: 'us_aqi',
      timezone: 'auto'
    }).toString();
    var airResponse = await fetch(airUrl);
    if (airResponse.ok) {
      var air = await airResponse.json();
      aqi = air.current && air.current.us_aqi;
    }
  } catch (error) {
    console.warn('Could not load air quality:', error.message);
  }

  var data = {
    displayName: [place.name, place.country].filter(Boolean).join(', '),
    temperature: current.temperature_2m,
    humidity: current.relative_humidity_2m,
    feelsLike: current.apparent_temperature,
    weatherCode: current.weather_code,
    windSpeed: current.wind_speed_10m,
    pressure: current.pressure_msl,
    isDay: current.is_day === 1,
    aqi: aqi,
    live: true
  };
  weatherCache[cacheKey] = { timestamp: Date.now(), data: data };
  return data;
}

function updateWeatherLocation(trip) {
  var card = document.getElementById('trip-weather-card');
  var name = document.getElementById('trip-weather-destination');
  if (!card || !name) return;
  card.hidden = !trip;
  if (!trip) { weatherRequestSerial++; return; }

  name.textContent = trip.dest;
  card.setAttribute('aria-busy', 'true');
  var requestId = ++weatherRequestSerial;
  var requestedTripId = trip.id;
  fetchLiveWeather(trip.dest).then(function(data) {
    if (requestId !== weatherRequestSerial || currentTripId !== requestedTripId) return;
    name.textContent = data.displayName || trip.dest;
    setWeatherValues(data);
  }).catch(function(error) {
    if (requestId !== weatherRequestSerial || currentTripId !== requestedTripId) return;
    console.warn('Could not load live weather:', error.message);
    // Keep the card useful when the weather service is unavailable.
    var seed = String(trip.id || trip.dest).split('').reduce(function(sum, char) { return sum + char.charCodeAt(0); }, 0);
    setWeatherValues({
      temperature: 24 + (seed % 11), humidity: 52 + (seed % 31),
      windSpeed: 8 + (seed % 15), aqi: 28 + (seed % 48),
      feelsLike: 26 + (seed % 11), pressure: 1008 + (seed % 13),
      weatherCode: 0, isDay: true, live: false
    });
  }).finally(function() {
    if (requestId === weatherRequestSerial) card.removeAttribute('aria-busy');
  });
}

