import axios from 'axios';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

// NOTE:
// - Release APKs cannot reliably call your laptop's LAN IP.
// - Configure production endpoints in app.json (expo.extra.apiUrl / expo.extra.mlUrl).
// - Fallbacks keep local development working.

const DEFAULT_LOCAL_IP = '10.66.136.11';

function getExtraString(key) {
  const val = Constants?.expoConfig?.extra?.[key] ?? Constants?.manifest2?.extra?.[key];
  return typeof val === 'string' && val.trim().length > 0 ? val.trim() : null;
}

function getDefaultBaseIP() {
  return Platform.OS === 'web' ? 'localhost' : DEFAULT_LOCAL_IP;
}

function normalizeBaseUrl(url) {
  if (!url) return null;
  // allow values like "http://x:8080" or "https://api.example.com"
  return url.endsWith('/') ? url.slice(0, -1) : url;
}

const PRODUCTION_API_URL = 'https://medscan-8emf.onrender.com/api';

const configuredApiUrl = normalizeBaseUrl(getExtraString('apiUrl'));
const configuredMlUrl = normalizeBaseUrl(getExtraString('mlUrl'));

export const BASE_IP = getDefaultBaseIP();
// For release builds (APK), prefer: configured URL > production URL > local fallback
export const API_URL = configuredApiUrl ?? PRODUCTION_API_URL;
export const ML_URL = configuredMlUrl ?? `http://${BASE_IP}:8000`;

console.log('Platform:', Platform.OS, '| API URL:', API_URL, '| ML URL:', ML_URL);

const api = axios.create({
  baseURL: API_URL,
  // Don't force a global Content-Type; it breaks multipart boundary generation on RN.
  headers: {},
  timeout: 60000, // 60 second timeout — Render free tier cold starts can take 30-50s
});

// Log all requests for debugging
api.interceptors.request.use(async request => {
  try {
    const isFormData =
      !!request.data &&
      typeof request.data === 'object' &&
      ((typeof FormData !== 'undefined' && request.data instanceof FormData) ||
        // React Native FormData often exposes internal _parts
        Array.isArray(request.data._parts));
    if (isFormData) {
      // Important: don't force Content-Type, otherwise boundary may be missing on RN.
      if (request.headers) {
        delete request.headers['Content-Type'];
        delete request.headers['content-type'];
      }
    }

    const hasAuthHeader = !!(request.headers && (request.headers.Authorization || request.headers.authorization));
    if (!hasAuthHeader) {
      const token = await AsyncStorage.getItem('userToken');
      if (token) {
        request.headers = request.headers || {};
        request.headers.Authorization = `Bearer ${token}`;
      }
    }
  } catch (e) {
    // Ignore storage/token errors; request will go out without auth.
  }

  const authPresent = !!(request.headers && (request.headers.Authorization || request.headers.authorization));
  console.log('API Request:', request.method?.toUpperCase(), request.url, '| Auth:', authPresent ? 'yes' : 'no');
  return request;
});

api.interceptors.response.use(
  response => {
    console.log('API Response:', response.status);
    return response;
  },
  error => {
    console.log('API Error:', error.message);
    return Promise.reject(error);
  }
);

export default api;
