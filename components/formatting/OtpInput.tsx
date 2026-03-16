// /* eslint-disable react/display-name */

// import { Colors } from '@/constants/Colors';
// import { LinearGradient } from 'expo-linear-gradient';
// import React, {
//   forwardRef,
//   useCallback,
//   useEffect,
//   useImperativeHandle,
//   useRef,
//   useState
// } from 'react';

// import { Animated, Easing, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

// type OtpProps = {
//   isFormEditable: boolean;
//   numberOfInputs?: number;
//   onSubmit: (value: string) => void;
//   onValidityChange?: (isValid: boolean) => void;
//   isValid?: boolean;
//   customWidth?: number;
// };

// // Custom ref type for the OTP component
// export type OtpRef = {
//   focus: () => void;
// };

// const Otp = forwardRef<OtpRef, OtpProps>(({
//   isFormEditable,
//   numberOfInputs = 6,
//   onSubmit,
//   onValidityChange,
//   isValid = false,
//   customWidth = 55
// }, ref) => {
//   type OtpInputBoxProps = {
//     value: string;
//     isFocused: boolean;
//     // isValid: boolean;
//     isAllFilled?: boolean;
//   };

//   const OtpInputBox = React.memo(({
//     value,
//     isFocused,

//     isAllFilled
//   }: OtpInputBoxProps) => {
//     const isPlaceholder = value === '';
//     const blinkAnim = useRef(new Animated.Value(0)).current;

//     useEffect(() => {
//       if (isFocused) {
//         Animated.loop(
//           Animated.sequence([
//             Animated.timing(blinkAnim, {
//               toValue: 1,
//               duration: 500,
//               useNativeDriver: true,
//               easing: Easing.linear
//             }),
//             Animated.timing(blinkAnim, {
//               toValue: 0,
//               duration: 500,
//               useNativeDriver: true,
//               easing: Easing.linear
//             }),
//           ])
//         ).start();
//       } else {
//         blinkAnim.setValue(0);
//       }
//     }, [isFocused]);

//     return (
//       <View style={[styles.inputWrapper, { width: customWidth, height: customWidth }]}>
//         {value !== '' ? (


//           <LinearGradient
//             colors={['#0B5297', '#062B4F']}
//             start={{ x: 0.5, y: 0 }}
//             end={{ x: 0.5, y: 1 }}
//             style={{
//               borderRadius: 27.5,
//               padding: 2

//             }}

//           >
//             <View
//               style={{
//                 borderRadius: 27.5,
//                 backgroundColor: isAllFilled ? Colors.primary.main : '#292929',
//                 justifyContent: 'center',
//                 alignItems: 'center',
//                 width: 55,
//                 height: 55
//               }}
//             >
//               <Text style={[styles.dotText, isPlaceholder && styles.placeholderText]}>
//                 •
//               </Text>
//             </View>
//           </LinearGradient>
//         ) : (
//           // No border, plain background when empty
//           <View
//             style={{
//               borderRadius: 27.5,
//               backgroundColor: '#292929',
//               justifyContent: 'center',
//               alignItems: 'center',
//               width: 55,
//               height: 55
//             }}
//           >
//             <Text style={[styles.dotText, styles.placeholderText]}>
//               •
//             </Text>
//           </View>
//         )}

//         {isFocused && (
//           <Animated.View
//             style={[
//               styles.cursor,
//               { opacity: blinkAnim },
//             ]}
//           />
//         )}
//       </View>
//     );
//   });

//   const [otpValue, setOtpValue] = useState<string>('');
//   const [error, setError] = useState<string | undefined>(undefined);
//   const hiddenInputRef = useRef<TextInput | null>(null);
//   const [isInputFocused, setIsInputFocused] = useState<boolean>(false);
//   const [isAllFilled, setIsAllFilled] = useState(false);

//   const $onSubmit = useCallback((finalCode: string) => {
//     if (finalCode.length < numberOfInputs) {
//       setError('Please enter a complete OTP.');
//       onValidityChange?.(false);
//       return;
//     }
//     setError(undefined);
//     onSubmit(finalCode);
//     onValidityChange?.(true);
//   }, [numberOfInputs, onSubmit, onValidityChange]);

//   const handleOtpChange = (text: string) => {
//     const newOtpValue = text.replace(/[^0-9]/g, '');
//     const finalValue = newOtpValue.slice(0, numberOfInputs);
//     setOtpValue(finalValue);
//     const allFilled = finalValue.length === numberOfInputs;
//     setIsAllFilled(allFilled);
//     const valid = finalValue.length === numberOfInputs;
//     onValidityChange?.(valid);

//     if (valid) {
//       $onSubmit(finalValue);
//     }
//   };

//   const focusInput = () => {
//     hiddenInputRef.current?.focus();
//   };



//   useEffect(() => {
//     if (isFormEditable) {
//       const delay = setTimeout(() => {
//         focusInput();
//       }, 100);
//       return () => clearTimeout(delay);
//     }
//   }, [isFormEditable]);

//   useImperativeHandle(ref, () => ({
//     focus: focusInput
//   }));

//   const code = otpValue.split('').concat(Array(numberOfInputs - otpValue.length).fill(''));

//   return (
//     <View style={styles.container}>
//       <Pressable style={styles.otpContainer} onPress={focusInput} disabled={!isFormEditable}>
//         {code.map((value, index) => (
//           <OtpInputBox
//             key={index}
//             value={value}
//             isAllFilled={isAllFilled}
//             isFocused={index === otpValue.length && isInputFocused}

//           />
//         ))}
//       </Pressable>
//       {error && <Text style={styles.errorText}>{error}</Text>}
//       <TextInput
//         ref={hiddenInputRef}
//         style={styles.hiddenInput}
//         value={otpValue}
//         maxLength={numberOfInputs}
//         keyboardType="phone-pad"
//         autoComplete="sms-otp"
//         textContentType="oneTimeCode"
//         onChangeText={handleOtpChange}
//         editable={isFormEditable}
//         onFocus={() => setIsInputFocused(true)}
//         onBlur={() => setIsInputFocused(false)}
//       // onBlur={handleBlur}
//       />
//     </View>
//   );
// });

// const styles = StyleSheet.create({
//   container: { alignItems: 'center', justifyContent: 'center' },
//   otpContainer: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, marginVertical: 20 },
//   inputWrapper: {
//     position: 'relative',
//     width: 55,
//     height: 55,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   otpInput: {
//     width: '100%',
//     height: '100%',
//     borderRadius: 27.5,
//     backgroundColor: '#292929',
//     textAlign: 'center',
//     borderWidth: 2,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   dotText: {
//     color: '#ffffff',
//     fontWeight: '700',
//     fontSize: 45,
//   },
//   placeholderText: {
//     color: '#B5B5B5',
//     fontSize: 40,
//   },
//   cursor: {
//     position: 'absolute',
//     width: 2,
//     height: 20,
//     backgroundColor: '#fff',
//   },
//   hiddenInput: {
//     position: 'absolute',
//     width: 1,
//     height: 1,
//     opacity: 0,
//     color: 'transparent',
//   },
//   errorText: { color: 'red', marginTop: 10 },
// });

// export default Otp;
/* eslint-disable react/display-name */

/* eslint-disable react/display-name */

/* eslint-disable react/display-name */

import { Colors } from '@/constants/Colors';
import { LinearGradient } from 'expo-linear-gradient';
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState
} from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';

type OtpProps = {
  isFormEditable: boolean;
  numberOfInputs?: number;
  onSubmit: (value: string) => void;
  onValidityChange?: (isValid: boolean) => void;
  isValid?: boolean;
  customWidth?: number;
  autoFocus?: boolean;
};

// Custom ref type for the OTP component
export type OtpRef = {
  focus: () => void;
  clearField: () => void;
};

const Otp = forwardRef<OtpRef, OtpProps>(
  (
    {
      isFormEditable,
      numberOfInputs = 6,
      onSubmit,
      onValidityChange,
      isValid = false,
      customWidth = 55,
      autoFocus = true,
    },
    ref
  ) => {
    type OtpInputBoxProps = {
      value: string;
      isFocused: boolean;
      isAllFilled?: boolean;
    };

    const OtpInputBox = React.memo(
      ({ value, isFocused, isAllFilled }: OtpInputBoxProps) => {
        const isPlaceholder = value === '';
        const blinkAnim = useRef(new Animated.Value(0)).current;
        const transitionAnim = useRef(new Animated.Value(value === '' ? 0 : 1))
          .current;

        // Blinking cursor
        useEffect(() => {
          if (isFocused) {
            Animated.loop(
              Animated.sequence([
                Animated.timing(blinkAnim, {
                  toValue: 1,
                  duration: 500,
                  useNativeDriver: true,
                  easing: Easing.linear,
                }),
                Animated.timing(blinkAnim, {
                  toValue: 0,
                  duration: 500,
                  useNativeDriver: true,
                  easing: Easing.linear,
                }),
              ])
            ).start();
          } else {
            blinkAnim.setValue(0);
          }
        }, [isFocused]);

        // Scale + fade animation when value changes
        useEffect(() => {
          Animated.timing(transitionAnim, {
            toValue: value === '' ? 0 : 1,
            duration: 500,
            easing: Easing.elastic(1.2),
            useNativeDriver: true,
          }).start();
        }, [value]);

        // Calculate responsive size based on screen width
        const screenWidth = Dimensions.get('window').width;
        const responsiveSize = screenWidth < 360 
          ? Math.max(44, customWidth * 0.8)  // Small devices: 80% of default (min 44px)
          : screenWidth < 400 
          ? Math.max(48, customWidth * 0.9)  // Medium devices: 90% of default (min 48px)
          : customWidth;                      // Large devices: full size (55px)
        const size = responsiveSize;
        const radius = size / 2;

        const scale = transitionAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [0.85, 1.05],
        });

        const opacity = transitionAnim;

        return (
          <View
            style={[
              styles.inputWrapper,
              { width: size, height: size },
            ]}
          >
            {/* Base empty circle */}
            <View
              style={{
                borderRadius: radius,
                backgroundColor: '#292929',
                justifyContent: 'center',
                alignItems: 'center',
                width: size,
                height: size,
              }}
            >
              <View style={{ justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                <Text
                  style={[
                    styles.dotText,
                    styles.placeholderText,
                  ]}
                >
                  •
                </Text>
              </View>
            </View>

            {/* Animated overlay for blue outline + dot */}
            <Animated.View
              style={[
                StyleSheet.absoluteFill,
                {
                  justifyContent: 'center',
                  alignItems: 'center',
                  opacity,
                  transform: [{ scale }],
                },
              ]}
              pointerEvents="none"
            >
              <LinearGradient
                colors={['#0B5297', '#062B4F']}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={{
                  borderRadius: radius,
                  padding: 2,
                  width: size,
                  height: size,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <View
                  style={{
                    borderRadius: radius,
                    backgroundColor: isAllFilled
                      ? Colors.primary.main
                      : '#292929',
                    justifyContent: 'center',
                    alignItems: 'center',
                    width: size - 4,
                    height: size - 4,
                  }}
                >
                  <View style={{ justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                    <Text
                      style={[
                        styles.dotText,
                        isPlaceholder && styles.placeholderText,
                      ]}
                    >
                      •
                    </Text>
                  </View>
                </View>
              </LinearGradient>
            </Animated.View>

            {isFocused && (
              <Animated.View
                style={[
                  styles.cursor,
                  { opacity: blinkAnim, left: size / 2 - 1 },
                ]}
              />
            )}
          </View>
        );
      }
    );

    const [otpValue, setOtpValue] = useState<string>('');
    const [error, setError] = useState<string | undefined>(undefined);
    const hiddenInputRef = useRef<TextInput | null>(null);
    const [isInputFocused, setIsInputFocused] = useState<boolean>(false);
    const [isAllFilled, setIsAllFilled] = useState(false);

    const $onSubmit = useCallback(
      (finalCode: string) => {
        if (finalCode.length < numberOfInputs) {
          setError('Please enter a complete OTP.');
          onValidityChange?.(false);
          return;
        }
        setError(undefined);
        onSubmit(finalCode);
        onValidityChange?.(true);
      },
      [numberOfInputs, onSubmit, onValidityChange]
    );

    const handleOtpChange = (text: string) => {
      const newOtpValue = text.replace(/[^0-9]/g, '');
      const finalValue = newOtpValue.slice(0, numberOfInputs);
      setOtpValue(finalValue);
      const allFilled = finalValue.length === numberOfInputs;
      setIsAllFilled(allFilled);
      const valid = finalValue.length === numberOfInputs;
      onValidityChange?.(valid);

      if (valid) {
        $onSubmit(finalValue);
      }
    };

    const focusInput = () => {
      hiddenInputRef.current?.focus();
    };

    useEffect(() => {
      if (isFormEditable && autoFocus) {
        const delay = setTimeout(() => {
          focusInput();
        }, 100);
        return () => clearTimeout(delay);
      }
    }, [isFormEditable, autoFocus]);

    const clearField = useCallback(() => {
      setOtpValue('');
      setIsAllFilled(false);
      onValidityChange?.(false);
      setError(undefined);
    }, [onValidityChange]);

    useImperativeHandle(ref, () => ({
      focus: focusInput,
      clearField: clearField,
    }));

    const code = otpValue
      .split('')
      .concat(Array(numberOfInputs - otpValue.length).fill(''));

    return (
      <View style={styles.container}>
        <Pressable
          style={styles.otpContainer}
          onPress={focusInput}
          disabled={!isFormEditable}
        >
          {code.map((value, index) => (
            <OtpInputBox
              key={index}
              value={value}
              isAllFilled={isAllFilled}
              isFocused={index === otpValue.length && isInputFocused}
            />
          ))}
        </Pressable>
        {error && <Text style={styles.errorText}>{error}</Text>}
        <TextInput
          ref={hiddenInputRef}
          style={styles.hiddenInput}
          value={otpValue}
          // autoFocus={true}
          maxLength={numberOfInputs}
          keyboardType="phone-pad"
          autoComplete="sms-otp"
          textContentType="oneTimeCode"
          onChangeText={handleOtpChange}
          editable={isFormEditable}
          onFocus={() => setIsInputFocused(true)}
          onBlur={() => setIsInputFocused(false)}
        />
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center' },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginVertical: 20,
  },
  inputWrapper: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dotText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 45,
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
    lineHeight: 45,
  },
  placeholderText: {
    color: '#B5B5B5',
    fontSize: 40,
    lineHeight: 40,
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
  cursor: {
    position: 'absolute',
    width: 2,
    height: 20,
    backgroundColor: '#fff',
    top: '50%',
    transform: [{ translateY: -10 }],
  },
  hiddenInput: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
    color: 'transparent',
  },
  errorText: { color: 'red', marginTop: 10 },
});

export default Otp;
