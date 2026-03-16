import { Colors } from '@/constants/Colors';

import { Country } from '@/helpers/types/types';

import Entypo from '@expo/vector-icons/Entypo';

import React from 'react';

import { Image, Pressable, TextInput, View } from 'react-native';

import Typography from '@/components/formatting/Typography';



interface CustomPhoneInputProps{

    country: Country

    value: string;

    onChangeText: (formatted: string, raw: string) => void;

    onSelectCountry?: ()=>void;

   onSubmitEditing?: () => void;

   disabled?: boolean;

}

// const MAX_PHONE_DIGITS = 10;



const MAX_PHONE_DIGITS = 10;

const MAX_PHONE_DIGITS_WITH_ZERO = 11;



const formatPhoneNumber = (input: string) => {

  // remove non-numeric chars

  const cleaned = input.replace(/\D/g, '');



  // check if starts with 0

  const isZeroStart = cleaned.startsWith("0");



  // set max length depending on leading 0

  const maxLength = isZeroStart ? MAX_PHONE_DIGITS_WITH_ZERO : MAX_PHONE_DIGITS;



  // trim input

  const trimmed = cleaned.slice(0, maxLength);



  // apply formatting

  let formatted = trimmed;

  if (trimmed.length > 3 && trimmed.length <= 7) {

    formatted = `${trimmed.slice(0, 3)}-${trimmed.slice(3)}`;

  } else if (trimmed.length > 7) {

    formatted = `${trimmed.slice(0, 3)}-${trimmed.slice(3, 7)}-${trimmed.slice(7)}`;

  }



  return formatted;

};





const phoneLengths: { [key: string]: number } = {

  NG: 13,

  US: 13,

  GB: 13,

  IN: 13,

  BR: 14,

  DE: 14,

  FR: 12,

  KE: 12,

};





const validatePhoneNumber = (raw: string, countryIso: string): string => {

  if (!raw) return "Phone number is required";



  if (raw.startsWith("0")) {

    // must be exactly 11 digits

    if (raw.length !== MAX_PHONE_DIGITS_WITH_ZERO) {

      return "Phone number must be 11 digits";

    }

    return "";

  } else {

    // must be exactly 10 digits

    if (raw.length !== MAX_PHONE_DIGITS) {

      return "Phone number must be 10 digits";

    }

    return ""; 

  }

};









const CustomPhoneInput:React.FC<CustomPhoneInputProps> = ({country, value, onSubmitEditing,onChangeText, onSelectCountry, disabled = false}) => {

    const flagUrl = `https://flagcdn.com/w80/${country.iso.toLowerCase()}.png`;





const [error, setError] = React.useState("");



const handleChange = (text: string) => {

  if (disabled) return;

  const raw = text.replace(/\D/g, '');

  const formatted = formatPhoneNumber(raw);



  // validation

  const validationError = validatePhoneNumber(raw, country.iso);

  setError(validationError);



  onChangeText(formatted, raw);

};







    

  return (

    <>

   

    <View className='flex-row items-center bg-[#141414] rounded-full p-5' style={{ opacity: disabled ? 0.6 : 1 }}>

      <Pressable onPress={disabled ? undefined : onSelectCountry} disabled={disabled} className='flex-row items-center'>

        <Image source={{ uri: flagUrl }} className='w-6 h-6 object-cover rounded-full border border-white'/>

        <Typography style={{marginHorizontal: 8}} size={16} weight='500' color={Colors.white.light}>{country.code}</Typography>

        <Entypo name="chevron-thin-down" size={20} color={Colors.gray.medium}/>

      </Pressable>

      <TextInput

        placeholder='904-5591-269'

        className='flex-1 ml-4 text-lg leading-6 font-medium text-white'

        placeholderTextColor='rgba(236, 236, 236, .2)'

        keyboardType="phone-pad"

        selectionColor={'#fff'}

        value={value}

        onChangeText={handleChange}

         onSubmitEditing={onSubmitEditing}

        maxLength={phoneLengths[country.iso] || 12}

        editable={!disabled}

        style={{ color: '#fff' }}

      />

        </View>

      {error ? (

  <Typography color="#F04438" size={16} weight="500" style={{ marginTop: 5 }}>{error}</Typography>

) : null}

 </>

  )

}



export default CustomPhoneInput
