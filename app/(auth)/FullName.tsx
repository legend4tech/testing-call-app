
import AppButton from '@/components/buttons/AppButton';
import FormField from '@/components/formatting/FormField';
import Typography from '@/components/formatting/Typography';
import Calendar from '@/components/icons/Calendar';
import Dropdown from '@/components/ui/Dropdown';
import Wrapper from '@/components/ui/Wrapper';
import { genderOptions } from '@/data/dummyData';
import { storeData } from '@/helpers/utils/storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  TouchableWithoutFeedback,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type SignUpFormValues = {
  first_name: string;
  last_name: string;
  referral_code?: string;
};

const FullName = () => {
  const { control, handleSubmit, watch } = useForm<SignUpFormValues>({
    defaultValues: {
      first_name: '',
      last_name: '',
      referral_code: '',
    },
  });
  const insets = useSafeAreaInsets()
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [gender, setGender] = useState('');
  const [date, setDate] = useState<Date | null>(null);
  const [show, setShow] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const closeDropdown = () => {
    if (isDropdownOpen) setIsDropdownOpen(false);
  };

  const first_name = watch('first_name');
  const last_name = watch('last_name');

  const disable =
    !first_name?.trim() || !last_name?.trim() || !gender || !date;

  const onSubmit = async (data: SignUpFormValues) => {
    setLoading(true);
    await storeData('signup_data', {
      first_name: data.first_name,
      last_name: data.last_name,
      date_of_birth: date?.toISOString(),
      gender,
      referral_code: data.referral_code,
    });

    setLoading(false);
    router.push('/Location');
  };

  return (
    <Wrapper useBottomSafeArea={false}>
      <TouchableWithoutFeedback onPress={() => { Keyboard.dismiss(); closeDropdown(); }} accessible={false}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View className="w-full h-full px-5 py-10">
            <Typography
              weight="800"
              size={24}
              color="#b5b5b5"
              align="center"
            >
              {` Let's get to know you!`}
            </Typography>
            <View className="flex-1 mt-12">
              <FormField
                control={control}
                name="first_name"
                placeholder="First name"
                rules={{ required: 'First name is required' }}
              />

              <FormField
                viewStyle={{ marginTop: 20 }}
                control={control}
                name="last_name"
                placeholder="Last name"
                rules={{ required: 'Last name is required' }}
              />

              <Dropdown
                otherStyles="mb-3 bg-[#141414] rounded-full"
                isOpen={isDropdownOpen} setIsOpen={setIsDropdownOpen}
                options={genderOptions}
                placeholder="Gender"
                bgStyle='#141414'
                handleSelect={(e) => setGender(e)}
              />

              <Pressable
                style={[
                  styles.dateContainer,
                  { borderColor: !date && show ? 'red' : 'transparent' },
                ]}
             
              >
                <TextInput
                  placeholderTextColor="rgba(236, 236, 236, .2)"
                  placeholder="Date of birth"
                  onPress={() => setShow(!show)}
                  selectionColor="#fff"
                  value={
                    date
                      ? date.toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })
                      : ''
                  }
                  editable={false}
                  style={styles.dateInput}
                />
                <Pressable onPress={() => setShow(!show)}>
                  <Calendar />
                </Pressable>
              </Pressable>

              {show && (
                <DateTimePicker
                  value={date || new Date()}
                  mode="date"
                  display="spinner"
                  themeVariant="dark"

                  maximumDate={new Date(
                    new Date().setFullYear(new Date().getFullYear() - 12)
                  )}
                  onChange={(event, selectedDate) => {
                    if(Platform.OS==="android")  setShow(false);
                   
                    if (selectedDate) {
                      setDate(selectedDate);

                    }
                    if (event.type === 'set' && selectedDate) {
                      setDate(selectedDate);
                      if(Platform.OS==="android")  setShow(false);
                    }
                  }}
                />
              )}

              <FormField
                viewStyle={{ marginTop: 20 }}
                control={control}
                name="referral_code"
                placeholder="Referral code (Optional)"
              />
            </View>
            <View style={{ position: "absolute", right: 20, left: 20, bottom: insets.bottom }}>

              <AppButton
                isLoading={loading}
                disabled={disable}
                title="Next"
                handlePress={handleSubmit(onSubmit)}
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </TouchableWithoutFeedback>
    </Wrapper>
  );
};

export default FullName;

const styles = StyleSheet.create({
  dateContainer: {
    backgroundColor: '#141414',
    borderRadius: 200,
    // paddingVertical: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 20,
    borderWidth: 1,
  },
  dateInput: {
    flex: 1,
    fontSize: 16,
    height: 56,
    fontWeight: '600',
    color: '#fff',
    fontFamily: "Nunito-SemiBold",
  },
});
