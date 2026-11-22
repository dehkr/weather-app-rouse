/**
 * Shared weather state, written by the search scope and read by the results scope.
 */
export const createWeatherStore = () => ({
  status: 'idle', // 'idle' | 'loading' | 'error' | 'ready'
  errorMessage: '',
  data: null,

  get isLoading() { return this.status === 'loading'; },
  get isError() { return this.status === 'error'; },
  get isReady() { return this.status === 'ready'; }
});
