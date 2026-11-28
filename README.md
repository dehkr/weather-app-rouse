# Weather App (Rouse)

A [Rouse](https://github.com/dehkr/rouse) port of the weather app from [lissy93/framework-benchmarks](https://github.com/lissy93/framework-benchmarks), which built the same app in over a dozen different frontend frameworks. It searches cities, displays current conditions and a 7-day forecast from [Open-Meteo](https://open-meteo.com), and persists the last searched location.

## Architecture

Rouse is designed for server-rendered or static HTML. The markup lives in `index.html` as plain HTML with `data-rz-*` bindings, leaving JavaScript for state and behavior. There are no components, virtual DOM, or template compilers. It works without a build step (Vite is used here for the dev server and bundling).

- **Component frameworks** (**React**, **Preact**, **Solid**, **Vue**) split the UI into 7–8 components, passing state and callbacks down via props.
- The **Alpine** port keeps all state inside a single `x-data` object.
- **Rouse** sits in the middle: a shared global store manages request state, while two focused scopes own separate parts of the page.

```text
weather-app-rouse/
├── src/
│   ├── scopes/
│   │   ├── weather-results.js     # Derived view state and selection
│   │   └── weather-search.js      # Search query, persistence, startup
│   ├── services/
│   │   └── weather-service.js     # Geocoding and forecast API
│   ├── utils/
│   │   └── weather-utils.js       # Formatting for weather data
│   └── main.js                    # App setup and the shared `weather` store
└── index.html                     # Static markup with declarative bindings
```

### Key Rouse patterns in this app

#### 1. Shared store instead of prop drilling

- `app.store('weather')` holds request status, forecast data, the error message, with getters (`isLoading`, `isReady`) deriving display flags centrally.
- Both scopes read from the store, and markup binds to it directly (`data-rz-attr="disabled: @weather.isLoading"`).

#### 2. Request cancellation with `app.fetch()`

- Sharing an `abortKey` across search requests ensures a new search automatically cancels any in-flight request. This Prevents stale, slow responses from overwriting newer results (an edge case unhandled in the React, Preact, Solid, Vue, and Alpine ports).
- Passing the scope's `term` signal cancels active requests on teardown.
- `app.fetch()` returns `{ data, error }` rather than throwing, letting `WeatherService` normalize errors into user-facing messages cleanly.

#### 3. `selection()` for expanding forecast days

- `selection({ clearOn: () => weather.data })` tracks the expanded day externally without mutating forecast data, automatically collapsing when new results load.
- Binding `active: days.isSelected` updates only the two items whose state changes (the opening and closing days), whereas the React and Vue ports re-render the parent list and diff props across all items.

#### 4. Built-in state persistence

- `reactive({ location: '' }, { persist: 'local', persistKey: 'weather-app:rouse' })` handles saving and restoring the last location declaratively, replacing manual `localStorage` boilerplate used in the other ports.

#### 5. Declarative event modifiers

- Modifiers like `submit|prevent` and `keydown|key-[enter]` handle DOM mechanics directly in markup, keeping handler functions focused purely on application logic.

### Performance

Measured with the [framework-benchmarks](https://github.com/lissy93/framework-benchmarks) suite:

- **Initial paint:** Because markup lives in index.html, static UI paints immediately before any JavaScript executes.
- **App bundle size:** 23 KB gzipped—smaller than Vue and React (29–49 KB), and larger than compiler-based/minimal runtimes like Solid and Preact (~10 KB).
- **Runtime:** CPU usage during scripted searches and forecast toggles matches Preact, Solid, Vue, and React. Fine-grained reactivity updates only the specific DOM bindings reading changed state, with no component tree diffing.

## License

MIT. See [LICENSE](LICENSE).
