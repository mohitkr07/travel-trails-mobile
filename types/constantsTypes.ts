type ChipOption = {
  key: string;
  label: string;
  icon: string;
};

type ChipsOptions = {
  TRIP_TYPE_CHIP_OPTIONS: ChipOption[];
  COMPANION_CHIP_OPTIONS: ChipOption[];
  VIBE_CHIP_OPTIONS: ChipOption[];
};

type OTPPayload =
  | { phone: string; otp: string }
  | { email: string; otp: string };

type TAppSliceState = {
  bottomSheetContent?: TBottomSheetContent | null;
  bottomSheetIndex: number;
  loginMethod: "phone" | "email";
  errorMsg?: string;
  chipVisible?: boolean;
  globalLoaderOn?: boolean;
};

type TBottomSheetContent =
  | "otpVerify"
  | "emailVerify"
  | "profilePic"
  | "tripSurvey";

type TAPI_STATUS = {
  IDLE: "idle";
  LOADING: "loading";
  SUCCESS: "success";
  ERROR: "error";
};

type TAUTH_STATUS = TAPI_STATUS[keyof TAPI_STATUS];

// ─── Auth State (synced with backend JWT flow) ───
type AuthState = {
  isAuthenticated: boolean;
  isOnboardingComplete: boolean;
  accessToken?: string | null;
  refreshToken?: string | null;
  mobile: string;
  email: string;
  countryCode: string;
  requestOtpLoading?: TAUTH_STATUS;
  verifyOtpLoading?: TAUTH_STATUS;
  refreshTokenLoading?: TAUTH_STATUS;
};

// ─── User Profile (matches GET /profile response) ───
type UserProfile = {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  phoneCountryCode: string | null;
  avatarUrl: string | null;
  role: "CUSTOMER" | "OPERATOR" | "ADMIN";
  homeCity: string | null;
  country: string | null;
  dob: string | null;
  gender: string | null;
  preferredTravel: string | null;
  tripTypes: string[] | null;
  budgetLevel: string | null;
  emergencyContact: { name?: string; phone?: string } | null;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  onboardedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

// ─── Profile Slice State ───
type ProfileState = {
  user: UserProfile | null;
  profileLoading: TAUTH_STATUS;
  onboardLoading: TAUTH_STATUS;
};

// ─── Onboarding DTOs (matches backend) ───
type CustomerOnboardDto = {
  name: string;
  email?: string;
  phone?: string;
  phoneCountryCode?: string;
  country?: string;
  homeCity?: string;
  preferredTravel?: string;
  tripTypes?: string[];
  budgetLevel?: string;
  emergencyContact?: { name?: string; phone?: string };
};

type ProfileOnboardDto = {
  name: string;
  dob?: string;
  gender?: string;
};

export type {
  ChipOption,
  ChipsOptions,
  OTPPayload,
  TAppSliceState,
  TBottomSheetContent,
  TAPI_STATUS,
  TAUTH_STATUS,
  AuthState,
  ProfileState,
  UserProfile,
  CustomerOnboardDto,
  ProfileOnboardDto,
};
