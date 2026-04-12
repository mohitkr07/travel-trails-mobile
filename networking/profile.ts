import { CustomerOnboardDto, ProfileOnboardDto } from "@/types/constantsTypes";
import { createAsyncThunk } from "@reduxjs/toolkit";
import API from "./axios";

/**
 * Fetch current user profile.
 * GET /profile → returns role-specific profile data
 */
export const getProfileAsync = createAsyncThunk(
  "profile/getProfile",
  async (_, { rejectWithValue }) => {
    try {
      const res = await API.get("/profile");
      return res.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.message || "Failed to fetch profile",
      );
    }
  },
);

/**
 * Initial profile onboarding (name, dob, gender).
 * POST /profile/onboard
 */
export const onboardProfileAsync = createAsyncThunk(
  "profile/onboardProfile",
  async (data: ProfileOnboardDto, { rejectWithValue }) => {
    try {
      const res = await API.post("/profile/onboard", data);
      return res.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.message || "Failed to onboard profile",
      );
    }
  },
);

/**
 * Full customer onboarding with preferences.
 * POST /onboarding/customer
 */
export const onboardCustomerAsync = createAsyncThunk(
  "profile/onboardCustomer",
  async (data: CustomerOnboardDto, { rejectWithValue }) => {
    try {
      const res = await API.post("/onboarding/customer", data);
      return res.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.message || "Failed to complete onboarding",
      );
    }
  },
);

/**
 * Update avatar.
 * PUT /profile/avatar
 */
export const updateAvatarAsync = createAsyncThunk(
  "profile/updateAvatar",
  async (
    data: { avatarUrl: string; avatarKey: string },
    { rejectWithValue },
  ) => {
    try {
      const res = await API.put("/profile/avatar", data);
      return res.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.message || "Failed to update avatar",
      );
    }
  },
);
