import { TAPI_STATUS } from "@/types/constantsTypes";

// Environment-aware API base URL
// Dev: use local IP for device testing
// Prod: use production API
const __DEV__ = process.env.NODE_ENV !== "production";

export const BASE_URL = __DEV__
  ? "http://192.168.1.114:4001"
  : "https://api.safarify.app";

export const API_STATUS: TAPI_STATUS = {
  IDLE: "idle",
  LOADING: "loading",
  SUCCESS: "success",
  ERROR: "error",
} as const;

// Pagination defaults
export const PAGE_SIZE = 12;

// Image quality for expo-image
export const IMAGE_QUALITY = {
  thumbnail: 0.6,
  card: 0.7,
  hero: 0.85,
  full: 1,
} as const;
