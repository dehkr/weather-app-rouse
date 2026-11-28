# Weather App (Rouse)

This is a [Rouse](https://github.com/dehkr/rouse) port of the weather app from [lissy93/framework-benchmarks](https://github.com/lissy93/framework-benchmarks), which built the same app in over a dozen different frontend frameworks. It searches a city, shows current conditions and a 7-day forecast from [Open-Meteo](https://open-meteo.com), and remembers the last location.

## Rouse approach

Rouse is built for server-rendered HTML. The markup lives in `index.html` as plain HTML with `data-rz-*` bindings, so the JavaScript holds only state and behavior. Rouse has no components, no virtual DOM and no template compiler. It works without a build step; this port uses Vite only for the dev server and bundling.

### Structure

- The **React**, **Preact**, **Solid** and **Vue** ports split the same UI into seven or eight components and pass state down through props and callbacks.
- The **Alpine** port keeps all state in one `x-data` object.
- **Rouse** sits between the two: a shared store for request state, and two scopes that each own one part of the page.

```text
weather-app-rouse/
├── src/
│   ├── scopes/
│   │   ├── weather-results.js     # Derived view values
│   │   └── weather-search.js      # Query, saved location, startup, requests
│   ├── services/
│   │   └── weather-service.js     # Geocoding and forecast requests
│   ├── utils/
│   │   └── weather-utils.js       # Formatting for weather data
│   └── main.js                    # App setup and the shared `weather` store
└── index.html                     # All markup, bound to state via attributes
```

### How Rouse features benefit the app

#### 1. Shared store instead of passing props

- `app.store('weather')` holds the request status, data and error message.
- Both scopes read the store, and markup binds it directly (`data-rz-attr="disabled: @weather.isLoading"`).
- Getters such as `isLoading` and `isReady` derive display state from `status` in one place.

#### 2. Request cancellation with `app.fetch()`

- Every request uses the same `abortKey`, so a new search cancels the one still in flight.
- Passing the scope's `term` signal cancels requests when the scope tears down.
- `app.fetch()` returns `{ data, error }` instead of throwing, so `WeatherService.request()` maps every failure to a user-facing message in one place.
- The React, Preact, Solid, Vue and Alpine ports don't cancel requests, so an earlier search that responds late can overwrite a newer one.

#### 3. `selection()` for the expanded forecast day

- `selection({ clearOn: () => weather.data })` tracks which day is expanded without writing into the forecast data.
- `clearOn` collapses the expanded day when new results arrive.
- Markup binds `active: days.isSelected`. A toggle re-runs only the bindings whose result changes: the day that opens and the day that closes.
- The React and Vue ports keep an active index in the parent component and pass `isActive` to every item. Each toggle re-renders the parent list, which compares every item's props to find the two that changed.

#### 4. Persistence in one declaration

- `reactive({ location: '' }, { persist: 'local', persistKey: 'weather-app:rouse' })` saves and restores the last location.
- The React, Preact, Solid, Vue and Alpine ports read and write `localStorage` by hand.

#### 5. Event modifiers in markup

- `submit|prevent` handles default prevention in the binding.
- `keydown|key-[enter]` handles keyboard access in the binding.
- Handlers contain only app logic.

### Performance

Rouse's performance lands between the lean reactive libraries and the larger SPA frameworks:

- **Bundle size:** 23 KB gzipped, compared with about 10 KB for Preact and Solid and 29–49 KB for Vue and React. Rouse ships its runtime as a prebuilt library, so it can't compile templates away the way Solid does.
- **Load:** first and largest contentful paint follow bundle size, so Rouse loads a little slower than Preact and Solid and faster than Vue and React. Static content in `index.html` can paint before any JavaScript runs.
- **Runtime:** CPU use during scripted searches and forecast toggles is on par with Preact, Solid, Vue and React. Rouse's reactivity is fine-grained: a change updates only the bindings that read the changed state, without diffing a component tree.

Measured with the [framework-benchmarks](https://github.com/lissy93/framework-benchmarks) suite.

## License

MIT. See [LICENSE](LICENSE).
