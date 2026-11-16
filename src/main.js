import { rouse } from 'rousejs';
import { weatherApp } from './scopes/weather-app.js';

const app = rouse();
app.scope('weather-app', weatherApp);
app.start();
