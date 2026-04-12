import { API_STATUS } from "@/constants/constants";
import {
  refreshAccessTokenAsync,
  requestOtpViaEmail,
  requestOtpViaPhone,
  verifyOtpViaEmail,
  verifyOtpViaPhone,
} from "@/networking/auth";
import { AuthState } from "@/types/constantsTypes";
import { clearTokens, saveTokens } from "@/utils/tokenStorage";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

const initialState: AuthState = {
  isAuthenticated: false,
  isOnboardingComplete: false,
  accessToken: null,
  refreshToken: null,
  mobile: "",
  email: "",
  countryCode: "91",
  requestOtpLoading: API_STATUS.IDLE,
  verifyOtpLoading: API_STATUS.IDLE,
  refreshTokenLoading: API_STATUS.IDLE,
};

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setMobile: (state, action: PayloadAction<string>) => {
      state.mobile = action.payload;
    },
    setEmail: (state, action: PayloadAction<string>) => {
      state.email = action.payload;
    },
    setCountryCode: (state, action: PayloadAction<string>) => {
      state.countryCode = action.payload;
    },
    setIsOnboardingComplete: (state, action: PayloadAction<boolean>) => {
      state.isOnboardingComplete = action.payload;
    },
    loginSuccess: (
      state,
      action: PayloadAction<{
        accessToken: string;
        refreshToken: string;
      }>,
    ) => {
      state.isAuthenticated = true;
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.isOnboardingComplete = false;
      state.accessToken = null;
      state.refreshToken = null;
      state.mobile = "";
      state.email = "";
      clearTokens();
    },
    resetOtpStatus: (state) => {
      state.requestOtpLoading = API_STATUS.IDLE;
      state.verifyOtpLoading = API_STATUS.IDLE;
    },
  },
  extraReducers: (builder) => {
    builder
      // ── Request OTP (Email) ──
      .addCase(requestOtpViaEmail.pending, (state) => {
        state.requestOtpLoading = API_STATUS.LOADING;
      })
      .addCase(requestOtpViaEmail.fulfilled, (state) => {
        state.requestOtpLoading = API_STATUS.SUCCESS;
      })
      .addCase(requestOtpViaEmail.rejected, (state) => {
        state.requestOtpLoading = API_STATUS.ERROR;
      })

      // ── Verify OTP (Email) ──
      .addCase(verifyOtpViaEmail.pending, (state) => {
        state.verifyOtpLoading = API_STATUS.LOADING;
      })
      .addCase(verifyOtpViaEmail.fulfilled, (state, action) => {
        state.verifyOtpLoading = API_STATUS.SUCCESS;
        const { accessToken, refreshToken } = action.payload;
        if (accessToken && refreshToken) {
          state.isAuthenticated = true;
          state.accessToken = accessToken;
          state.refreshToken = refreshToken;
          saveTokens(accessToken, refreshToken);
        }
      })
      .addCase(verifyOtpViaEmail.rejected, (state) => {
        state.verifyOtpLoading = API_STATUS.ERROR;
      })

      // ── Request OTP (Phone) ──
      .addCase(requestOtpViaPhone.pending, (state) => {
        state.requestOtpLoading = API_STATUS.LOADING;
      })
      .addCase(requestOtpViaPhone.fulfilled, (state) => {
        state.requestOtpLoading = API_STATUS.SUCCESS;
      })
      .addCase(requestOtpViaPhone.rejected, (state) => {
        state.requestOtpLoading = API_STATUS.ERROR;
      })

      // ── Verify OTP (Phone) ──
      .addCase(verifyOtpViaPhone.pending, (state) => {
        state.verifyOtpLoading = API_STATUS.LOADING;
      })
      .addCase(verifyOtpViaPhone.fulfilled, (state, action) => {
        state.verifyOtpLoading = API_STATUS.SUCCESS;
        const { accessToken, refreshToken } = action.payload;
        if (accessToken && refreshToken) {
          state.isAuthenticated = true;
          state.accessToken = accessToken;
          state.refreshToken = refreshToken;
          saveTokens(accessToken, refreshToken);
        }
      })
      .addCase(verifyOtpViaPhone.rejected, (state) => {
        state.verifyOtpLoading = API_STATUS.ERROR;
      })

      // ── Refresh Token ──
      .addCase(refreshAccessTokenAsync.pending, (state) => {
        state.refreshTokenLoading = API_STATUS.LOADING;
      })
      .addCase(refreshAccessTokenAsync.fulfilled, (state) => {
        state.refreshTokenLoading = API_STATUS.SUCCESS;
      })
      .addCase(refreshAccessTokenAsync.rejected, (state) => {
        state.refreshTokenLoading = API_STATUS.ERROR;
        // Failed refresh = session expired
        state.isAuthenticated = false;
        state.isOnboardingComplete = false;
        state.accessToken = null;
        state.refreshToken = null;
      });
  },
});

export const {
  setEmail,
  setMobile,
  setCountryCode,
  loginSuccess,
  logout,
  setIsOnboardingComplete,
  resetOtpStatus,
} = authSlice.actions;
export default authSlice.reducer;
