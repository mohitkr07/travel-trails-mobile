import { API_STATUS } from "@/constants/constants";
import {
  getProfileAsync,
  onboardCustomerAsync,
  onboardProfileAsync,
} from "@/networking/profile";
import { ProfileState, UserProfile } from "@/types/constantsTypes";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

const initialState: ProfileState = {
  user: null,
  profileLoading: API_STATUS.IDLE,
  onboardLoading: API_STATUS.IDLE,
};

export const profileSlice = createSlice({
  name: "profile",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<UserProfile>) => {
      state.user = action.payload;
    },
    clearUser: (state) => {
      state.user = null;
      state.profileLoading = API_STATUS.IDLE;
      state.onboardLoading = API_STATUS.IDLE;
    },
  },
  extraReducers: (builder) => {
    builder
      // ── Get Profile ──
      .addCase(getProfileAsync.pending, (state) => {
        state.profileLoading = API_STATUS.LOADING;
      })
      .addCase(getProfileAsync.fulfilled, (state, action) => {
        state.profileLoading = API_STATUS.SUCCESS;
        state.user = action.payload;
      })
      .addCase(getProfileAsync.rejected, (state) => {
        state.profileLoading = API_STATUS.ERROR;
      })

      // ── Onboard Profile (basic: name, dob, gender) ──
      .addCase(onboardProfileAsync.pending, (state) => {
        state.onboardLoading = API_STATUS.LOADING;
      })
      .addCase(onboardProfileAsync.fulfilled, (state) => {
        state.onboardLoading = API_STATUS.SUCCESS;
      })
      .addCase(onboardProfileAsync.rejected, (state) => {
        state.onboardLoading = API_STATUS.ERROR;
      })

      // ── Onboard Customer (full onboarding with preferences) ──
      .addCase(onboardCustomerAsync.pending, (state) => {
        state.onboardLoading = API_STATUS.LOADING;
      })
      .addCase(onboardCustomerAsync.fulfilled, (state) => {
        state.onboardLoading = API_STATUS.SUCCESS;
      })
      .addCase(onboardCustomerAsync.rejected, (state) => {
        state.onboardLoading = API_STATUS.ERROR;
      });
  },
});

export const { setUser, clearUser } = profileSlice.actions;
export default profileSlice.reducer;
