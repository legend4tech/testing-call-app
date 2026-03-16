import { setState } from "@/redux/reducers/userSlice";
import { UnknownAction } from "@reduxjs/toolkit";
import { router } from "expo-router";
import { Dispatch } from "react";
import { getStoredItem, removeStoredItem } from "./appmmkvStorage";
import { apiCall } from "./request";
import showToast from "./showToast";
import { getData, storeData } from "./storage";
export interface IAction {
  name: string;
  title: string;
  subtitle: string;
  action: (code?: string) => Promise<{
    route?: any;
    message?: string;
  }>;
  showFingerprint?: boolean;
}

// export const handleActions: Record<string, IAction> = {
//   'Create_Pin': {
//     name: 'Create_Pin',
//     title: '',
//     subtitle: 'Create pin to secure your account',
//     action: async (code?: string) => {
//       await storeData("user_pin", code)
//       	await setPinForCurrentUser(code);
//       return ({
//         error: false,
//         route: '/Pin/Confirm_Pin'
//       })
//     }
//   },
//   'Confirm_Pin': {
//     name: 'Confirm_Pin',
//     title: '',
//     subtitle: 'Re-enter pin',
//     action:  async (code?: string) => {
//       const previous = await getData<string>("user_pin")
//       if (code && code === previous) {
//         storeData("user_pin", code)
//           const recoveryFlag = await getData("from_recovery");
//       if (recoveryFlag === "true") {
//         return {
//           route: '/Home'
//         }
//       }
//         return ({
//           route: '/FullName'
//         })
//       }else{
//         return ({
//           message: 'Incorrect pin'
//         })
//       }
//     }
//   },
//   'Enter_Pin': {
//     name: 'Enter_Pin',
//     title: 'Welcome back,',
//     subtitle: 'Enter pin or touch the fingerprint sensor',
//     action: async (code?: string) => {
//       const userPin = await getData<string>("user_pin")
//       if(code && code === userPin){
//         return ({
//           route: '/Home'
//         })
//       }else{
//         return ({
//           message: 'Incorrect pin'
//         })
//       }
//   },
//     showFingerprint: true
//   }
// }
// pinActions.ts
export const handleActions = (
  setPinForCurrentUser: (pin: string) => Promise<boolean>,

  forgotPin: string | null,
  dispatch: Dispatch<UnknownAction>
): Record<string, IAction> => ({
  Create_Pin: {
    name: "Create_Pin",
    title: "",
    subtitle: "Create pin to secure your account",
    action: async (code?: string) => {
      await storeData("user_pin", code);

      const res = await setPinForCurrentUser(code ?? "");

      return {
        error: false,
        route: "/Pin/Confirm_Pin",
      };
    },
  },
  Forgot_Pin: {
    name: "Create_Pin",
    title: "",
    subtitle: "Create pin to secure your account",
    action: async (code?: string) => {
      await storeData("user_pin", code);

      const res = await setPinForCurrentUser(code ?? "");

      return {
        error: false,
        route: "/Pin/Confirm_Pin",
      };
    },
  },
  RecoverAcct_Pin: {
    name: "Create_Pin",
    title: "",
    subtitle: "Create pin to secure your account",
    action: async (code?: string) => {
      await storeData("user_pin", code);

      const res = await setPinForCurrentUser(code ?? "");

      return {
        error: false,
        route: "/Pin/Confirm_Pin",
      };
    },
  },

  Change_Pin: {
    name: "Change_Pin",
    title: "",
    subtitle: "Enter current pin",
    action: async (code?: string) => {
      await storeData("user_pin", code);
      // console.log("userid frompin action", userId);
      const res = await setPinForCurrentUser(code ?? "");
 
      return {
        error: false,
        route: "/Pin/EnterNew_Pin",
      };
    },
  },
  EnterNew_Pin: {
    name: "EnterNew_Pin",
    title: "",
    subtitle: "Enter new pin",
    action: async (code?: string) => {
      await storeData("user_pin", code);

      const res = await setPinForCurrentUser(code ?? "");

      return {
        error: false,
        route: "/Pin/ReEnterNew_Pin",
      };
    },
  },
  ReEnterNew_Pin: {
    name: "EnterNew_Pin",
    title: "",
    subtitle: "Re-enter new pin",
    action: async (code?: string) => {
      await storeData("user_pin", code);
      // console.log("userid frompin action", userId);
      const res = await setPinForCurrentUser(code ?? "");

      return {
        error: false,
        route: "/PinSetSuccusfull",
      };
    },
  },
  //   'Confirm_Pin': {
  //     name: "Confirm_Pin",
  //     title: "",
  //     subtitle: "Re-enter pin",
  //     action: async (code?: string) => {
  //       const previous = await getData<string>("user_pin");
  //       if (code && code === previous) {
  //         storeData("user_pin", code);
  //         console.log(code,forgotPin)
  // if(forgotPin){
  //   const res = await apiCall("/user/pin/reset","POST",{code:code})
  //   if(res) {
  //     router.replace("/Home")
  //     dispatch?.(setState({key:"forgotPin",value:""}))
  //   }
  // }
  //         const res = await setPinForCurrentUser(code ?? "");
  //         console.log("in", res);
  //         const recoveryFlag = await getData("from_recovery");
  //         return {
  //           route: recoveryFlag === "true" ? "/Home" : "/FullName",
  //         };
  //       } else {
  //         return { message: "Incorrect pin" };
  //       }
  //     },
  //   },
  Confirm_Pin: {
    name: "Confirm_Pin",
    title: "",
    subtitle: "Re-enter pin",
    action: async (code?: string) => {
      const previous = await getData<string>("user_pin");
      if (code && code === previous) {
        await storeData("user_pin", code);
      
        const recoverySessionId = getStoredItem("recovery_session_id");
        if (recoverySessionId) {
          const res = await apiCall("/user/recovery/complete", "POST", {
            recovery_session_id: recoverySessionId,
            new_transaction_pin: code,
          });
          if (res) {
            showToast("success", "Pin successfully set");
            removeStoredItem("recovery_session_id");
            router.replace("/Home");
             return {};
          }
        }
        await setPinForCurrentUser(code ?? "");

        if (forgotPin) {
          const resetRes = await apiCall("/user/pin/reset", "POST", {
            pin: code,
          });

          if (resetRes) {
            showToast("success", "Pin successfully set");
            dispatch?.(setState({ key: "forgotPin", value: null }));
            router.replace("/Home");
            return {};
          }
        }

        const recoveryFlag = await getData("from_recovery");
        return {
          route: recoveryFlag === "true" ? "/Home" : "/FullName",
        };
      } else {
        return { message: "Incorrect pin" };
      }
    },
  },

  Enter_Pin: {
    name: "Enter_Pin",
    title: "Welcome back,",
    subtitle: "Enter pin or touch the fingerprint sensor",
    action: async (code?: string) => {
      const userPin = await getData<string>("user_pin");
      return code && code === userPin
        ? { route: "/Home" }
        : { message: "Incorrect pin" };
    },
    showFingerprint: true,
  },
});
