import BackButton from "@/components/buttons/BackButton";
import GradientBtn from "@/components/buttons/GradientBtn";
import OTPFormField from "@/components/formatting/OTPFormField";
import Typography from "@/components/formatting/Typography";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import { getStoredItem } from "@/helpers/utils/appmmkvStorage";
import { apiCall, ApiResponse, handleError, makeRequest } from "@/helpers/utils/request";
import timer from "@/helpers/utils/utils";
import useAuth, { PhonePayload } from "@/hooks/useAuth";
import { setState } from "@/redux/reducers/userSlice";
import { RootState, store } from "@/redux/store";
import { PinPayload } from "@/services/authServices";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useMutation } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  TouchableNativeFeedback,
  View
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
type ConfirmPhoneFormValues = {
  code: string;
};
export type SessionData = string;

const ConfirmPhone = () => {
  const router = useRouter();
  const { pinId, type, edit } = useLocalSearchParams();
  const [recoverySessionId, setRecoverySessionId] = useState("")
const {userAccounts}=useSelector((state:RootState)=>state.user)
  const [countDownSeconds, setCountDownSeconds] = useState(60);
  const [pinCodeId, setPinCodeId] = useState("");
  const VERIFY_TIMER_KEY = "otpTargetTime";
  const [targetTime, setTargetTime] = useState<number>(Date.now() + 60 * 1000);
  const { forgotPin } = useSelector((state: RootState) => state.user);
  const dispatch = useDispatch();
  const { control, handleSubmit, watch } = useForm<ConfirmPhoneFormValues>();
  const { verifyPin, isVerifying, isPending: resending } = useAuth();
  const getCode = watch("code")
  const insets = useSafeAreaInsets();

  const userNum = useSelector((state: RootState) => state.user.userNumber);
  const { mutate: resend,  } = useMutation<
    ApiResponse<any>,
    Error,
    PhonePayload
  >({
    mutationFn: (num) =>
      makeRequest(
        "POST",
        `${forgotPin ? "/user/pin/init-reset" : "/auth/onboard-phone"}`,
        num
      ),
    // onSuccess: (data) => {

    //   setPinCodeId(data?.data?.pin_id);

    //   dispatch(setState({ key: "userInfo", value: data?.data?.user }));
    
    // },
    // onError: (error: any) => {
    //   handleError(error);
    // },
    onSuccess: async (data) => {
      const newAccount = data?.data?.user;
    
      // Store pin id
      setPinCodeId(data?.data?.pin_id);
    
      // Update userInfo
      dispatch(setState({ key: "userInfo", value: newAccount }));
    
      // ✅ Update userAccounts when adding a new account (signup)
      const state = store.getState();
      const currentAccounts = Array.isArray(state.user.userAccounts) ? state.user.userAccounts : [];
    
      // ✅ Check if account already exists
      const accountExists = currentAccounts.some(
        (acc) => acc.id === newAccount.id
      );
    
      // ✅ Add new account if it doesn't exist, or update existing account
      const updatedAccounts = accountExists
        ? currentAccounts.map((acc) => acc.id === newAccount.id ? newAccount : acc)
        : [...currentAccounts, newAccount];
    
      // ✅ Update Redux state (this will auto-persist via redux-persist)
      dispatch(setState({ key: "userAccounts", value: updatedAccounts }));
    },
    
     onError: (error: any) => {
      handleError(error);
    },
    
  });

  const { mutate: verifyRecover, isPending } = useMutation({
    mutationFn: (data: any) => apiCall("/user/recovery/verify-phone-otp", "POST", data),
    onSuccess: (data) => {

      if (data?.success) {
        dispatch(setState({ key: "userInfo", value: data.data.user }))

        router.push('/Pin/RecoverAcct_Pin');
      }
    },
    onError: (error) => {
      handleError(error)
    }

  })
  const cleanedPinId = Array.isArray(pinId) ? pinId[0] : pinId;
  const onSubmit = (data: { code: string }) => {
    if (!pinId) return;
    const pin: PinPayload = {
      pin_id: pinCodeId,
      otp_code: data.code.trim(),
      phone_number: userNum,
    };

    const recoverPin = {
      pin_id: cleanedPinId,
      code: data.code,
    };
    if (type === "recoveryPhonePin") {
      //todo
      const datas = { recovery_session_id: recoverySessionId, otp_code: data.code.trim(), pin_id: pinCodeId }
      verifyRecover(datas)
    } else if (forgotPin) {
      verifyPin(recoverPin);
    } else {
      verifyPin(pin);
    }
  };

  const resendCode = async function () {
    if (countDownSeconds > 0) return;
    resend({ phone_number: userNum });
    const newTime = Date.now() + 60 * 1000;
    setTargetTime(newTime);
    setCountDownSeconds(60);
    await AsyncStorage.setItem(VERIFY_TIMER_KEY, newTime.toString());
  };

  // Persist timer across sessions
  const initTimer = async () => {
    const storedTime = await AsyncStorage.getItem(VERIFY_TIMER_KEY);
    const savedTime = storedTime ? parseInt(storedTime) : 0;

    const currentTime = Date.now();

    if (savedTime && savedTime > currentTime) {
      setTargetTime(savedTime);
      setCountDownSeconds(Math.floor((savedTime - currentTime) / 1000));
    } else {
      const newTime = currentTime + 60 * 1000;
      setTargetTime(newTime);
      setCountDownSeconds(60);
      await AsyncStorage.setItem(VERIFY_TIMER_KEY, newTime.toString());
    }
  };

  useEffect(() => {
    const recoverySession = getStoredItem("recovery_session_id")
    if (recoverySession) {
      setRecoverySessionId(recoverySession)
    }
    initTimer();
    setPinCodeId(cleanedPinId);
  }, [recoverySessionId]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      const diff = Math.floor((targetTime - Date.now()) / 1000);
      setCountDownSeconds(diff > 0 ? diff : 0);
    }, 1000);

    return () => clearInterval(intervalId);
  }, [targetTime]);
  const handleClickButton = function () {
    if (countDownSeconds > 0) return;
    router.back()
  }

  return (
    <Wrapper useBottomSafeArea={false}>
      <TouchableNativeFeedback onPress={Keyboard.dismiss} accessible={false}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1, height: '100%', backgroundColor: Colors.primary.main }}
        >
          <BackButton handlePress={handleClickButton} />
          <View className="flex-1 mt-6 h-full pb-10 w-full">
            <View className="px-14">
              <Typography align="center" weight="800" size={24} color="#b5b5b5">
                Enter the code we sent to your phone number
              </Typography>
            </View>
            <View className="mt-16 flex-1 px-8">
              <OTPFormField
                control={control}
                editable={!isVerifying || !isPending}
                name="code"
                onSubmitEditing={handleSubmit(onSubmit)}
                placeholder="••••••"
                placeholderFontSize={50}
                keyboardType="numeric"
              />
              <View className="flex-row  justify-center items-center">
                <Typography> Didn’t get code?</Typography>
                <Pressable
                  onPress={resendCode}
                  className="text-base  text-center text-tertiary-200 font-nmedium"
                >
                  <Typography
                    color={countDownSeconds > 0 ? Colors.gray.medium : Colors.primary.blue}
                    size={16}
                    weight="500"
                    style={{ marginLeft: 9, marginRight: 4 }}
                  >
                    {resending ? "Resending code..." : "Resend code in"}
                  </Typography>
                </Pressable>
                <Typography weight="500" color={Colors.primary.blue} >
                  {timer(countDownSeconds)}
                </Typography>
              </View>
            </View>

            <View style={{ position: "absolute", right: 20, left: 20, bottom: insets.bottom }}>
              <GradientBtn
                isLoading={isVerifying || isPending}
                disabled={isVerifying || !getCode}
                title="Next"
                handlePress={handleSubmit(onSubmit)}
                size={16}
                weight="600"
                color="#fff"
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </TouchableNativeFeedback>
    </Wrapper>
  );
};

export default ConfirmPhone;
