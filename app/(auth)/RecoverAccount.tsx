import AppButton from "@/components/buttons/AppButton";
import BackButton from "@/components/buttons/BackButton";
import FormField from "@/components/formatting/FormField";
import Typography from "@/components/formatting/Typography";
import Wrapper from "@/components/ui/Wrapper";
import useAuth from "@/hooks/useAuth";
import { TouchableWithoutFeedback } from "@gorhom/bottom-sheet";
import { router } from "expo-router";
import React from "react";
import { useForm } from "react-hook-form";
import { Keyboard, KeyboardAvoidingView, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const RecoverAccount = () => {
  const { recoverAcct, isRecovering } = useAuth();
const insets =useSafeAreaInsets()
  const goBack = () => {
    router.back();
  };
  type dataType = {
    email: string;
  };
  const {
    control,
    handleSubmit,
    formState: { isValid },watch
  } = useForm<dataType>();
const onSubmit = (data: { email: string }) => {
 
    const trimmedEmail = data.email.trim(); 
    recoverAcct({ email: trimmedEmail });
  };
const email =watch("email")
  return (
        <Wrapper useBottomSafeArea={false}>
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
          <View className="flex-1  h-full pb-10">
            <BackButton handlePress={goBack} otherStyles="width: 10%" />
        
            <View className="w-full px-6  py-10 flex-1">
              <Typography weight="800" size={24}  color="#B5B5B5" align="center" style={{ paddingHorizontal: 25, marginBottom: 56 }}> {" "} Enter the email linked to your account{" "} </Typography>
              <FormField control={control} autoCapitalize="none" editable={!isRecovering} name="email" placeholder="Enter email address" />
            </View>
            
            <View style={{position:"absolute",right:20,left:20, bottom:insets.bottom}}>
              <AppButton isLoading={isRecovering} disabled={!email||isRecovering} title="Next" handlePress={handleSubmit(onSubmit)}/>
            </View>
          </View>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
        </Wrapper>
  );
};

export default RecoverAccount;
