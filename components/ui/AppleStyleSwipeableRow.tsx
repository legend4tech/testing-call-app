import { Colors } from '@/constants/Colors';

import { Ionicons } from '@expo/vector-icons';

import React, { Component, PropsWithChildren } from 'react';

import { Animated, I18nManager, StyleSheet, Text, View } from 'react-native';

import { RectButton } from 'react-native-gesture-handler';

import Swipeable from 'react-native-gesture-handler/Swipeable';

interface AppleStyleSwipeableRowProps {
  onMorePress?: () => void;
  onArchivePress?: () => void;
  onSwipeStart?: () => void;
  onSwipeEnd?: () => void;
  onRef?: (ref: Swipeable | null) => void;
}

export default class AppleStyleSwipeableRow extends Component<PropsWithChildren<AppleStyleSwipeableRowProps>> {
  private renderRightAction = (
    text: string,
    color: string,
    x: number,
    progress: Animated.AnimatedInterpolation<number>
  ) => {
    const trans = progress.interpolate({
      inputRange: [0, 1],
      outputRange: [x, 0],
    });

    const pressHandler = () => {
      this.close();
      if (text === 'More' && this.props.onMorePress) {
        this.props.onMorePress();
      } else if (text === 'Archive' && this.props.onArchivePress) {
        this.props.onArchivePress();
      }
    };

    return (
      <Animated.View style={{ flex: 1, transform: [{ translateX: trans }] }}>
        <RectButton style={[styles.rightAction, { backgroundColor: color }]} onPress={pressHandler}>
          <Ionicons
            name={text === 'More' ? 'ellipsis-horizontal' : 'archive'}
            size={24}
            color={'#fff'}
            style={{ marginBottom: 4 }}
          />
          <Text style={styles.actionText}>{text}</Text>
        </RectButton>
      </Animated.View>
    );
  };

  private renderRightActions = (
    progress: Animated.AnimatedInterpolation<number>,
    _dragAnimatedValue: Animated.AnimatedInterpolation<number>
  ) => (
    <View
      style={{
        width: 192,
        flexDirection: I18nManager.isRTL ? 'row-reverse' : 'row',
      }}>
      {this.renderRightAction('More', '#C8C7CD', 192, progress)}
      {this.renderRightAction('Archive', Colors.gray.dark, 128, progress)}
    </View>
  );

  private swipeableRow?: Swipeable;

  private updateRef = (ref: Swipeable) => {
    this.swipeableRow = ref;
    this.props.onRef?.(ref);
  };

  private close = () => {
    this.swipeableRow?.close();
  };

  private isOpen = false;

  render() {
    const { children, onSwipeStart, onSwipeEnd } = this.props;
    return (
      <Swipeable
        ref={this.updateRef}
        friction={2}
        enableTrackpadTwoFingerGesture
        rightThreshold={40}
        renderRightActions={this.renderRightActions}
        containerStyle={{ 
          overflow: 'visible',
          margin: 0,
          padding: 0,
          alignSelf: 'stretch',
        }}
        onSwipeableWillOpen={(direction) => {
          this.isOpen = true;
          onSwipeStart?.();
          console.log(`Opening swipeable from the ${direction}`);
        }}
        onSwipeableOpen={(direction) => {
          this.isOpen = true;
          console.log(`Opening swipeable from the ${direction}`);
        }}
        onSwipeableWillClose={(direction) => {
          this.isOpen = false;
          onSwipeEnd?.();
          console.log(`Closing swipeable to the ${direction}`);
        }}
        onSwipeableClose={(direction) => {
          this.isOpen = false;
          console.log(`Closing swipeable to the ${direction}`);
        }}>
        {children}
      </Swipeable>
    );
  }

  public getIsOpen = () => {
    return this.isOpen;
  }
}

const styles = StyleSheet.create({
  leftAction: {
    flex: 1,
    backgroundColor: '#497AFC',
    justifyContent: 'center',
  },
  actionText: {
    color: 'white',
    fontSize: 16,
    backgroundColor: 'transparent',
    paddingTop: 4,
    paddingBottom: 4,
  },
  rightAction: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    margin: 0,
    padding: 0,
  },
});

