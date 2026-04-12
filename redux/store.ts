import { api } from "@/networking/api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { combineReducers, configureStore } from "@reduxjs/toolkit";
import {
  FLUSH,
  PAUSE,
  PERSIST,
  PersistConfig,
  persistReducer,
  persistStore,
  PURGE,
  REGISTER,
  REHYDRATE,
} from "redux-persist";
import autoMergeLevel2 from "redux-persist/lib/stateReconciler/autoMergeLevel2";
import { appSlice } from "./slices/appSlice";
import { authSlice } from "./slices/authSlice";
import { persistedSlice } from "./slices/persistedSlice";
import { profileSlice } from "./slices/profileSlice";
import { tripSurveySlice } from "./slices/tripSurveySlice";

const rootReducer = combineReducers({
  [api.reducerPath]: api.reducer,
  app: appSlice.reducer,
  tripSurvey: tripSurveySlice.reducer,
  auth: authSlice.reducer,
  profile: profileSlice.reducer,
  persisted: persistedSlice.reducer,
});

type RootReducerState = ReturnType<typeof rootReducer>;

const persistConfig: PersistConfig<RootReducerState> = {
  key: "root",
  version: 1,
  storage: AsyncStorage,
  whitelist: ["auth", "persisted"],
  // Don't persist the RTK Query cache — it's transient
  blacklist: [api.reducerPath],
  // Deep merge (level 2) ensures new fields in slices aren't lost
  // when rehydrating from an older persisted state shape
  stateReconciler: autoMergeLevel2,
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat(api.middleware),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
