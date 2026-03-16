import { Colors } from '@/constants/Colors';
import AntDesign from '@expo/vector-icons/AntDesign';
import DateTimePicker from '@react-native-community/datetimepicker';
import React from 'react';
import { Platform, Pressable, View } from 'react-native';
import AppButton from '../buttons/AppButton';
import Typography from '@/components/formatting/Typography';

interface TimePickerModalProps {
  visible: boolean;
  time: Date;
  onClose: () => void;
  onSave: () => void;
  onTimeChange: (time: Date) => void;
}

const TimePickerModal: React.FC<TimePickerModalProps> = ({visible, time, onClose, onSave, onTimeChange, }) => {
  if (!visible) return null;

  return (
    <View className='absolute left-5 bottom-1 z-50 w-full bg-black rounded-tl-[20px] rounded-tr-[20px] flex-col items-center p-5'>
      <View className='flex-row justify-between w-full items-center'>
        <Typography size={18} weight="700" color="#fff" style={{ marginBottom: 10 }}> Select time </Typography>
        <Pressable onPress={onClose}>
          <AntDesign name="close-circle" size={20} color={Colors.gray.medium} />
        </Pressable>
      </View>

      <DateTimePicker value={time} mode="time"
        display={Platform.OS === 'ios' ? 'spinner' : 'clock'}
        onChange={(event, selectedTime) => {
          if (selectedTime) onTimeChange(selectedTime);
        }} themeVariant="dark" />

      <AppButton title="Save time" style={{ width: '100%' }} handlePress={onSave} />
    </View>
  );
};

export default TimePickerModal;
