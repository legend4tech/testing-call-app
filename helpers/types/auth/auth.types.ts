import { categoryType } from "@/app/(product)/AddProduct";
import { PickerOption } from "@/components/ui/AppPicker";

export type IForgotPasswordSheetTab = "Password" | "Success";

export interface Location {
  city: string;
  state: string;
  country_id: string;
}

export interface NotificationSettings {
  notify_me_on_account_activities: boolean;
  notify_me_on_order_new_product_alerts: boolean;
  notify_me_on_order_promotional_offers: boolean;
  notify_me_on_order_status_update: boolean;
  notify_me_on_post_activities: boolean;
}

export interface SecuritySettings {
  is_pin_set: boolean;
  two_fa?: {
    is_enabled: boolean;
  };
}

export interface UserSettings {
  notifications: NotificationSettings & {
    notify_me_on_transactions?: boolean;
    notify_me_on_new_login?: {
      is_enabled: boolean;
    };
  };
  security: SecuritySettings;
  preferred_currency?: string;
}

export type UserRole = "user" | "agent" | "merchant" | "expert" | "admin" | "super_admin";

export interface UserProfile {
  id: string;
  phone_number: string;
  phone_verified: boolean;
  store_id:string;
  email: string | null;
  store_name:string;
  email_verified: boolean;
  first_name: string | null;
  last_name: string | null;
  role: string;
  gender: string | null;
  date_of_birth: string | null;
  profile_image_id: string | null;
  profile_image_url: string | null;
  country: string | null;
  state: string | null;
  city: string | null;
  website: string | null;
  created_at: string;
  has_pin_set: boolean;
  is_kyc_verified: boolean;
}
export interface productFormType{
  productName:string
  selectedCategory:categoryType
  productPrice:string
 description:string
  productStatus:PickerOption
  available_quantity?:string|number
}

export interface IVerifyEmail {
	email: string;
	token: string;
}

export interface IForgotPassword {
	email: string;
}

export interface IResetPassword {
	password: string;
	confirmPassword?: string;
}

export interface IVerifyOtp {
	token: string;
}

export interface IPin {
  pin: string;
}