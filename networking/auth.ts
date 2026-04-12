import { createAsyncThunk } from "@reduxjs/toolkit";
import API from "./axios";
import { getRefreshToken, saveTokens } from "@/utils/tokenStorage";

/**
 * Request OTP via phone.
 * Backend expects: { phone, mode: "phone", countryCode }
 */
export const requestOtpViaPhone = createAsyncThunk(
  "auth/requestOtpPhone",
  async (
    { phone, countryCode }: { phone: string; countryCode: string },
    { rejectWithValue },
  ) => {
    try {
      const res = await API.post("/auth/request-otp", {
        phone,
        mode: "phone",
        countryCode,
      });
      return res.data;
    } catch (error: any) {
      const message = error?.response?.data?.message || "Failed to send OTP";
      return rejectWithValue(message);
    }
  },
);

/**
 * Request OTP via email.
 * Backend expects: { email, mode: "email" }
 */
export const requestOtpViaEmail = createAsyncThunk(
  "auth/requestOtpEmail",
  async (email: string, { rejectWithValue }) => {
    try {
      const res = await API.post("/auth/request-otp", {
        email,
        mode: "email",
      });
      return res.data;
    } catch (error: any) {
      const message = error?.response?.data?.message || "Failed to send OTP";
      return rejectWithValue(message);
    }
  },
);

/**
 * Verify OTP via phone.
 * Backend returns: { message, accessToken, refreshToken } (for mobile)
 */
export const verifyOtpViaPhone = createAsyncThunk(
  "auth/verifyOtpPhone",
  async (
    {
      phone,
      otp,
      countryCode,
    }: { phone: string; otp: string; countryCode: string },
    { rejectWithValue },
  ) => {
    try {
      const res = await API.post("/auth/verify-otp", {
        phone,
        otp,
        mode: "phone",
        countryCode,
      });
      return res.data;
    } catch (error: any) {
      const message = error?.response?.data?.message || "Invalid OTP";
      return rejectWithValue(message);
    }
  },
);

/**
 * Verify OTP via email.
 * Backend returns: { message, accessToken, refreshToken }
 */
export const verifyOtpViaEmail = createAsyncThunk(
  "auth/verifyOtpEmail",
  async (
    { email, otp }: { email: string; otp: string },
    { rejectWithValue },
  ) => {
    try {
      const res = await API.post("/auth/verify-otp", {
        email,
        otp,
        mode: "email",
      });
      return res.data;
    } catch (error: any) {
      const message = error?.response?.data?.message || "Invalid OTP";
      return rejectWithValue(message);
    }
  },
);

/**
 * Refresh access token using refresh token from SecureStore.
 */
export const refreshAccessToken = async () => {
  try {
    const refreshToken = await getRefreshToken();
    if (!refreshToken) {
      throw new Error("No refresh token available");
    }
    const res = await API.post("/auth/refresh-access-token", { refreshToken });
    const { accessToken, refreshToken: newRefreshToken } = res.data;
    await saveTokens(accessToken, newRefreshToken || refreshToken);
    return res.data;
  } catch (error) {
    console.error("Error refreshing access token:", error);
    throw error;
  }
};

export const refreshAccessTokenAsync = createAsyncThunk(
  "auth/refreshAccessToken",
  async (_, { rejectWithValue }) => {
    try {
      return await refreshAccessToken();
    } catch (error: any) {
      return rejectWithValue("Session expired");
    }
  },
);
