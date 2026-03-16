import { Colors } from '@/constants/Colors';
import images from '@/constants/images';
import { UserProfile } from '@/helpers/types/auth/auth.types';
import showToast from '@/helpers/utils/showToast';
import { Feather } from '@expo/vector-icons';
import Ionicons from '@expo/vector-icons/Ionicons';
import Clipboard from '@react-native-clipboard/clipboard';
import React from 'react';
import { Image, Pressable, TouchableOpacity, View } from 'react-native';
import Typography from '@/components/formatting/Typography';
import { BottomSheetModal } from '../ui/CustomBottomSheet';

interface AccountBottomSheetProp{
  visible: boolean;
  onClose: () => void;
  data: UserProfile[]|null;
  height?: number;
  actions?: React.ReactNode;
  title?: string;
  onAddNewAccount?: () => void;
  onCopy?: (account: any) => void;
  onSelectUser?: (account: any) => void;
  selectedId?: string | number | null;
  img?: any;
  snapPoints?: string[];
}

const AccountBottomSheet:React.FC<AccountBottomSheetProp> = ({visible, onClose, data, onSelectUser, onAddNewAccount, onCopy, selectedId, snapPoints=['40']}) => {

  const handleCopyPhoneNumber = (phoneNumber: string) => {
    if (!phoneNumber) {
      showToast("error", "Phone number not available");
      return;
    }
    
    try {
      Clipboard.setString(phoneNumber);
      showToast("success", "Phone number copied to clipboard");
      onCopy?.({ phone_number: phoneNumber });
    } catch (error) {
      console.error("Error copying phone number:", error);
      showToast("error", "Failed to copy phone number");
    }
  };

  return (
    <BottomSheetModal visible={visible} onClose={onClose} snapPoints={snapPoints}>
        <View className='flex-row items-center gap-2'>
     
            <Typography size={20} weight='700' color={Colors.white.dark}>My accounts</Typography>
        </View>

        <View>
            {data?.map((item, index) => {
                const isSelected = selectedId === item?.id;
                return(
                <View key={item?.id || `account-${index}`} className='flex-row justify-between mt-5' style={{ opacity: isSelected ? 0.5 : 1 }}>
                    <Pressable disabled={isSelected} onPress={() => onSelectUser?.(item)} className='flex-row items-center'>
                        <Image style={{ opacity: isSelected ? 0.6 : 1 }} source={item?.profile_image_url?{uri:item?.profile_image_url}:images.avatar2} className='w-10 h-10 mr-3 rounded-full'/>
                        <View>
                            <Typography style={{ opacity: isSelected ? 0.6 : 1 }} size={18} weight='500' color={Colors.white.light}>{item?.first_name}</Typography>
                            <Typography style={{ opacity: isSelected ? 0.6 : 1 }} size={16} weight='400' color={Colors.gray.medium2}>{item?.phone_number}</Typography>
                        </View>
                    </Pressable>
                    <TouchableOpacity style={{ opacity: isSelected ? 0.5 : 1 }} disabled={isSelected} onPress={() => handleCopyPhoneNumber(item?.phone_number)} className={`h-6 w-6 rounded-[4px] mr-3 items-center justify-center`}  >
                        <Feather name="copy" size={20} color={Colors.gray.medium} />
                    </TouchableOpacity>
                </View>
            )})}
        </View>

        <TouchableOpacity onPress={onAddNewAccount} className='flex-row items-center mt-6'>
            <View className='h-10 w-10 mr-2 bg-[#141414] rounded-full flex-row items-center justify-center'>
                <Ionicons name="add-circle-outline" size={24} color="#DADADA" />
            </View>
            <Typography size={18} weight='500' color={Colors.white.light}>Add account</Typography>
        </TouchableOpacity>
    </BottomSheetModal>
  )
}

export default AccountBottomSheet