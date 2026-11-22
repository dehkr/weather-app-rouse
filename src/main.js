import { rouse } from 'rousejs';
import { weatherApp } from './scopes/weather-app.js';

// A custom header forces a CORS preflight on every Open-Meteo request
const app = rouse({ headers: { 'Rouse-Request': null } });
app.scope('weather-app', weatherApp);
app.start();
