# Weather App (Rouse)

A [Rouse](https://github.com/dehkr/rouse) port of the weather app from [lissy93/framework-benchmarks](https://github.com/lissy93/framework-benchmarks), which built the same app in over a dozen different frontend frameworks. It searches cities, displays current conditions and a 7-day forecast from [Open-Meteo](https://open-meteo.com), and persists the last searched location.

**Live demo:** [weather-app-rouse.dehkr25.workers.dev](https://weather-app-rouse.dehkr25.workers.dev/)

## Architecture

Rouse is designed for server-rendered or static HTML. The markup lives in `index.html` as plain HTML with `data-rz-*` bindings, leaving JavaScript for state and behavior. There are no components, virtual DOM, or template compilers. It works without a build step (Vite is used here for the dev server and bundling).

- **Component frameworks** (React, Preact, Solid, Vue) split the UI into 7–8 components, passing state and callbacks down via props.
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

- `app.store('weather')` holds request status, forecast data, and the error message, with getters (`isLoading`, `isReady`) deriving display flags centrally.
- Both scopes read from the store, and markup binds to it directly (`data-rz-attr="disabled: @weather.isLoading"`).

#### 2. Request cancellation with `app.fetch()`

- Sharing an `abortKey` across search requests ensures a new search automatically cancels any in-flight request. This prevents stale, slow responses from overwriting newer results (an edge case unhandled in the React, Preact, Solid, Vue, and Alpine apps).
- Passing the scope's `term` signal cancels active requests on teardown.
- `app.fetch()` returns `{ data, error }` rather than throwing, letting `WeatherService` normalize errors into user-facing messages cleanly.

#### 3. `selection()` for expanding forecast days

- `selection({ clearOn: () => weather.data })` tracks the expanded day externally without mutating forecast data, automatically collapsing when new results load.
- Binding `active: days.isSelected` updates only the two items whose state changes (the opening and closing days), whereas the React and Vue apps re-render the parent list and diff props across all items.

#### 4. Built-in state persistence

- `reactive({ location: '' }, { persist: 'local', persistKey: 'weather-app:rouse' })` handles saving and restoring the last location declaratively, replacing manual `localStorage` boilerplate used in the other apps.

#### 5. Declarative event modifiers

- Modifiers like `submit|prevent` and `keydown|key-[enter]` handle DOM mechanics directly in markup, keeping handler functions focused purely on application logic.

## Benchmarks

Results from the [framework-benchmarks](https://github.com/lissy93/framework-benchmarks) suite, run on 2026-11-28 on an Apple M2 Max. The Rouse row comes from a local integration of this app into the suite; Rouse isn't part of the upstream repository. Each table matches the summary the suite prints for that benchmark:

```bash
python scripts/benchmark/main.py bundle-size
python scripts/benchmark/main.py source-analysis
python scripts/benchmark/main.py lighthouse -e 5
```

Raw results: [`benchmarks/2026-11-28/`](benchmarks/2026-11-28/)

### Bundle Size Benchmark Summary

| Framework | Total Size | Total Gzipped | JS Files | CSS Files | Compression |
|---|--:|--:|:-:|:-:|--:|
| alpine\* | 16.1 KB | 5.0 KB | 3 | 1 | 3.2x |
| angular | 145.3 KB | 47.4 KB | 1 | 0 | 3.1x |
| astro | 11.2 KB | 3.7 KB | 1 | 0 | 3.0x |
| geajs | 32.1 KB | 9.7 KB | 1 | 1 | 3.3x |
| jquery | 97.7 KB | 33.9 KB | 1 | 1 | 2.9x |
| lit | 58.4 KB | 15.4 KB | 1 | 1 | 3.8x |
| lume-js\* | 16.1 KB | 5.4 KB | 4 | 1 | 3.0x |
| octane | 144.8 KB | 45.5 KB | 1 | 0 | 3.2x |
| preact | 27.0 KB | 9.9 KB | 1 | 0 | 2.7x |
| qwik | 89.0 KB | 33.8 KB | 13 | 0 | 2.6x |
| react | 154.8 KB | 49.1 KB | 1 | 0 | 3.2x |
| **rouse** | **62.9 KB** | **23.3 KB** | **1** | **0** | **2.7x** |
| solid | 25.8 KB | 9.0 KB | 1 | 0 | 2.9x |
| svelte | 114.9 KB | 37.7 KB | 11 | 2 | 3.0x |
| vanilla | 20.3 KB | 5.4 KB | 3 | 0 | 3.8x |
| vanjs | 16.8 KB | 5.9 KB | 1 | 1 | 2.9x |
| vue | 74.8 KB | 28.7 KB | 1 | 0 | 2.6x |
| vue-vapor | 74.8 KB | 27.6 KB | 1 | 0 | 2.7x |

Sizes cover the built JavaScript and CSS each app serves.

\* Alpine and Lume.js load their runtime from a CDN, so their totals exclude it.

### Source Analysis Benchmark Summary

| Framework | Files | Physical LOC | Logical LOC | Complexity | Maintainability |
|---|:-:|--:|--:|--:|--:|
| alpine | 3 | 444 | 299 | 22.7 | 27.9 |
| angular | 13 | 761 | 422 | 6.8 | 48.8 |
| astro | 4 | 546 | 372 | 18.2 | 39.8 |
| geajs | 13 | 713 | 452 | 7.0 | 52.2 |
| jquery | 3 | 481 | 287 | 15.0 | 29.1 |
| lit | 8 | 1300 | 955 | 10.5 | 30.9 |
| lume-js | 4 | 321 | 234 | 16.8 | 38.7 |
| octane | 12 | 741 | 421 | 7.4 | 48.3 |
| preact | 12 | 776 | 461 | 8.4 | 48.8 |
| qwik | 16 | 754 | 415 | 5.2 | 53.9 |
| react | 13 | 762 | 438 | 6.9 | 48.8 |
| **rouse** | **5** | **417** | **285** | **12.8** | **39.1** |
| solid | 12 | 786 | 458 | 8.2 | 48.5 |
| svelte | 12 | 797 | 405 | 8.4 | 57.6 |
| vanilla | 3 | 560 | 426 | 24.7 | 23.9 |
| vanjs | 3 | 743 | 388 | 25.3 | 24.7 |
| vue | 11 | 677 | 217 | 5.2 | 62.4 |
| vue-vapor | 11 | 678 | 217 | 5.2 | 62.1 |

Complexity and Maintainability are averages per file, so the apps split into many small files score better.

### Lighthouse Benchmark Summary

| Framework | Performance | Accessibility | Best Practices | SEO | FCP | LCP |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| alpine | 99 | 100 | 100 | 90 | 1.36 s | 1.88 s |
| angular | 97 | 100 | 100 | 90 | 1.96 s | 2.30 s |
| astro | 100 | 100 | 100 | 90 | 1.18 s | 1.51 s |
| geajs | 99 | 100 | 100 | 90 | 1.52 s | 1.70 s |
| jquery | 92 | 100 | 96 | 90 | 1.96 s | 1.99 s |
| lit | 99 | 96 | 100 | 90 | 1.55 s | 1.85 s |
| lume-js | 100 | 100 | 100 | 100 | 1.18 s | 1.71 s |
| octane | 97 | 100 | 100 | 90 | 2.00 s | 2.27 s |
| preact | 100 | 100 | 100 | 90 | 1.36 s | 1.63 s |
| qwik | 99 | 96 | 100 | 90 | 1.42 s | 2.12 s |
| react | 97 | 100 | 100 | 90 | 1.96 s | 2.26 s |
| **rouse** | **99** | **100** | **100** | **90** | **1.51 s** | **1.82 s** |
| solid | 99 | 100 | 100 | 90 | 1.37 s | 1.55 s |
| svelte | 98 | 100 | 100 | 90 | 1.81 s | 2.13 s |
| vanilla | 94 | 100 | 96 | 90 | 1.25 s | 1.55 s |
| vanjs | 100 | 100 | 100 | 90 | 1.21 s | 1.40 s |
| vue | 99 | 100 | 100 | 90 | 1.66 s | 1.86 s |
| vue-vapor | 99 | 100 | 100 | 90 | 1.70 s | 1.86 s |

Averaged over 5 runs with Lighthouse 12.8.2 and simulated throttling. Compare the frameworks by their relative order (absolute times vary by machine).

## License

MIT. See [LICENSE](LICENSE).
