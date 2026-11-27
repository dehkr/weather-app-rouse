# Weather App (Rouse)

A weather app built with [Rouse](https://rousejs.com). It searches a city, shows current conditions and a 7-day forecast from [Open-Meteo](https://open-meteo.com), and remembers the last location.

This is the Rouse port of the weather app from [lissy93/framework-benchmarks](https://github.com/lissy93/framework-benchmarks), which implements the same app in many frameworks. The styles, mock data and e2e tests come from that project.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite dev server on `localhost:3000` |
| `npm run build` | Build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm run lint` | Lint with ESLint |
| `npm test` | Run the Playwright e2e tests (starts the dev server) |

Install the Playwright browser once before the first test run:

```bash
npx playwright install chromium
```

## Mock data

Add `?mock=true` to the URL to load `public/mocks/weather-data.json` instead of calling Open-Meteo. The e2e tests always use mock data.

## How the Rouse port differs

Every port in framework-benchmarks builds the same app with the same markup, styles and behavior. The ports differ in how they structure state, requests and rendering.

Rouse is built for server-rendered HTML. The markup lives in `index.html` as plain HTML with `data-rz-*` bindings, so the JavaScript holds only state and behavior. Rouse has no components, no virtual DOM and no template compiler. It works without a build step; this port uses Vite only for the dev server and bundling.

### Structure

| File | Role |
|---|---|
| `index.html` | All markup, bound to state with `data-rz-*` attributes |
| `src/main.js` | App setup and the shared `weather` store: request status, weather data and error message |
| `src/scopes/weather-search.js` | Search query, saved location, startup (saved location → geolocation → London) and requests |
| `src/scopes/weather-results.js` | Display values derived from the store, and the expanded forecast day |
| `src/services/weather-service.js` | Geocoding and forecast requests, mock data and error messages |
| `src/utils/weather-utils.js` | Formatting for temperatures, dates, wind and weather codes |

Every framework-benchmarks port starts from the same `WeatherService` and `WeatherUtils`. The Rouse port keeps their methods and messages, and changes how the service connects to the app:

- **`WeatherService`** receives the app and the search scope's `term` signal, and sends every request through `app.fetch()`. Its `request()` method handles cancellation and error mapping for all callers.
- **`WeatherUtils`** is unchanged apart from two removals: the DOM fade helpers, which `rz-render` templates replace, and `debounce`, which the vanilla app never calls either. The getters in `weather-results.js` call it to format each value once per data change.

The React, Preact, Solid and Vue ports split the same UI into seven or eight components and pass state down through props and callbacks. The Alpine port keeps all state in one `x-data` object. Rouse sits between the two: a shared store for request state, and two scopes that each own one part of the page.

### Where Rouse features simplify the port

- **Shared store instead of passing props.** `app.store('weather')` holds the request status, data and error message. Both scopes read the store, and markup binds it directly (`data-rz-attr="disabled: @weather.isLoading"`). Getters such as `isLoading` and `isReady` derive display state from `status` in one place.
- **Request cancellation with `app.fetch()`.** Every request uses the same `abortKey`, so a new search cancels the one still in flight. Passing the scope's `term` signal cancels requests when the scope tears down. The React, Preact, Solid, Vue and Alpine ports don't cancel requests, so an earlier search that responds late can overwrite a newer one. `app.fetch()` also returns `{ data, error }` instead of throwing, so `WeatherService.request()` maps every failure to a user-facing message in one place.
- **`selection()` for the expanded forecast day.** `selection({ clearOn: () => weather.data })` tracks which day is expanded without writing into the forecast data, and collapses it when new results arrive. Markup binds `active: days.isSelected`, and a toggle re-runs only the bindings whose result changes: the day that opens and the day that closes. The React and Vue ports keep an active index in the parent component and pass `isActive` to every item. Each toggle re-renders the parent list, which compares every item's props to find the two that changed.
- **Persistence in one declaration.** `reactive({ location: '' }, { persist: 'local', persistKey: 'weather-app:rouse' })` saves and restores the last location. The React, Preact, Solid, Vue and Alpine ports read and write `localStorage` by hand.
- **Event modifiers in markup.** `submit|prevent` and `keydown|key-[enter]` handle default prevention and keyboard access in the binding itself, so handlers contain only app logic.

### Performance

Rouse's performance lands between the lean reactive libraries and the larger SPA frameworks:

- **Bundle size:** 23 KB gzipped, compared with about 10 KB for Preact and Solid and 29–49 KB for Vue and React. Rouse ships its runtime as a prebuilt library, so it can't compile templates away the way Solid does.
- **Load:** first and largest contentful paint follow bundle size, so Rouse loads a little slower than Preact and Solid and faster than Vue and React. Static content in `index.html` can paint before any JavaScript runs.
- **Runtime:** CPU use during scripted searches and forecast toggles is on par with Preact, Solid, Vue and React. Rouse's reactivity is fine-grained: a change updates only the bindings that read the changed state, without diffing a component tree.

Measured with the [framework-benchmarks](https://github.com/lissy93/framework-benchmarks) suite.

## License

MIT. See [LICENSE](LICENSE).
