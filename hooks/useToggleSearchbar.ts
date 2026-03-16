import { useEffect, useRef, useState } from 'react';
import { Animated } from 'react-native';

export type SearchBarAnimationType = 'fade' | 'slide' | 'expand' | 'fade-slide' | 'fade-expand' | 'slide-expand' | 'fade-slide-expand';

interface UseToggleSearchbarOptions {
  animationType?: SearchBarAnimationType;
  initialVisible?: boolean;
  // Animation configs
  fadeDuration?: number;
  slideDuration?: number;
  expandDuration?: number;
  slideDistance?: number;
  expandHeight?: number;
  // Spring animation configs (for slide)
  useSpring?: boolean;
  springTension?: number;
  springFriction?: number;
}

interface UseToggleSearchbarReturn {
  showSearchBar: boolean;
  toggleSearchBar: () => void;
  setShowSearchBar: (visible: boolean) => void;
  // Animated values (only provided if animation type includes them)
  searchBarOpacity?: Animated.Value;
  searchBarTranslateY?: Animated.Value;
  searchBarMaxHeight?: Animated.Value;
  searchBarHeight?: Animated.Value;
}

const useToggleSearchbar = (options: UseToggleSearchbarOptions = {}): UseToggleSearchbarReturn => {
  const {
    animationType = 'fade-slide',
    initialVisible = false,
    fadeDuration = 300,
    slideDuration = 300,
    expandDuration = 300,
    slideDistance = -20,
    expandHeight = 100,
    useSpring = false,
    springTension = 100,
    springFriction = 8,
  } = options;

  const [showSearchBar, setShowSearchBar] = useState(initialVisible);

  // Create animated values based on animation type
  const searchBarOpacity = useRef(new Animated.Value(initialVisible ? 1 : 0)).current;
  const searchBarTranslateY = useRef(new Animated.Value(initialVisible ? 0 : slideDistance)).current;
  const searchBarMaxHeight = useRef(new Animated.Value(initialVisible ? expandHeight : 0)).current;
  const searchBarHeight = useRef(new Animated.Value(initialVisible ? expandHeight : 0)).current;

  const toggleSearchBar = () => {
    setShowSearchBar((prev) => !prev);
  };

  useEffect(() => {
    const animations: Animated.CompositeAnimation[] = [];

    if (showSearchBar) {
      // Show search bar animations
      if (animationType.includes('fade')) {
        if (useSpring && animationType.includes('slide')) {
          // Reset opacity first for spring animation
          searchBarOpacity.setValue(0);
          animations.push(
            Animated.spring(searchBarOpacity, {
              toValue: 1,
              useNativeDriver: true,
              tension: springTension,
              friction: springFriction,
            })
          );
        } else {
          animations.push(
            Animated.timing(searchBarOpacity, {
              toValue: 1,
              duration: fadeDuration,
              useNativeDriver: !animationType.includes('expand') && !animationType.includes('height'),
            })
          );
        }
      }

      if (animationType.includes('slide')) {
        if (useSpring) {
          // Reset translateY first for spring animation
          searchBarTranslateY.setValue(slideDistance);
          animations.push(
            Animated.spring(searchBarTranslateY, {
              toValue: 0,
              useNativeDriver: true,
              tension: springTension,
              friction: springFriction,
            })
          );
        } else {
          animations.push(
            Animated.timing(searchBarTranslateY, {
              toValue: 0,
              duration: slideDuration,
              useNativeDriver: !animationType.includes('expand') && !animationType.includes('height'),
            })
          );
        }
      }

      if (animationType.includes('expand')) {
        animations.push(
          Animated.timing(searchBarMaxHeight, {
            toValue: expandHeight,
            duration: expandDuration,
            useNativeDriver: false, // height doesn't support native driver
          })
        );
      }

      if (animationType.includes('height')) {
        animations.push(
          Animated.timing(searchBarHeight, {
            toValue: expandHeight,
            duration: expandDuration,
            useNativeDriver: false, // height doesn't support native driver
          })
        );
      }
    } else {
      // Hide search bar animations
      if (animationType.includes('fade')) {
        animations.push(
          Animated.timing(searchBarOpacity, {
            toValue: 0,
            duration: fadeDuration * 0.83, // Slightly faster when hiding (250ms for 300ms default)
            useNativeDriver: !animationType.includes('expand') && !animationType.includes('height'),
          })
        );
      }

      if (animationType.includes('slide')) {
        animations.push(
          Animated.timing(searchBarTranslateY, {
            toValue: slideDistance,
            duration: slideDuration * 0.83, // Slightly faster when hiding
            useNativeDriver: !animationType.includes('expand') && !animationType.includes('height'),
          })
        );
      }

      if (animationType.includes('expand')) {
        animations.push(
          Animated.timing(searchBarMaxHeight, {
            toValue: 0,
            duration: expandDuration * 0.83, // Slightly faster when hiding
            useNativeDriver: false,
          })
        );
      }

      if (animationType.includes('height')) {
        animations.push(
          Animated.timing(searchBarHeight, {
            toValue: 0,
            duration: expandDuration * 0.83, // Slightly faster when hiding
            useNativeDriver: false,
          })
        );
      }
    }

    if (animations.length > 0) {
      Animated.parallel(animations).start();
    }
  }, [
    showSearchBar,
    animationType,
    fadeDuration,
    slideDuration,
    expandDuration,
    slideDistance,
    expandHeight,
    useSpring,
    springTension,
    springFriction,
    searchBarOpacity,
    searchBarTranslateY,
    searchBarMaxHeight,
    searchBarHeight,
  ]);

  // Return only the animated values that are needed based on animation type
  const returnValue: UseToggleSearchbarReturn = {
    showSearchBar,
    toggleSearchBar,
    setShowSearchBar,
  };

  if (animationType.includes('fade')) {
    returnValue.searchBarOpacity = searchBarOpacity;
  }
  if (animationType.includes('slide')) {
    returnValue.searchBarTranslateY = searchBarTranslateY;
  }
  if (animationType.includes('expand')) {
    returnValue.searchBarMaxHeight = searchBarMaxHeight;
  }
  if (animationType.includes('height')) {
    returnValue.searchBarHeight = searchBarHeight;
  }

  return returnValue;
};

export default useToggleSearchbar;
