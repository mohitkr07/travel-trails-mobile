import { createSlice, PayloadAction } from "@reduxjs/toolkit";

const MAX_RECENTLY_VIEWED = 20;
const MAX_RECENT_SEARCHES = 10;

interface PersistedState {
  isAuthenticated: boolean;
  isOnboardingComplete: boolean;
  /** Recently viewed tour slugs (most recent first) */
  recentlyViewed: string[];
  /** Recent search queries (most recent first) */
  recentSearches: string[];
}

const initialState: PersistedState = {
  isAuthenticated: false,
  isOnboardingComplete: false,
  recentlyViewed: [],
  recentSearches: [],
};

export const persistedSlice = createSlice({
  name: "persisted",
  initialState,
  reducers: {
    setIsAuthenticated: (state, action: PayloadAction<boolean>) => {
      state.isAuthenticated = action.payload;
    },
    setIsOnboardingComplete: (state, action: PayloadAction<boolean>) => {
      state.isOnboardingComplete = action.payload;
    },
    clearPersistedState: (state) => {
      state.isAuthenticated = false;
      state.isOnboardingComplete = false;
    },

    /** Track a viewed tour (deduplicates and caps at MAX) */
    addRecentlyViewed: (state, action: PayloadAction<string>) => {
      const slug = action.payload;
      state.recentlyViewed = [
        slug,
        ...state.recentlyViewed.filter((s) => s !== slug),
      ].slice(0, MAX_RECENTLY_VIEWED);
    },

    /** Track a search query (deduplicates and caps at MAX) */
    addRecentSearch: (state, action: PayloadAction<string>) => {
      const query = action.payload.trim();
      if (!query) return;
      state.recentSearches = [
        query,
        ...state.recentSearches.filter((q) => q !== query),
      ].slice(0, MAX_RECENT_SEARCHES);
    },

    /** Remove a single recent search */
    removeRecentSearch: (state, action: PayloadAction<string>) => {
      state.recentSearches = state.recentSearches.filter(
        (q) => q !== action.payload,
      );
    },

    /** Clear all recent searches */
    clearRecentSearches: (state) => {
      state.recentSearches = [];
    },
  },
});

export const {
  setIsAuthenticated,
  setIsOnboardingComplete,
  clearPersistedState,
  addRecentlyViewed,
  addRecentSearch,
  removeRecentSearch,
  clearRecentSearches,
} = persistedSlice.actions;

export default persistedSlice.reducer;
