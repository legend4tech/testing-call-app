
import { categoryType } from "@/app/(product)/AddProduct";

import { productFormType } from "@/helpers/types/auth/auth.types";
import { ImageAsset } from "@/helpers/types/store/store.types";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";



interface UsersStoreState {

selectedProductImages:ImageAsset[] |null
storeFormData:productFormType|null
productDatas:any
storePromptNextShow:string|null
storeCategories:categoryType[]|null
removeStoreAlert:boolean
}

type UserStateKey = keyof UsersStoreState;

const initialState: UsersStoreState = {
productDatas:null,
 selectedProductImages:null,
 storeCategories:null,
 removeStoreAlert:false,
 storePromptNextShow:"",
 storeFormData:null
};
const userStoreSlice = createSlice({
  name: "userStore",
  initialState,
  reducers: {
  
    setState: (state, action: PayloadAction<{ key: UserStateKey; value: any }>) => {
      const { key, value } = action.payload;
      state[key] = value ?? null;
    },
  
  },
});

export const {  setState,} = userStoreSlice.actions;
export default userStoreSlice.reducer;