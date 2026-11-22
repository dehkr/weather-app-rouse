import { rouse } from 'rousejs';
import { weatherSearch } from './scopes/weather-search.js';
import { weatherResults } from './scopes/weather-results.js';

// A custom header forces a CORS preflight on every Open-Meteo request
const app = rouse({ headers: { 'Rouse-Request': null } });

// Status options: 'idle' | 'loading' | 'error' | 'ready'
app.store('weather', {
  status: 'idle',
  errorMessage: '',
  data: null,
  get isLoading() { return this.status === 'loading'; },
  get isError() { return this.status === 'error'; },
  get isReady() { return this.status === 'ready'; }
});

app.scope('weather-search', weatherSearch);
app.scope('weather-results', weatherResults);

app.start();
