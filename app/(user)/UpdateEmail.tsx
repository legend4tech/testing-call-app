import AppButton from "@/components/buttons/AppButton";
import FormField from "@/components/formatting/FormField";
import Typography from "@/components/formatting/Typography";
import TopHeader from "@/components/ui/TopHeader";
import Wrapper from "@/components/ui/Wrapper";
import { Colors } from "@/constants/Colors";
import { storeItem } from "@/helpers/utils/appmmkvStorage";
import { apiCall, handleError } from "@/helpers/utils/request";
import { useMutation } from "@tanstack/react-query";
import { router } from "expo-router";

import React from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TouchableWithoutFeedback,
  View,
} from "react-native";
type EmailFormValues = {
  email: string;
};

const UpdateEmail = () => {
  const {
    control,
    handleSubmit,
    formState: { isValid },
  } = useForm<EmailFormValues>();

  const email = useWatch({ control, name: "email" });

  const { mutate, isPending } = useMutation({
    mutationFn: (data: { email: string }) =>
      apiCall("/user/email/new", "POST", data),
    onSuccess: async (data, variables) => {
      if (data && data?.data.email === email) {


        const res = await apiCall("/user/email/send-verification", "POST", {
          email,
        });
        storeItem("recoverEmail", variables.email)

        if (res) {
          router.push({
            pathname: "/(auth)/verifyEmail/[action]",
            params: { action: "verify",  },
          });
        }
      }
    },
    onError(error) {
      handleError(error)
    },
  });
 const onSubmit = async (data: { email: string }) => {
  Keyboard.dismiss();
  const trimmedEmail = data.email.trim();
  mutate({ email: trimmedEmail });
};

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
        <Wrapper>
          <TopHeader title="Enter your email" />
          <View style={{ flex: 1, marginTop: 50 }}>
            <FormField
              autoCapitalize="none"
              control={control}
              name="email"
              placeholder="Enter email address"
              rules={{ required: true, pattern: /^\S+@\S+\.\S+$/ }}
            />
            <Typography
              size={16}
              weight="400"
              color={Colors.white.main}
              style={{ textAlign: "center", marginTop: 20 }}
            >
              Ensure you enter a valid email address, it will be verified in the
              next screen.
            </Typography>
          </View>
          <AppButton
            isLoading={isPending}
            disabled={!email || !isValid || isPending}
            title="Add email address"
            handlePress={handleSubmit(onSubmit)}
          />
        </Wrapper>
    </KeyboardAvoidingView>
      </TouchableWithoutFeedback>
  );
};

export default UpdateEmail;

const styles = StyleSheet.create({});
