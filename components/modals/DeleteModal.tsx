import { Colors } from '@/constants/Colors';
import React from 'react';
import { View } from 'react-native';
import Modal from 'react-native-modal';
import AppButton from '../buttons/AppButton';
import Typography from '@/components/formatting/Typography';
import { DeleteIcon } from '../icons/DeleteIcon';

interface DeleteModalProps{
    visible: boolean;
    onClose?: () => void;
    onDelete?: () => void;
    title?: string
    description?: string
}

export const DeleteModal:React.FC<DeleteModalProps> = ({visible, onClose, onDelete, title, description}) => {

  return (
    <Modal useNativeDriver isVisible={visible} onBackdropPress={onClose} onBackButtonPress={onClose} animationIn={'slideInUp'} animationOut={'slideOutDown'} backdropOpacity={0.6} animationOutTiming={800}>
        <View className="flex-1 justify-center items-center">
            {/* <View style={StyleSheet.absoluteFill} className="bg-black/40" /> */}
            <View className="bg-gray-100 w-[97%] px-5 py-6 rounded-[40px] shadow-2xl">
                <View className='flex-row items-center gap-2'>
                    <DeleteIcon fill={'#fff'}/>
                    <Typography size={20} weight='500' style={{color:Colors.white.light, marginLeft: 2}}>{title ?? 'Clear call log'}</Typography>
                </View>
                <Typography size={16} weight='600' style={{color:Colors.white.dark, marginVertical: 24}}>{description ?? 'Are you sure you want to delete all call log?'}</Typography>
                 <View className='h-[76px] flex-row justify-between items-center px-3'>
                    <AppButton variant='secondary' title="Cancel" height={48} style={{ width: '48%'}} handlePress={onClose} />
                    <AppButton title="Delete" variant='danger' style={{ width: '48%'}} height={48} handlePress={onDelete} />
                </View>
            </View>
        </View>
    </Modal>
  )
}
