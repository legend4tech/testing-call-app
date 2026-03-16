// import useAuth from "./useAuth";
// import { setUserPin, verifyUserPin } from "@/services/auth.service";
// import { handleError } from "@/helpers/utils/handleError";
// import { setState } from "@/redux/slices/userSlice";
import { SecureStoragePin } from "@/general/UserPin";
import { setState } from "@/redux/reducers/userSlice";
import { RootState } from "@/redux/store";
import { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

const usePinAuth = () => {
	// const { userInfo , updateUser} = useAuth();
    const {userInfo} = useSelector((state:RootState)=>state.user)
	const [attempts, setAttempts] = useState(0);
	const otpField = useRef<any>(null);
	const dispatch = useDispatch();

	const userId = userInfo?.id || "";

	const checkIfPinSet = async () => {
		return await SecureStoragePin.hasPinSet(userId);
	};
	const setPinForCurrentUser = async (pin: string) => {

		return await SecureStoragePin.savePin(pin, userId);
	};

	const verifyPinForCurrentUser = async (pin: string) => {
		return await SecureStoragePin.verifyPin(pin, userId);
	};

	const removePinForCurrentUser = async () => {
		return await SecureStoragePin.removePin(userId);
	};

	const resetPinForCurrentUser = async (newPin: string) => {
		return await SecureStoragePin.resetPin(newPin, userId);
	};

	const goto = () => {
		setAttempts(0);
		dispatch(setState({ key: "isUserLockedOut", value: false }));
	};
	return {
		checkIfPinSet,
		setPinForCurrentUser,
		verifyPinForCurrentUser,
		removePinForCurrentUser,
		resetPinForCurrentUser,
		attempts,
		setAttempts,
		goto,
		otpField,
	};
};

export default usePinAuth;
