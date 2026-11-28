import { reactive } from 'rousejs';
import { WeatherService, isCanceled } from '../services/weather-service.js';

export const weatherSearch = ({ app, term }) => {
  const weather = app.stores.get('weather');
  const service = new WeatherService(app, term);
  // Set once the user searches, so startup never overrides their search
  let searched = false;

  const state = reactive({
    query: '',
    get buttonLabel() { return weather.isLoading ? 'Loading...' : 'Get Weather'; }
  });

  const saved = reactive(
    { location: '' },
    { persist: 'local', persistKey: 'weather-app:rouse' }
  );

  function showError(message) {
    weather.errorMessage = message;
    weather.status = 'error';
  }

  async function getCityWeather(city) {
    if (await loadWeather(() => service.getWeatherByCity(city))) {
      saved.location = city;
    }
  }

  function getPosition() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation not supported'));
        return;
      }
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        timeout: 10000,
        enableHighAccuracy: false,
        maximumAge: 300000 // 5 minutes
      });
    });
  }

  async function getCurrentLocationWeather() {
    weather.status = 'loading';
    try {
      const { latitude, longitude } = (await getPosition()).coords;
      if (searched) {
        return;
      }
      const loaded = await loadWeather(async() => {
        const data = await service.getWeatherData(latitude, longitude);
        return { ...data, locationName: 'Current Location' };
      });
      if (loaded) {
        state.query = 'Current Location';
        return;
      }
    } catch {
      // Geolocation denied, timed out or unsupported
    }
    if (searched) {
      return;
    }
    state.query = 'London';
    getCityWeather('London');
  }

  async function loadWeather(fetchWeather) {
    weather.status = 'loading';
    try {
      weather.data = await fetchWeather();
      weather.status = 'ready';
      return true;
    } catch (error) {
      // A newer request canceled this one and now owns the status
      if (!isCanceled(error)) {
        showError(error.message);
      }
      return false;
    }
  }

  return {
    state,
    search() {
      searched = true;
      const city = state.query.trim();
      if (!city) {
        showError('Please enter a city name');
        return;
      }
      getCityWeather(city);
    },
    // Lifecycle hook: runs once the scope's bindings attach
    connect() {
      if (saved.location) {
        state.query = saved.location;
        getCityWeather(state.query);
      } else {
        getCurrentLocationWeather();
      }
    }
  };
};
