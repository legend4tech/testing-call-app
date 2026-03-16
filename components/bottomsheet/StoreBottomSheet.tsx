import { Colors } from '@/constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Image, TouchableOpacity, View } from 'react-native';
import Typography from '@/components/formatting/Typography';
import { BottomSheetModal } from '../ui/CustomBottomSheet';
import images from '@/constants/images';

interface StoreBottomSheetProps {
    visible: boolean;
    onClose: () => void;
    data: any[];
    actions?: React.ReactNode;
    title?: string;
    addNewStore?: () => void;
    onSelectAccount?: (account: any) => void;
    onSelectStore?: (store: any) => void;
    selectedId?: string | number;
    img?: any;
    storeData: any;
    snapPoints?: string[]
}

const StoreBottomSheet: React.FC<StoreBottomSheetProps> = ({ visible, storeData, onClose, title, addNewStore, onSelectStore, snapPoints = ["40%"] }) => {
    const handleClick = function (close: () => void, store?: any) {
        // Validate store before proceeding
        if (!store || !store.id) {
            console.error('❌ Invalid store data:', store);
            close();
            return;
        }
        
        // If onSelectStore is provided, call it to update storeInfo in Redux
        if (onSelectStore) {
            onSelectStore(store);
        }
        close()
        router.push("/(account)/VendorsProfile")
    }

    return (
        <BottomSheetModal scrollable visible={visible} header={<Typography style={{ marginBottom: 12 }} size={20} weight='700' color={Colors.white.dark}>{title}</Typography>} onClose={onClose} backdropOpacity={0.5} snapPoints={snapPoints}>

            <TouchableOpacity onPress={addNewStore} className='flex-row items-center mt-6'>
                <View className='h-10 w-10 mr-2 bg-[#141414] rounded-full flex-row items-center justify-center'>
                    <Ionicons name="add-circle-outline" size={24} color="#DADADA" />
                </View>
                <Typography size={18} weight='500' color={Colors.white.light}>Create store</Typography>
            </TouchableOpacity>
            <View className='pb-[100px]'>
                {/* Validate storeData structure before mapping */}
                {storeData?.data && Array.isArray(storeData.data) && storeData.data.length > 0 ? (
                    storeData.data.map((item: any, index: number) => {
                        // Validate item has required fields
                        if (!item || !item.id || !item.name) {
                            console.warn('⚠️ Invalid store item:', item);
                            return null;
                        }
                        
                        return (
                            <TouchableOpacity 
                                disabled={item.permission === 'Admin'} 
                                onPress={() => handleClick(onClose ?? (() => { }), item)} 
                                key={item.id || index} 
                                className={`flex-row items-center mt-4 ${item.permission === 'Admin' ? 'opacity-30' : ''}`}
                            >
                                <Image 
                                    source={item?.logo_image_url ? { uri: item.logo_image_url } : images.avatar2} 
                                    className='w-10 h-10 rounded-full mr-3'
                                    defaultSource={images.avatar2}
                                />
                                <View>
                                    <Typography size={18} weight='500' color={Colors.white.light}>{item.name || 'Unnamed Store'}</Typography>
                                    <Typography size={16} weight='400' color={Colors.gray.medium2}>{item.permission || 'Owner'}</Typography>
                                </View>
                            </TouchableOpacity>
                        );
                    })
                ) : (
                    <View className='items-center justify-center py-8'>
                        <Typography size={16} weight='400' color={Colors.gray.medium2}>No stores available</Typography>
                    </View>
                )}
            </View>
        </BottomSheetModal>
    )
}

export default StoreBottomSheet