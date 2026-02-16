// Dynamic Expo config so EAS builds can inject production URLs without editing app.json.
//
// Usage (recommended): set these in EAS "Environment variables" for the build profile:
// - EXPO_PUBLIC_API_URL = https://YOUR_BACKEND_DOMAIN/api
// - EXPO_PUBLIC_ML_URL  = https://YOUR_ML_DOMAIN
//
// Local dev: leave them unset and the app will fall back to client.js defaults.

function normalizeUrl(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.endsWith('/') ? trimmed.slice(0, -1) : trimmed;
}

module.exports = ({ config }) => {
  const injectedApiUrl = normalizeUrl(process.env.EXPO_PUBLIC_API_URL);
  const injectedMlUrl = normalizeUrl(process.env.EXPO_PUBLIC_ML_URL);

  return {
    ...config,
    extra: {
      ...(config.extra || {}),
      apiUrl: injectedApiUrl ?? config.extra?.apiUrl ?? '',
      mlUrl: injectedMlUrl ?? config.extra?.mlUrl ?? '',
    },
  };
};
