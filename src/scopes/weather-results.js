import { effect, reactive } from 'rousejs';
import { WeatherUtils } from '../utils/weather-utils.js';

export const weatherResults = ({ app }) => {
  const weather = app.stores.get('weather');

  const view = reactive({
    activeIndex: null,

    get current() {
      if (!weather.data) {
        return null;
      }
      const { current, locationName, country } = weather.data;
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
      if (!weather.data) {
        return [];
      }
      const { daily } = weather.data;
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

  // Collapse the expanded day whenever new weather data arrives
  effect(() => weather.data, () => {
    view.activeIndex = null;
  }, { defer: true });

  function toggleDay({ el, render }) {
    view.activeIndex = view.activeIndex === render.index ? null : render.index;
    if (view.activeIndex !== null) {
      setTimeout(() => {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 100);
    }
  }

  return {
    toggleDay,
    isActive: ({ render }) => view.activeIndex === render.index,
    get current() { return view.current; },
    get forecast() { return view.forecast; }
  };
};
