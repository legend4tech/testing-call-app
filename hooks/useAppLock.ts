// // hooks/useAppLock.ts
// import { setState } from "@/redux/reducers/userSlice";
// import { RootState } from "@/redux/store";
// import { useRouter } from "expo-router";
// import { useEffect, useRef } from "react";
// import { AppState, AppStateStatus } from "react-native";
// import { useDispatch, useSelector } from "react-redux";

// export const useAppLock = () => {
//   const appState = useRef<AppStateStatus>(AppState.currentState);
//   const dispatch = useDispatch();
//   const { userInfo, isUserLockedOut } = useSelector((state: RootState) => state.user);
//   const router = useRouter();

//   useEffect(() => {
//     const subscription = AppState.addEventListener("change", (nextAppState) => {
//       const prevAppState = appState.current;

//       const isComingBack =
//         (prevAppState === "background" || prevAppState === "inactive") &&
//         nextAppState === "active";

//       const isGoingToBackground =
//         nextAppState === "background" || nextAppState === "inactive";

//       if (isGoingToBackground && userInfo?.has_pin_set) {
//         dispatch(setState({ key: "isUserLockedOut", value: true }));
//       }

//       if (isComingBack && userInfo?.has_pin_set) {
//         dispatch(setState({ key: "isUserLockedOut", value: true }));
//       }

//       appState.current = nextAppState;
//     });

//     return () => subscription.remove();
//   }, [userInfo]);

//   // useEffect(() => {
//   //   if (isUserLockedOut && userInfo?.has_pin_set) {
//   //     router.replace("/Pin/Enter_Pin");
//   //   }
//   // }, [isUserLockedOut, userInfo]);
// };
