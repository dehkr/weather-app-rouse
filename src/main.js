import { rouse } from 'rousejs';
import { weatherSearch } from './scopes/weather-search.js';
import { weatherResults } from './scopes/weather-results.js';

const app = rouse();

// status: 'idle' | 'loading' | 'error' | 'ready'
app.store('weather', {
  status: 'idle',
  errorMessage: '',
  data: null,
  // Store getters are cached as computeds, so each one recomputes only when `status` changes
  get isLoading() { return this.status === 'loading'; },
  get isError() { return this.status === 'error'; },
  get isReady() { return this.status === 'ready'; }
});

app.scope('weather-search', weatherSearch);
app.scope('weather-results', weatherResults);

app.start();
