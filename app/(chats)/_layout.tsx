import { Stack } from "expo-router";
import React from "react";

const PostLayout = () => {
  return (
    <Stack>
      <Stack.Screen
        name="ChatSearch"
        options={{ headerShown: false, animation: "fade" }}
      />
      <Stack.Screen name="IncomingRequest" options={{ headerShown: false }} />
      <Stack.Screen name="ChatBoard" options={{ headerShown: true }} />
      <Stack.Screen name="ChatStatus" options={{ headerShown: false }} />
      <Stack.Screen name="CreateGroupChat" options={{ headerShown: false }} />
      <Stack.Screen name="NewChatCodeScane" options={{ headerShown: false }} />
      <Stack.Screen name="RequestMoney" options={{ headerShown: false }} />
      <Stack.Screen name="MonieChecks" options={{ headerShown: false }} />
      <Stack.Screen name="AttachmentStore" options={{ headerShown: false }} />
      <Stack.Screen name="IncomingOrder" options={{ headerShown: false }} />
      <Stack.Screen name="AttachmentWallet" options={{ headerShown: false }} />
      <Stack.Screen name="SharedFiles" options={{ headerShown: false }} />
      <Stack.Screen name="FileDetails" options={{ headerShown: false }} />
      <Stack.Screen name="MessageStatus" options={{ headerShown: false }} />
      <Stack.Screen name="ForwardNumbers" options={{ headerShown: false }} />
      <Stack.Screen name="OfficialProfile" options={{ headerShown: false }} />
      <Stack.Screen name="LiveLocation" options={{ headerShown: false }} />
      <Stack.Screen name="NewChat" options={{ headerShown: false }} />
      <Stack.Screen name="FilePreview" options={{ headerShown: false }} />
    </Stack>
  );
};

export default PostLayout;
