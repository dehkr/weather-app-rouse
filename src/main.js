import { rouse } from 'rousejs';
import { createWeatherStore } from './stores/weather.js';
import { weatherSearch } from './scopes/weather-search.js';
import { weatherResults } from './scopes/weather-results.js';

// A custom header forces a CORS preflight on every Open-Meteo request
const app = rouse({ headers: { 'Rouse-Request': null } });
app.store('weather', createWeatherStore());
app.scope('weather-search', weatherSearch);
app.scope('weather-results', weatherResults);
app.start();
