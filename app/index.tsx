/* eslint-disable react-hooks/exhaustive-deps */
import { RootState } from "@/redux/store";
import { getData } from "@/helpers/utils/storage";
import { logout } from "@/redux/reducers/userSlice";
import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

const Index = () => {
  const dispatch = useDispatch();
  const { userInfo, onBoardingCompleted } = useSelector(
    (state: RootState) => state.user
  );
  const [authChecked, setAuthChecked] = useState(false);

  // Sync auth state: if userInfo exists but token is missing, user needs to re-login
  useEffect(() => {
    const checkAuthSync = async () => {
      if (!userInfo) {
        setAuthChecked(true);
        return;
      }
      const token = await getData<string>("userToken");
      const hasValidToken =
        token &&
        typeof token === "string" &&
        token.trim() !== "" &&
        token !== "null" &&
        token !== "undefined";
      if (!hasValidToken) {
        dispatch(logout());
      }
      setAuthChecked(true);
    };
    checkAuthSync();
  }, [userInfo?.id, dispatch]);

  if (!authChecked) {
    return null; // Brief loading while checking auth
  }

  if (onBoardingCompleted) {
    if (userInfo) return <Redirect href="/(tabs)/Home" />;
    return <Redirect href="/(auth)/phoneNumber/phone" />;
  } else {
    return <Redirect href="/(auth)/Onboarding" />;
  }
};
export default Index;
