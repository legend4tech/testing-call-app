import { categoryType } from "@/app/(product)/AddProduct";
import { UserProfile } from "@/helpers/types/auth/auth.types";
import { ChatData } from "@/helpers/types/chats/chat.type";
import { StoreData } from "@/helpers/types/store/store.types";
import { ItemType, UserLocationType, UserType } from "@/helpers/types/types";
import { WalletAccountData } from "@/helpers/types/wallet.type";
import { removeData } from "@/helpers/utils/storage";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { WritableDraft } from "immer";

interface UserState {
  userInfo: UserProfile | null;
  userLang: string;
  onBoardingCompleted: boolean;
  forgotPin: string | null;
  longitude: number | undefined;
  latitude: number | undefined;
  userCity: string | null;
  addEmail: string | null;
  deviceToken: string | null;
  storeInfo: StoreData | null;
  NewGroupUnsavedChnages: categoryType | any;
  newItemUnsavedChnages: ItemType | null;
  usersContact: any;
  lastRefreshTime: number | null;
  userAccounts: UserProfile[] | null;
  // onCallContacts: any | null;
  temporaryLocations: any[];
  temporaryAddress: string;
  // contributorToEdit: Contributor | null;
  // messageStatusObject: Message | null;
  chatList: ChatData[] | null;
  // previewMediaData: (ImagePickerAsset | DocumentPickerAsset)[] | [];
  Wallet: WalletAccountData | null;
  isUserLockedOut: Boolean;
  userNumber: string;
  userData: UserType | null;
  userLocation: UserLocationType | null;
  userPrefferedCurrency: string;
}

const initialState: UserState = {
  userInfo: null,
  userAccounts: [],
  userCity: null,
  userPrefferedCurrency: "",
  onBoardingCompleted: false,
  userLocation: null,
  lastRefreshTime: null,
  longitude: undefined,
  latitude: undefined,
  addEmail: null,
  deviceToken: null,
  newItemUnsavedChnages: null,
  // vendorStoreProducts: null,
  userData: null,
  forgotPin: "",
  NewGroupUnsavedChnages: {},
  userLang: "English",
  userNumber: "",
  storeInfo: null,
  // onCallContacts: null,
  usersContact: [], // Changed from null to [] to fix persistence
  temporaryLocations: [],
  temporaryAddress: "",
  // contributorToEdit: null,
  // messageStatusObject: null,
  chatList: null,
  // previewMediaData: [],
  Wallet: null,
  isUserLockedOut: false,
};
const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setTemporaryLocations: (state, action: PayloadAction<string[]>) => {
      state.temporaryLocations = action.payload;
    },
    setState: (
      state: WritableDraft<UserState>,
      action: PayloadAction<{ key: keyof UserState; value: unknown }>
    ) => {
      const { key, value } = action.payload;
      (state as any)[key] = value ?? null;
    },
    logout: (state) => {
      state.userInfo = null;
      state.userData = null;
      state.storeInfo = null;
      state.addEmail = null;
      state.Wallet = null;
      state.userAccounts = null;
      state.userCity = null;

      state.userLang = "";
      state.userLocation = null;
      removeData("userToken");

      removeData("from_recovery");
      // router.replace('/phoneNumber/phone');
    },
  },
});

export const { logout, setState, setTemporaryLocations } = userSlice.actions;
export default userSlice.reducer;
