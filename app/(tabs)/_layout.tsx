// /* eslint-disable react/display-name */
// import Typography from "@/components/formatting/Typography";
// import { AccountSvg } from "@/components/icons/Account";
// import { AccountFillIcon } from "@/components/icons/AccountFill";
// import { ChatSvg } from "@/components/icons/Chat";
// import { ChatFillIcon } from "@/components/icons/ChatFill";
// import { HomeSvg } from "@/components/icons/HomeSvg";
// import { Colors } from "@/constants/Colors";
// import { BlurView } from "expo-blur";
// import { Tabs } from "expo-router";
// import React, { useMemo } from "react";
// import { Platform, StyleSheet, View } from "react-native";

// type PropsType = {
//   focused: boolean;
//   title: string;
//   islocked: boolean;
// };

// const TabIcon = React.memo(({ focused, title }: PropsType) => {

//   const { IconComponent, iconProps } = useMemo(() => {
//     if (title === "Home") {
//       return {
//         IconComponent: HomeSvg,
//         iconProps: focused
//           ? {
//               gradientStart: Colors.primary.blue,
//               gradientEnd: Colors.primary.darkBlue,
//               strokeStart: Colors.primary.blue,
//               strokeEnd: Colors.primary.darkBlue,
//             }
//           : {
//               gradientStart: Colors.gray.dark,
//               gradientEnd: Colors.gray.dark,
//               strokeStart: Colors.gray.dark,
//               strokeEnd: Colors.gray.dark,
//             }
//       };
//     } else if (title === "Chat") {
//       return {
//         IconComponent: focused ? ChatFillIcon : ChatSvg,
//         iconProps: focused
//           ? {
//               startColor: Colors.primary.blue,
//               endColor: Colors.primary.darkBlue,
//             }
//           : {
//               fillColor: Colors.gray.dark,
//               strokeColor: Colors.gray.dark,
//             }
//       };
//     } else if (title === "Account") {
//       return {
//         IconComponent: focused ? AccountFillIcon : AccountSvg,
//         iconProps: focused
//           ? {
//               startColor: Colors.primary.blue,
//               endColor: Colors.primary.darkBlue,
//             }
//           : {
//               fillColor: Colors.gray.dark,
//               strokeColor: Colors.gray.dark,
//             }
//       };
//     } else {
//       const FallbackIcon = () => null;
//       FallbackIcon.displayName = "FallbackIcon";
//       return {
//         IconComponent: FallbackIcon,
//         iconProps: {}
//       };
//     }
//   }, [focused, title]);

//   return (
//     <View style={{ alignItems: "center", justifyContent: "center", minWidth: 70, gap: 4 }}>
//       <IconComponent {...iconProps} />
//       <Typography numberOfLines={1} size={12} weight="500" color={Colors.gray.dark}>
//         {title}
//       </Typography>
//     </View>
//   );
// });

// TabIcon.displayName = "TabIcon";

// const TabBarBackground = () => {
//   return (
//     <BlurView 
//       intensity={100} 
//       tint="dark" 
//       style={StyleSheet.absoluteFill}
//     />
//   );
// };

// const TabsLayout = () => {
//   // Memoize the tab icon functions to prevent recreating them on every render
//   const homeTabIcon = useMemo(
//     () => ({ focused }: { focused: boolean }) => (
//       <TabIcon title="Home" islocked={true} focused={focused} />
//     ),
//     []
//   );

//   const chatTabIcon = useMemo(
//     () => ({ focused }: { focused: boolean }) => (
//       <TabIcon title="Chat" islocked={true} focused={focused} />
//     ),
//     []
//   );

//   const accountTabIcon = useMemo(
//     () => ({ focused }: { focused: boolean }) => (
//       <TabIcon title="Account" islocked={false} focused={focused} />
//     ),
//     []
//   );

//   return (



//     <Tabs
//       screenOptions={{
//         tabBarStyle: {
//           position: 'absolute',
//           backgroundColor: "transparent", // Fallback color
//           borderTopWidth: 0,
//           paddingTop: Platform.OS==="android"?2:10,
//           elevation: 0,
//           shadowOpacity: 0,
//         },
//         tabBarBackground: () => <TabBarBackground />,
        
//         tabBarShowLabel: false,
//         headerShown: false,
//         tabBarHideOnKeyboard: true,
//         lazy: false,
//         tabBarActiveTintColor: Colors.primary.blue,
//         tabBarInactiveTintColor: Colors.gray.dark,
//         // Add Android-specific optimizations
//         ...(Platform.OS === 'android' && {
//           tabBarPressColor: 'transparent',
//           tabBarPressOpacity: 0.8,
//         }),
//       }}
//     >
//       <Tabs.Screen
//         name="Home"
//         options={{
//           title: "Home",
//           tabBarIcon: homeTabIcon,
//         }}
//       />

//       <Tabs.Screen
//         name="Chat"
//         options={{
//           title: "Chat",
//           tabBarIcon: chatTabIcon,
//         }}
//       />
    

//       <Tabs.Screen
//         name="Account"
//         options={{
//           title: "Account",
//           tabBarIcon: accountTabIcon,
//         }}
//       />
//     </Tabs>

//   );
// };

// export default TabsLayout;
/* eslint-disable react/display-name */
import Typography from "@/components/formatting/Typography";
import { AccountSvg } from "@/components/icons/Account";
import { AccountFillIcon } from "@/components/icons/AccountFill";
import { ChatSvg } from "@/components/icons/Chat";
import { ChatFillIcon } from "@/components/icons/ChatFill";
import { HomeSvg } from "@/components/icons/HomeSvg";
import { Colors } from "@/constants/Colors";
import { BlurView } from "@react-native-community/blur";
import { LinearGradient } from "expo-linear-gradient";
import { Tabs } from "expo-router";
import React, { useMemo } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type PropsType = {
  focused: boolean;
  title: string;
  islocked: boolean;
};

const TabIcon = React.memo(({ focused, title }: PropsType) => {

  const { IconComponent, iconProps } = useMemo(() => {
    if (title === "Home") {
      return {
        IconComponent: HomeSvg,
        iconProps: focused
          ? {
              gradientStart: Colors.primary.blue,
              gradientEnd: Colors.primary.darkBlue,
              strokeStart: Colors.primary.blue,
              strokeEnd: Colors.primary.darkBlue,
            }
          : {
              gradientStart: Colors.gray.dark,
              gradientEnd: Colors.gray.dark,
              strokeStart: Colors.gray.dark,
              strokeEnd: Colors.gray.dark,
            }
      };
    } else if (title === "Chat") {
      return {
        IconComponent: focused ? ChatFillIcon : ChatSvg,
        iconProps: focused
          ? {
              startColor: Colors.primary.blue,
              endColor: Colors.primary.darkBlue,
            }
          : {
              fillColor: Colors.gray.dark,
              strokeColor: Colors.gray.dark,
            }
      };
    } else if (title === "Account") {
      return {
        IconComponent: focused ? AccountFillIcon : AccountSvg,
        iconProps: focused
          ? {
              startColor: Colors.primary.blue,
              endColor: Colors.primary.darkBlue,
            }
          : {
              fillColor: Colors.gray.dark,
              strokeColor: Colors.gray.dark,
            }
      };
    } else {
      const FallbackIcon = () => null;
      FallbackIcon.displayName = "FallbackIcon";
      return {
        IconComponent: FallbackIcon,
        iconProps: {}
      };
    }
  }, [focused, title]);

  return (
    <View style={{ alignItems: "center", justifyContent: "center", minWidth: 70, gap: 4 }}>
      <IconComponent {...iconProps} />
      <Typography numberOfLines={1} size={12} weight="500" color={focused ? Colors.white.main : Colors.gray.dark}>
        {title}
      </Typography>
    </View>
  );
});

TabIcon.displayName = "TabIcon";

const TabBarBackground = () => {
  const insets = useSafeAreaInsets();
  const androidTabBarHeight = Platform.OS === "android" ? 60 + Math.max(insets.bottom, 8) : 80;
  const iosTabBarHeight = 80; // Height to cover icons and text, stops where icons end
  const gradientExtension = 60; // Extend gradient upward beyond tab bar
  
  return (
    <>
      {/* Main blur view for tab bar */}
      {Platform.OS === "ios" && (
        <View style={[styles.tabBarBlur, { height: iosTabBarHeight }]}>
          <BlurView
            style={StyleSheet.absoluteFill}
            blurType="dark"
            blurAmount={10}
            reducedTransparencyFallbackColor="rgba(0,0,0,0.8)"
          />
        </View>
      )}
      {/* Extended gradient overlay that extends upward beyond tab bar for seamless fade */}
      {Platform.OS === "ios" && (
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.1)', 'rgba(0,0,0,0.3)', 'rgba(0,0,0,0.6)', Colors.primary.main]}
          locations={[0, 0.3, 0.6, 0.85, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={[
            styles.gradientOverlay,
            {
              height: iosTabBarHeight + gradientExtension,
              bottom: -gradientExtension,
            }
          ]}
          pointerEvents="none"
        />
      )}
      {/* Android background with safe area */}
      {Platform.OS === "android" && (
        <View style={[styles.tabBarBlur, { height: androidTabBarHeight, backgroundColor: 'rgba(0,0,0,0.8)' }]} />
      )}
    </>
  );
};

const TabsLayout = () => {
  const insets = useSafeAreaInsets();
  // Calculate dynamic height for Android to include safe area
  const androidTabBarHeight = Platform.OS === "android" ? 60 + Math.max(insets.bottom, 8) : 80;
  
  // Memoize the tab icon functions to prevent recreating them on every render
  const homeTabIcon = useMemo(
    () => ({ focused }: { focused: boolean }) => (
      <TabIcon title="Home" islocked={true} focused={focused} />
    ),
    []
  );

  const chatTabIcon = useMemo(
    () => ({ focused }: { focused: boolean }) => (
      <TabIcon title="Chat" islocked={true} focused={focused} />
    ),
    []
  );

  const accountTabIcon = useMemo(
    () => ({ focused }: { focused: boolean }) => (
      <TabIcon title="Account" islocked={false} focused={focused} />
    ),
    []
  );

  return (
    <View style={{ flex: 1 }}>
      <Tabs
      
        screenOptions={{
          tabBarStyle: {
            position: Platform.OS==='ios' ? 'absolute' : 'relative',
            backgroundColor: "transparent",
            borderTopWidth: 0,
            paddingTop: Platform.OS === "android" ? 8 : 12,
            paddingBottom: Platform.OS === "android" ? Math.max(insets.bottom, 8) : 12,
            height: androidTabBarHeight,
            elevation: 0,
            shadowOpacity: 0,
            borderColor: 'transparent',
            shadowOffset: { width: 0, height: 0 },
            shadowRadius: 0,
            borderWidth: 0,
          },
          tabBarBackground: () => <TabBarBackground />,
          tabBarShowLabel: false,
          headerShown: false,
          tabBarHideOnKeyboard: true,
          lazy: false,
          tabBarActiveTintColor: Colors.white.main,
          tabBarInactiveTintColor: Colors.gray.dark,
          tabBarItemStyle: {
            paddingVertical: 0,
            paddingHorizontal: 0,
          },
          ...(Platform.OS === 'android' && {
            tabBarPressColor: 'transparent',
            tabBarPressOpacity: 0.8,
          }),
          
        }}
      >
      <Tabs.Screen
        name="Home"
        options={{
          title: "Home",
          tabBarIcon: homeTabIcon,
        }}
      />

      <Tabs.Screen
        name="Chat"
        options={{
          title: "Chat",
          tabBarIcon: chatTabIcon,
        }}
      />

      <Tabs.Screen
        name="Account"
        options={{
          title: "Account",
          tabBarIcon: accountTabIcon,
        }}
      />
    </Tabs>
    </View>
  );
};

export default TabsLayout;

const styles = StyleSheet.create({
  tabBarBlur: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 0,
    overflow: 'visible', // KEY: allows extension to sample above
  },
  gradientOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 1,
  },
  tabBarExtension: {
    position: 'absolute',
    left: -20,
    right: -20,
    bottom: Platform.OS === "android" ? 60 : 80, // Start at the top edge of visible tab bar
    height: 60, // Extend upward into content area
    backgroundColor: 'transparent',
  },
});