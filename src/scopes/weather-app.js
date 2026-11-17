import { reactive } from 'rousejs';
import { WeatherService } from '../services/weather-service.js';
import { WeatherUtils } from '../utils/weather-utils.js';

export const weatherApp = () => {
  const service = new WeatherService();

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
        const day = WeatherUtils.formatDate(date);
        return {
          day,
          high: WeatherUtils.formatTemperature(daily.temperature_2m_max[index]),
          low: WeatherUtils.formatTemperature(daily.temperature_2m_min[index]),
          condition: WeatherUtils.getWeatherDescription(daily.weather_code[index]),
          icon: WeatherUtils.getWeatherIcon(daily.weather_code[index]),
          label: `View detailed forecast for ${day}`,
          sunrise: WeatherUtils.formatTime(daily.sunrise[index]),
          sunset: WeatherUtils.formatTime(daily.sunset[index]),
          rain: `${daily.rain_sum[index]?.toFixed(1) || 0} mm`,
          uv: daily.uv_index_max[index]?.toFixed(1) || 0,
          temp: `${WeatherUtils.formatTemperature(daily.temperature_2m_min[index])} to ${WeatherUtils.formatTemperature(daily.temperature_2m_max[index])}`,
          precip: WeatherUtils.formatPercentage(daily.precipitation_probability_max[index] || 0)
        };
      });
    }
  });

  function isActive({ render }) {
    return state.activeIndex === render.index;
  }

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
    const city = state.query.trim();
    if (!city) {
      showError('Please enter a city name');
      return;
    }
    load(city);
  }

  async function load(city) {
    state.status = 'loading';
    try {
      state.data = await service.getWeatherByCity(city);
      state.activeIndex = null;
      state.status = 'ready';
    } catch (error) {
      showError(error.message);
    }
  }

  return { state, search, isActive, toggleDay };
};
