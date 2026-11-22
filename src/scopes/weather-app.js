import { reactive } from 'rousejs';
import { WeatherService, isCanceled } from '../services/weather-service.js';
import { WeatherUtils } from '../utils/weather-utils.js';

export const weatherApp = ({ app, term }) => {
  const service = new WeatherService(app, term);
  // Set once the user searches, so startup never overrides their search
  let searched = false;

  const state = reactive({
    query: '',
    status: 'idle', // 'idle' | 'loading' | 'error' | 'ready'
    errorMessage: '',
    data: null,
    activeIndex: null,

    get isLoading() { return this.status === 'loading'; },
    get isError() { return this.status === 'error'; },
    get isReady() { return this.status === 'ready'; },
    get buttonLabel() { return this.isLoading ? 'Loading...' : 'Get Weather'; },

    get current() {
      if (!this.data) {
        return null;
      }
      const { current, locationName, country } = this.data;
      return {
        location: locationName + (country ? `, ${country}` : ''),
        temperature: WeatherUtils.formatTemperature(current.temperature_2m),
        condition: WeatherUtils.getWeatherDescription(current.weather_code),
        conditionClass: WeatherUtils.getConditionClass(current.weather_code),
        icon: WeatherUtils.getWeatherIcon(current.weather_code, current.is_day),
        feelsLike: WeatherUtils.formatTemperature(current.apparent_temperature),
        humidity: WeatherUtils.formatPercentage(current.relative_humidity_2m),
        windSpeed: WeatherUtils.formatWindSpeed(current.wind_speed_10m),
        pressure: WeatherUtils.formatPressure(current.pressure_msl),
        cloudCover: WeatherUtils.formatPercentage(current.cloud_cover),
        windDirection: WeatherUtils.getWindDirection(current.wind_direction_10m)
      };
    },

    get forecast() {
      if (!this.data) {
        return [];
      }
      const { daily } = this.data;
      return daily.time.map((date, index) => {
        const dayName = WeatherUtils.formatDate(date);
        const high = WeatherUtils.formatTemperature(daily.temperature_2m_max[index]);
        const low = WeatherUtils.formatTemperature(daily.temperature_2m_min[index]);
        return {
          dayName,
          high,
          low,
          condition: WeatherUtils.getWeatherDescription(daily.weather_code[index]),
          icon: WeatherUtils.getWeatherIcon(daily.weather_code[index]),
          sunrise: WeatherUtils.formatTime(daily.sunrise[index]),
          sunset: WeatherUtils.formatTime(daily.sunset[index]),
          rain: `${daily.rain_sum[index]?.toFixed(1) || 0} mm`,
          uvIndex: daily.uv_index_max[index]?.toFixed(1) || 0,
          tempRange: `${low} to ${high}`,
          precipitation: WeatherUtils.formatPercentage(daily.precipitation_probability_max[index] || 0),
          label: `View detailed forecast for ${dayName}`
        };
      });
    }
  });

  const saved = reactive(
    { location: '' },
    { persist: 'local', persistKey: 'weather-app:rouse' }
  );

  function toggleDay({ el, render }) {
    state.activeIndex = state.activeIndex === render.index ? null : render.index;
    if (state.activeIndex !== null) {
      setTimeout(() => {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 100);
    }
  }

  function showError(message) {
    state.errorMessage = message;
    state.status = 'error';
  }

  function search() {
    searched = true;
    const city = state.query.trim();
    if (!city) {
      showError('Please enter a city name');
      return;
    }
    getCityWeather(city);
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
    state.status = 'loading';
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
    state.status = 'loading';
    try {
      state.data = await fetchWeather();
      state.activeIndex = null;
      state.status = 'ready';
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
    search,
    toggleDay,
    isActive: ({ render }) => state.activeIndex === render.index,
    get current() { return state.current; },
    get forecast() { return state.forecast; },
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
