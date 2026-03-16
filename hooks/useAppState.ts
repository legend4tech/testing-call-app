import { useEffect, useRef } from "react";
import { AppState, AppStateStatus } from "react-native";

import { setState } from "@/redux/reducers/userSlice";
import { RootState } from "@/redux/store";
import { useDispatch, useSelector } from "react-redux";
// import useAuth from "./auth/useAuth";

const INACTIVITY_TIMEOUT = 5 * 60 * 1000; // 5 minutes in milliseconds

const useAppState = () => {
  const dispatch = useDispatch();
	const { userInfo } = useSelector((state: RootState) => state.user)

  const appState = useRef(AppState.currentState);
  const lastActiveTimeRef = useRef(Date.now());
  const timeoutRef = useRef<any>(null);
  
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (appState.current.match(/active/) && nextAppState.match(/inactive|background/)) {
        // App is going to background or inactive, store current time
        lastActiveTimeRef.current = Date.now();
        
        // Set timeout to check for inactivity while in background
        if (userInfo && timeoutRef.current === null) {
          timeoutRef.current = setTimeout(() => {
            const timeAway = Date.now() - lastActiveTimeRef.current;
            if (timeAway > INACTIVITY_TIMEOUT) {
              dispatch(setState({key: 'isUserLockedOut', value: true}));
            }
            timeoutRef.current = null;
          }, INACTIVITY_TIMEOUT);
        }
      } else if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
        // App becoming active again
        const timeAway = Date.now() - lastActiveTimeRef.current;
        
        // Clear any pending timeout
        if (timeoutRef.current !== null) {
          clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
        }
        
        // Check if user should be locked out
        if (timeAway > INACTIVITY_TIMEOUT && userInfo) {
          dispatch(setState({key: 'isUserLockedOut', value: true}));
        }
      }
      appState.current = nextAppState;
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription.remove();
      // Clean up timeout on unmount
      if (timeoutRef.current !== null) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [dispatch, userInfo]);
};

export default useAppState;