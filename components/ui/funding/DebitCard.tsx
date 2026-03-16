import AppButton from '@/components/buttons/AppButton'
import FormField from '@/components/formatting/FormField'
import Typography from '@/components/formatting/Typography'
import { Naira } from '@/components/icons/Naira'
import { Colors } from '@/constants/Colors'
import useWallet from '@/hooks/wallet/useWallet'
import { RootState } from '@/redux/store'
import { MaterialIcons } from '@expo/vector-icons'
import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Pressable, View } from 'react-native'
import { useSelector } from 'react-redux'

const DebitCard = () => {
    const {control,handleSubmit,watch,formState: {isValid}} = useForm({ mode: "onChange" })

    const [isSavedCardsSelected, setIsSavedCardsSelected] = useState(false);
    const [otp, setOtp] = useState(false)
    const {fundViaCard,isFundingViaCard} = useWallet()
    const {userInfo} = useSelector((state: RootState) => state.user)
    // Watch all form fields
    const amount = watch("amount");
    const cardNumber = watch("card_number");
    const expiryDate = watch("expiry_date");
    const cvv = watch("cvv");
    const otpValue = watch("otp");
    
    // Check if all required fields are filled
    const isFormValid = !!amount && !!cardNumber && !!expiryDate && !!cvv && !!otpValue && isValid;
    // Format card number with spaces
    const formatCardNumber = (value: string) => {
        const cleaned = value.replace(/\s+/g, '');
        const match = cleaned.match(/.{1,4}/g);
        return match ? match.join(' ') : cleaned;
    };

    // Format expiry date as MM/YY
    const formatExpiryDate = (value: string) => {
        const cleaned = value.replace(/\D/g, '');
        if (cleaned.length >= 2) {
            return cleaned.slice(0, 2) + '/' + cleaned.slice(2, 4);
        }
        return cleaned;
    };

    // Validate expiry date is not expired
    const validateExpiryDate = (value: string): boolean | string => {
        if (!value) return 'Expiry date is required';
        
        const match = value.match(/^(\d{2})\/(\d{2})$/);
        if (!match) return 'Invalid format. Use MM/YY';
        
        const month = parseInt(match[1], 10);
        const year = parseInt('20' + match[2], 10);
        
        if (month < 1 || month > 12) return 'Invalid month';
        
        const currentDate = new Date();
        const currentYear = currentDate.getFullYear();
        const currentMonth = currentDate.getMonth() + 1;
        
        if (year < currentYear || (year === currentYear && month < currentMonth)) {
            return 'Card has expired';
        }
        
        return true;
    };

   
    
    const onSubmit = (data: any) => {
        console.log({
          amount: Number(data.amount),
          email:userInfo?.email,
          save_card:isSavedCardsSelected,
          // card_number: data.card_number,
          // expiry_date: data.expiry_date,
          // cvv: data.cvv,
        
      })
        // Process payment with validated data
        fundViaCard({
            // amount: data.amount,
            // card_number: data.card_number,
            // expiry_date: data.expiry_date,
            // cvv: data.cvv,
            amount: Number(data.amount),
            email:userInfo?.email,
            save_card:isSavedCardsSelected,
        })
    }
  return (
    <View  style={{paddingHorizontal:16}}>
      <Typography size={16} weight='400' color={Colors.gray.medium} style={{marginTop: 16}}>By clicking pay now, your card will be debited</Typography>

      <FormField 
        prefixText={<Naira/>} 
        control={control} 
        name="amount" 
        placeholder="200" 
        label="Enter amount" 
        viewStyle={{ marginTop: 20 }} 
        keyboardType="numeric"
        rules={{
          required: 'Amount is required',
          validate: (value) => {
            if (!value) return 'Amount is required';
            if (!/^\d+$/.test(value)) return 'Only numbers allowed';
            const amount = parseFloat(value);
            if (isNaN(amount)) return 'Invalid amount';
            if (amount <= 0) return 'Amount must be greater than 0';
            if (amount < 100) return 'Minimum amount is ₦100';
            if (amount > 1000000) return 'Maximum amount is ₦1,000,000';
            return true;
          }
        }}
      />
      
      <View style={{ marginTop: 20 }}>
        {/* <View className="flex-row gap-x-2 items-center" style={{ marginBottom: 8 }}>
          <Typography size={16} weight="500" color={Colors.gray.medium}>
            Card number
          </Typography>
        </View> */}
        {/* <Controller
          control={control}
          name="card_number"
          rules={{
            required: 'Card number is required',
            validate: (value) => {
              if (!value) return 'Card number is required';
              const cleaned = value.replace(/\s+/g, '');
              if (!/^\d+$/.test(cleaned)) return 'Only numbers allowed';
              if (cleaned.length !== 16) return 'Card number must be exactly 16 digits';
              return true;
            }
          }}
          render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => {
            const handleChangeText = (text: string) => {
              // Remove all non-digit characters
              const cleaned = text.replace(/\D/g, '');
              // Limit to 16 digits
              const limited = cleaned.slice(0, 16);
              // Format with spaces every 4 digits
              const formatted = limited.replace(/(\d{4})(?=\d)/g, '$1 ');
              onChange(formatted);
            };

            return (
              <>
                <View
                  style={{
                    borderRadius: 200,
                    paddingHorizontal: 20,
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    borderWidth: 1,
                    backgroundColor: "#141414",
                    borderColor: "transparent"
                  }}
                >
                  <Image source={Icons.mastercardIcon} className='w-6 h-6 rounded-full' style={{ marginRight: 10 }}/>
                  <TextInput
                    placeholder="2345 9086 8936 2537"
                    placeholderTextColor="rgba(236, 236, 236, .2)"
                    style={{
                      color: "#fff",
                      fontWeight: "600",
                      flex: 1,
                      height: 56,
                      fontSize: 16,
                      fontFamily: "Nunito-SemiBold",
                    }}
                    value={value || ''}
                    onChangeText={handleChangeText}
                    onBlur={onBlur}
                    keyboardType="numeric"
                    maxLength={19}
                  />
                </View>
                {error && (
                  <Typography color="#F04438" size={16} weight="500" style={{ marginTop: 5 }}>
                    {error.message}
                  </Typography>
                )}
              </>
            );
          }}
        /> */}
      </View>

      <View className='flex-row justify-between items-center'>
         <View style={{ marginTop: 20, width: '48%' }}>
           {/* <View className="flex-row gap-x-2 items-center" style={{ marginBottom: 8 }}>
             <Typography size={16} weight="500" color={Colors.gray.medium}>
               Expiry date
             </Typography>
           </View> */}
           {/* <Controller
             control={control}
             name="expiry_date"
             rules={{
               required: 'Expiry date is required',
               validate: validateExpiryDate
             }}
             render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => {
               const handleChangeText = (text: string) => {
                 // Remove all non-digit characters
                 const cleaned = text.replace(/\D/g, '');
                 // Limit to 4 digits
                 const limited = cleaned.slice(0, 4);
                 // Format as MM/YY
                 let formatted = limited;
                 if (limited.length >= 2) {
                   formatted = limited.slice(0, 2) + '/' + limited.slice(2, 4);
                 }
                 onChange(formatted);
               };

               return (
                 <>
                   <View
                     style={{
                       borderRadius: 200,
                       paddingHorizontal: 20,
                       flexDirection: "row",
                       justifyContent: "space-between",
                       alignItems: "center",
                       borderWidth: 1,
                       backgroundColor: "#141414",
                       borderColor: "transparent"
                     }}
                   >
                     <TextInput
                       placeholder="07/24"
                       placeholderTextColor="rgba(236, 236, 236, .2)"
                       style={{
                         color: "#fff",
                         fontWeight: "600",
                         flex: 1,
                         height: 56,
                         fontSize: 16,
                         fontFamily: "Nunito-SemiBold",
                       }}
                       value={value || ''}
                       onChangeText={handleChangeText}
                       onBlur={onBlur}
                       keyboardType="numeric"
                       maxLength={5}
                     />
                     <View>
                       <Image source={Icons.calendarIcon} className='h-5 w-5'/>
                     </View>
                   </View>
                   {error && (
                     <Typography color="#F04438" size={16} weight="500" style={{ marginTop: 5 }}>
                       {error.message}
                     </Typography>
                   )}
                 </>
               );
             }}
           /> */}
         </View>
         {/* <FormField 
           control={control} 
           name="cvv" 
           placeholder="312" 
           label="CVV" 
           viewStyle={{ marginTop: 20, width: '48%' }} 
           keyboardType="numeric"
           maxLength={4}
           rules={{
             required: 'CVV is required',
             validate: (value) => {
               if (!value) return 'CVV is required';
               if (!/^\d+$/.test(value)) return 'Only numbers allowed';
               if (value.length < 3 || value.length > 4) return 'CVV must be 3 or 4 digits';
               return true;
             }
           }}
         /> */}
      </View>

      {otp && <View className='flex-row justify-between items-center'>
         {/* <FormField 
           control={control} 
           name="acc_number" 
           placeholder="1111" 
           label="Enter OTP" 
           viewStyle={{ marginTop: 20, width: '48%' }} 
           keyboardType="numeric"
           maxLength={6}
           rules={{
             required: 'OTP is required',
             validate: (value) => {
               if (!value) return 'OTP is required';
               if (!/^\d+$/.test(value)) return 'Only numbers allowed';
               if (value.length < 4 || value.length > 6) return 'OTP must be between 4 and 6 digits';
               return true;
             }
           }}
         /> */}
         <AppButton disabled={false} title="Pay now" handlePress={()=>{}} style={{ marginVertical: 24, width: "48%" }} />
      </View>}

      {/* {!otp && <View className='flex-row items-center mt-5'>
        <Pressable onPress={() => setIsSelected(!isSelected)} className={`h-6 w-6 rounded-[4px] mr-3 items-center justify-center ${ isSelected ? 'bg-[#0B5297]' : 'border border-[#292929]' }`}  >
            {isSelected && <MaterialIcons name="done" size={16} color="white" />}
        </Pressable>
        <Typography size={16} weight='500' color={Colors.white.light}>Save card</Typography>
     </View>} */}
      {!otp && (
        // <View className='flex-row justify-between mt-5' style={{ alignItems: 'flex-end' }}>
        //   <FormField 
        //     control={control} 
        //     name="otp" 
        //     placeholder="1234" 
        //     label="Enter OTP" 
        //     viewStyle={{ width: '48%', marginTop: 0 }} 
        //     keyboardType="numeric"
        //     maxLength={6}
        //     rules={{
        //       required: 'OTP is required',
        //       validate: (value) => {
        //         if (!value) return 'OTP is required';
        //         if (!/^\d+$/.test(value)) return 'Only numbers allowed';
        //         if (value.length < 4 || value.length > 6) return 'OTP must be between 4 and 6 digits';
        //         return true;
        //       }
        //     }}
        //   />
        //   <View style={{ width: "48%", paddingTop: 28 }}>
        //     <AppButton  title="Pay now" isLoading={isFundingViaCard} disabled={!isFormValid || isFundingViaCard} handlePress={handleSubmit(onSubmit)} style={{ width: "100%" }} />
        //   </View>
        // </View>
        <></>
      )}

    {/* {!otp &&<View>
    <Typography size={18} weight="500" color={Colors.white.dark} style={{ marginBottom: 16 }}>Saved accounts</Typography>
        {savedBeneficiaries.map(acc => (
            <SavedCard key={acc.accountNumber} showDeleteIcon={false} item={acc} />
        ))}
    </View>} */}
    <View className='flex-row items-center mt-5'>
      <Pressable 
        onPress={() => setIsSavedCardsSelected(!isSavedCardsSelected)} 
        className={`h-6 w-6 rounded-[4px] mr-3 items-center justify-center ${isSavedCardsSelected ? 'bg-[#0B5297]' : 'border border-[#292929]'}`}
      >
        {isSavedCardsSelected && <MaterialIcons name="done" size={16} color="white" />}
      </Pressable>
      <Typography size={16} weight='500' color={Colors.white.light}>Saved card</Typography>
    </View>

      <AppButton disabled={false||isFundingViaCard} title="Pay now" handlePress={handleSubmit(onSubmit)} style={{ marginVertical: 24,}} />

    </View>
  )
}

export default DebitCard