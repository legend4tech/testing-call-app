import { ReduxMMKVStorage } from "@/helpers/utils/reduxmmkvStorage";
import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { persistReducer, persistStore } from "redux-persist";
import callSlice from "./reducers/callSlice";
import cartSlice from "./reducers/cartSlice";
import userStoreSlice from "./reducers/storeSlice";
import userSlice from "./reducers/userSlice";

const userPersistConfig = {
	key: "user",
	storage: ReduxMMKVStorage,
	version: 1,
	throttle: 2000,
};
const storePersistConfig = {
	key: "userStore",
	storage: ReduxMMKVStorage,
	version: 1,
	throttle: 2000,
};
const cartPersistConfig = {
	key: "cart",
	storage: ReduxMMKVStorage,
	version: 1,
	throttle: 2000,
};
const rootReducer = combineReducers({
	user: persistReducer(userPersistConfig, userSlice),
	call: callSlice,
	cart: persistReducer(cartPersistConfig, cartSlice),
	userStore: persistReducer(storePersistConfig, userStoreSlice),
});

export const store = configureStore({
	reducer: rootReducer,
	middleware: (getDefaultMiddleware) =>
		getDefaultMiddleware({
			serializableCheck: false,
			// immutableCheck: false,
			immutableCheck: __DEV__,
		}),
});

export const persistor = persistStore(store);
if (__DEV__) {
	persistor.subscribe(() => {
		// const { bootstrapped } = persistor.getState();
		// if (bootstrapped) {
		//   const state = store.getState();
		//   const userSize = JSON.stringify(state.user).length;
		//   const storeSize = JSON.stringify(state.userStore).length;
		//   const cartSize = JSON.stringify(state.cart).length;
		//   console.log('✅ Redux Persist complete');
		//   console.log('📦 User state size:', (userSize / 1000).toFixed(1), 'KB');
		//   console.log('📦 Store state size:', (storeSize / 1000).toFixed(1), 'KB');
		//   console.log('📦 Cart state size:', (cartSize / 1000).toFixed(1), 'KB');
		//   console.log('🛒 Cart items count:', state.cart.cart?.length || 0);
		// }
	});
}
export type RootState = ReturnType<typeof store.getState>;

export type AppDispatch = typeof store.dispatch;
