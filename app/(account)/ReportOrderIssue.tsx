import AppButton from '@/components/buttons/AppButton'
import Typography from '@/components/formatting/Typography'
import DraggableFlatlist from '@/components/screen-components/DraggableFlatlist'
import TopHeader from '@/components/ui/TopHeader'
import Wrapper from '@/components/ui/Wrapper'
import { Colors } from '@/constants/Colors'
import Icons from '@/constants/Icons'
import { ImageAsset } from '@/helpers/types/store/store.types'
import { pickBannerImage } from '@/hooks/useImage'
// import FastImage from '@d11/react-native-fast-image'
import React, { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
type FormFields = {
  product_name: string;
  product_price: string;
  description: string;
};
const ReportOrderIssue = () => {

      const [productImgs, setProductImgs] = useState<
  ImageAsset[] 
      >([]);
    const {
      control,
      handleSubmit,
      watch,
      formState: { errors },
      setError,
      reset,
    } = useForm<FormFields>({
      mode: "onChange",
      reValidateMode: "onChange",
      defaultValues: {},
    });
     const [selectedImg, setSelectedImg] = useState("");
      const [isDeleteImage, setIsDeleteImage] = useState(false);
              const insets = useSafeAreaInsets();
      
     const selectImages = async () => {
  const result = await pickBannerImage();
  if (result && !result.canceled && result.assets?.length > 0) {
    const pickerAsset = result.assets[0];
    const newImg: ImageAsset = {
      assetId: pickerAsset.assetId ?? pickerAsset.uri ?? Date.now().toString(),
      uri: pickerAsset.uri,
    };
    setProductImgs((prev) => [...prev, newImg]);
  }
};

    const desc = watch("description") ?? "";
      const MAX_CHAR_LIMIT = 250;
    return (
        <Wrapper>
            <TopHeader title='Report issue' otherStyle={{ paddingHorizontal: 0 }} />
            <Typography style={{marginTop:9}} size={16} color={Colors.white.dark}>Report order, seller, or delivery issues—add details for fast resolution</Typography>
            <Typography size={24} style={{marginVertical:16}} weight='800' color={Colors.white.mediumLight}>Order id - #123456</Typography>
                            <Typography color={Colors.white.dark} style={{ marginBottom: 8,}} size={16}>Store</Typography>

             <View className='flex-row items-center gap-x-2'>
                           <View className=' relative mb-3'>
                        <Image source={{ uri: "https://res.cloudinary.com/dlmrfu7uw/image/upload/c_fill,g_auto,e_sepia,f_auto,q_auto/v1756488569/jollof_fp4ixm.jpg" }} style={{ height: 40, width: 40, borderRadius: 20 }} />
                                    <View className='bg-[#006C60] h-2.5 w-2.5 border border-white rounded-full absolute right-[-2px] bottom-[28px]'/>
                                </View>
                        <Typography size={16} color={Colors.white.mediumLight}>Oma’s kitchen</Typography>
                    </View>
                     <View className="mt-5">
                <Typography
                  size={16}
                  weight="500"
                  color={Colors.gray.medium}
                  style={{ marginBottom: 8 }}
                >
                 Write your message
                </Typography>
                <View className="h-[125px] mb-2 rounded-[20px] px-5 py-2.5 bg-[#141414]">
                  <Controller
                    control={control}
                    name="description"
                    rules={{
                      required: "Description is required",
                      validate: (value) =>
                        value.length <= MAX_CHAR_LIMIT ||
                        `Cannot exceed ${MAX_CHAR_LIMIT} characters`,
                    }}
                    render={({ field: { onChange, onBlur, value } }) => (
                      <TextInput
                        className="text-white h-[125px] w-full bg-transparent text-base font-semibold text-[16px]"
                        placeholder="Describe your issue (e.g., late delivery, damaged item, wrong order)"
                        style={styles.prodDesc}
                        // editable={!(isAddingProducts || isUpdatingProducts)}
                        onBlur={onBlur}
                        multiline
                        numberOfLines={4}
                        onChangeText={(text) => {
                          if (text.length <= MAX_CHAR_LIMIT) {
                            onChange(text);
                            // dispatch(
                            //   setState({
                            //     key: "storeFormData",
                            //     value: { ...storeFormData, description: text },
                            //   })
                            // );
                          } else {
                            setError("description", {
                              type: "manual",
                              message: `Cannot exceed ${MAX_CHAR_LIMIT} characters`,
                            });
                          }
                        }}
                        placeholderTextColor={Colors.gray.dark}
                        value={value}
                      />
                    )}
                  />
                </View>
                <Typography
                  size={16}
                  weight="500"
                  style={{ color: Colors.gray.medium }}
                >
                  {desc.length}/{MAX_CHAR_LIMIT} characters
                </Typography>
                {errors.description && (
                  <Typography
                    size={14}
                    weight="500"
                    color="#DC2626"
                    style={{ marginTop: 5 }}
                  >
                    {errors.description.message}
                  </Typography>
                )}
              </View>
              <Typography style={{marginTop:10}} size={16} color={Colors.gray.medium}>Add an image (Optional)</Typography>
               <View className="flex-row items-center">
                  <Pressable
                    onPress={selectImages}
         
                    className="h-20 w-20 border-dotted h border-gray-400 border rounded-xl flex-row justify-center items-center"
                  >
                    <Image source={Icons.image} className="w-5 h-5" />
                  </Pressable>
                  
                  <View className="flex-row items-center ">
                    <DraggableFlatlist
                      setSelectedImg={setSelectedImg}
                      setIsDeleteImage={setIsDeleteImage}
                      productImages={productImgs}
                    />
                  </View>

                </View>
                  <Typography
                  size={12}
                  weight="600"
                  color={"#DC6803"}
                  style={{ marginTop: 2, marginBottom: 5 }}
                >
                  Png, Jpg format <Text>•</Text> Max. 5MB
                </Typography>
                <View className='absolute bottom-5 right-5 left-5' style={{bottom:insets.bottom}}>

                <AppButton title="Submit my report" disabled={true}/>
                </View>
        </Wrapper>
    )
}

export default ReportOrderIssue

const styles = StyleSheet.create({
      prodDesc: {
    fontSize: 16,
    fontFamily: "Nunito-SemiBold",
  }
})