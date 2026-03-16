import { PickerOption } from "@/components/ui/AppPicker";
import { ImageSourcePropType } from "react-native";

export type Option = {
  value: string;
  label: string;
  [key: string]: any;
};

export type Country = {
  country: string;
  code: string;
  iso: string;
};

export type City = string;
export type ItemType = {
  description: string;
  name: string;
  status: PickerOption;
  price: string;
  quantity: string;
  groupSelected: {
    id: string;
    name: string;
  };
};
export type State = {
  id: number;
  name: string;
  cities: City[];
};

export type CountryN = {
  id: number;
  country: string;
  iso: string;
  state: State[];
};

export interface UserType {
  first_name: string;
  last_name: string;
  gender: string;
  date_of_birth: Date;
}
export interface UserDataType {
  first_name: string;
  last_name: string;
  gender: string;
  date_of_birth: Date;
}
export interface UserLocationType {
  country: string;
  state: string;
  city: string;
}

export type Chat = {
  id: number;
  chatType: string;
  name: string;
  logo: any;
  verified: boolean;
  lastMessage: string;
  isOnline: boolean;
  isOpen: boolean;
  workedAt: string;
  timestamp?: string | Date; // Timestamp for when the last message was received
  unreadCount?: number; // Number of unread messages
};

type MessageType =
  | "text"
  | "suggestion"
  | "order"
  | "map"
  | "audio"
  | "payment"
  | "call";

export type Message = {
  id: string;
  sender: string;
  chatType: string;
  type: MessageType;
  text?: string;
  timestamp: Date;
  pImage?: ImageSourcePropType | undefined;
  data?: any;
  endBy?: string;
};

export interface SelectedContact {
  user_id: string;
  name: string;
  first_name?: string;
  last_name?: string;
  profile_image_url?: string;
  image_url?: string;
  phone?: string;
}
