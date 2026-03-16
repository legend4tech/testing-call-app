import { Colors } from "@/constants/Colors";
import ScrollableTabView from "@itenl/react-native-scrollable-tabview";
import { StatusBar } from "expo-status-bar";
import React, { useRef } from "react";
import { StyleSheet, TextStyle, ViewStyle } from "react-native";

type StackItem = {
  screen: React.ComponentType<any>;
  tabLabel: string;
};

type Props = {
  title?: () => React.ReactNode;
  header?: React.ReactNode;
  stacks: StackItem[];
  firstIndex?: number;
  tabsStyle?: ViewStyle;
  tabStyle?: ViewStyle;
  tabUnderlineStyle?: ViewStyle;
  textStyle?: TextStyle;
  textActiveStyle?: TextStyle;
};

const ScrollabeSwipeableTab: React.FC<Props> = ({
  title,
  header,
  stacks,
  firstIndex = 0,
  tabsStyle,
  tabStyle,
  tabUnderlineStyle,
  textStyle,
  textActiveStyle,
}) => {
  const scrollableTabViewRef = useRef<any>(null);

  return (
    <>
      <StatusBar style="light" />
      <ScrollableTabView
        title={title}
        header={header}
        ref={scrollableTabViewRef}
        onTabviewChanged={(index: number, tabLabel: string) => {

        }}
        mappingProps={{
          rootTime: Date.now(),
        }}
        stacks={stacks}
        // FIXED: Remove paddingLeft and set consistent background
        tabWrapStyle={{ 
          flex: 1, 
          backgroundColor: Colors.primary.main 
        }}
        tabActiveOpacity={1}
        enableCachePage={true}
        lazy={true}
        // FIXED: Ensure proper style merging and override library defaults
        tabsStyle={[
          // Force base styles first
          {
            height: 40,
            backgroundColor: Colors.primary.main,
            borderBottomWidth: 0,
            elevation: 0,
            shadowOpacity: 0,
          },
          styles.tabsStyle,
          tabsStyle, // User styles last for highest priority
        ]}
        tabStyle={[
          // Force base styles first
          {
            backgroundColor: Colors.primary.main,
            borderBottomWidth: 0,
            borderWidth: 0,
            shadowOpacity: 0,
            elevation: 0,
          },
          styles.tabStyle,
          tabStyle, // User styles last
        ]}
        tabUnderlineStyle={[
          // Force white underline with high priority
          {
            backgroundColor: "#ffffff",
            height: 2,
            borderRadius: 0,
            marginHorizontal: 0,
            left: 0,
            right: 0,
          },
          styles.tabUnderlineStyle,
          tabUnderlineStyle, // User styles last
        ]}
        textStyle={[styles.textStyle, textStyle]}
        textActiveStyle={[styles.textActiveStyle, textActiveStyle]}
        firstIndex={firstIndex}
        useScroll={true}
        toTabsOnTab={true}
        oneTabHidden={true}
        tabsEnableAnimated={false}
        tabsEnableAnimatedUnderlineContentWidth={true}
        
        // FIXED: Add additional props that some versions of this library use
        indicatorStyle={{
          backgroundColor: "#ffffff",
          height: 2,
        }}
        underlineStyle={{
          backgroundColor: "#ffffff",
          height: 2,
        }}
        activeTextColor="#ffffff"
        inactiveTextColor="#787a84"
        underlineColor="#ffffff"
      />
    </>
  );
};

export default ScrollabeSwipeableTab;

const styles = StyleSheet.create({
  tabsStyle: {
    height: 40,
    fontFamily: "Nunito-SemiBold",
    backgroundColor: Colors.primary.main,
    columnGap: 8,
    // Additional overrides
    borderBottomWidth: 0,
    elevation: 0,
    shadowOpacity: 0,
  },
  tabStyle: {
    backgroundColor: Colors.primary.main,
    borderBottomColor: "transparent",
    borderBottomWidth: 0,
    width: "100%",
    fontFamily: "Nunito-SemiBold",
    // Additional overrides
    borderWidth: 0,
    shadowOpacity: 0,
    elevation: 0,
  },
  tabUnderlineStyle: {
    backgroundColor: "#ffffff",
    height: 2,
    // Additional overrides
    borderRadius: 0,
    marginHorizontal: 0,
    left: 0,
    right: 0,
  },
  textStyle: {
    color: "#787a84",
    fontSize: 16,
    fontFamily: "Nunito-SemiBold",
  },
  textActiveStyle: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "700",
    fontFamily: "Nunito-SemiBold",
  },
});