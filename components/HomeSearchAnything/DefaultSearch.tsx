import { Colors } from '@/constants/Colors';
import Icons from '@/constants/Icons';
import images from '@/constants/images';
import useGetKeywords from '@/hooks/useGetKeywords';
import { bannerImage, pickImage } from '@/hooks/useImage';
import { RootState } from '@/redux/store';
import { EvilIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Voice from '@react-native-voice/voice';
import { BlurView } from 'expo-blur';
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Dimensions, FlatList, Image, Keyboard, KeyboardAvoidingView, Linking, PermissionsAndroid, Platform, Pressable, SafeAreaView, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import Modal from 'react-native-modal';
import { useSelector } from 'react-redux';
import AppButton from '../buttons/AppButton';
import Typography from '@/components/formatting/Typography';
import { CallIcon } from '../icons/CallIcon';
import CustomToast from '../modals/CustomToast';

import { TabSkeletonLoader } from '../ui/skeletonLoaders/TabSkeletonLoader';
import ImageDropdownOption from './comps/ImageDropdownOption';
import OptionsCard from './comps/OptionsCard';
import UniversalSearchFeature from './comps/UniversalSearchFeature';




const textData = [
    { id: 1, name: 'I  need a plumber to fix a leaking kitchen sink in Victoria Island, Lagos. Please bring your own tools and replace any wor...', logo: null },
    { id: 2, name: "I'd like someone to unclog my shower drain—it's ove...", logo: images.showerDrain },
    { id: 3, name: "I'd like someone to unclog my shower drain—it's ove...", logo: images.showerDrain },
    { id: 4, name: "I'd like someone to unclog my shower drain—it's ove...", logo: images.showerDrain },
]

interface DefaultSearchProps {
    visible: boolean;
    onClose: () => void;
}
const screenWidth = Dimensions.get('window').width;
const OUTER_WIDTH = screenWidth * 0.9;
const INNER_WIDTH = OUTER_WIDTH - 4;
const SEARCH_VISIT_KEY = 'search_modal_visits';
const APP_VERSION_KEY = 'app_version';
const SEARCH_HISTORY_KEY = 'search_history'; // Key for storing search history
const MAX_VISITS_TO_SHOW_HINT = 2;
const MAX_SEARCH_HISTORY = 20; // Maximum number of search history items
const CURRENT_APP_VERSION = '1.0.0'; // Update this when you want to reset hints

const DefaultSearch: React.FC<DefaultSearchProps> = ({ visible, onClose }) => {
    const { longitude, latitude } = useSelector((state: RootState) => state.user);

    
    const inputRef = useRef<TextInput>(null);
    const [searchValue, setSearchValue] = useState('');
    const [searchHistory, setSearchHistory] = useState<string[]>([]); // Store search history
    const [showReplaceModal, setShowReplaceModal] = useState(false);
    const [pendingSelection, setPendingSelection] = useState<{ name: string; logo?: any } | null>(null);
    const [isImageDropdownOpen, setIsImageDropdownOpen] = useState(false);
    const { data: keyWord, isPending } = useGetKeywords({ longitude, latitude })
    // Flatten keywords like DefaultCall does - render individual keywords horizontally
    // Sort by vendor count (descending), then alphabetically
    const keywords = (keyWord?.data?.categories.flatMap((item: any) => item.keywords) || [])
        .sort((a: any, b: any) => {
            const storesA = a?.total_stores || 0;
            const storesB = b?.total_stores || 0;
            // First sort by store count (descending)
            if (storesB !== storesA) {
                return storesB - storesA;
            }
            // Then sort alphabetically
            const nameA = (a?.name || "").toLowerCase();
            const nameB = (b?.name || "").toLowerCase();
            return nameA.localeCompare(nameB);
        })

    // Load search history on mount and when modal becomes visible
    useEffect(() => {
        const loadSearchHistory = async () => {
            try {
                const history = await AsyncStorage.getItem(SEARCH_HISTORY_KEY);
    
                if (history) {
                    const parsedHistory = JSON.parse(history);
                    const historyArray = Array.isArray(parsedHistory) ? parsedHistory : [];
                    setSearchHistory(historyArray);
                } else {
                    console.log('📚 No search history found');
                    setSearchHistory([]);
                }
            } catch (error) {
                console.error('Error loading search history:', error);
                setSearchHistory([]);
            }
        };
        if (visible) {
            loadSearchHistory(); // Reload history when modal opens
        }
    }, [visible]);

    // Save search to history
    const saveSearchToHistory = async (searchText: string) => {
        if (!searchText.trim()) return;
        
        try {
            const trimmedSearch = searchText.trim();
            setSearchHistory((prev) => {
                // Remove duplicates and add to beginning
                const updated = [trimmedSearch, ...prev.filter(item => item.toLowerCase() !== trimmedSearch.toLowerCase())]
                    .slice(0, MAX_SEARCH_HISTORY); // Keep only last MAX_SEARCH_HISTORY items
               
                // Save to AsyncStorage
                AsyncStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(updated)).catch(err => 
                    console.error('Error saving search history:', err)
                );
                
                return updated;
            });
        } catch (error) {
            console.error('Error saving search to history:', error);
        }
    };

    // Filter suggestions based on search input - only show search history
    const filteredSuggestions = useMemo(() => {
        
        if (!searchValue.trim()) {
            // When not typing, show recent search history
            const suggestions = searchHistory.slice(0, 8).map((text, index) => ({
                id: `history-${Date.now()}-${index}`,
                name: text,
                logo: null,
                type: 'history'
            }));
            return suggestions;
        }
        
        const searchLower = searchValue.toLowerCase().trim();
        
        // Filter search history based on input
        const filtered = searchHistory
            .filter(item => item.toLowerCase().includes(searchLower))
            .slice(0, 8)
            .map((text, index) => ({
                id: `history-filtered-${Date.now()}-${index}`,
                name: text,
                logo: null,
                type: 'history'
            }));
        return filtered;
    }, [searchValue, searchHistory]);
    const [showSearchFeature, setShowSearchFeature] = useState(false);
    const [searchImg, setSearchImg] = useState<ImagePicker.ImagePickerAsset | null>(null);
    const [notValid, setNotValid] = useState(false);
    const [showSwipeHint, setShowSwipeHint] = useState(true);
    const [foodDetectionResult, setFoodDetectionResult] = useState<any>(null);
    const [isScrolling,] = useState(false);
    const triggerSearchRef = useRef<(() => void) | null>(null);
    // const typingTimeoutRef = useRef<number | null>(null);
    const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const [layoutBeforeRecording, setLayoutBeforeRecording] = useState<'compact' | 'expanded' | null>(null);
    const textBeforeRecordingRef = useRef<string>('');
    
    // Voice recognition state
    const [isRecording, setIsRecording] = useState(false);
    const [voiceResults, setVoiceResults] = useState<string[]>([]);
    const [hasPermission, setHasPermission] = useState<boolean | null>(null);
    const [error, setError] = useState<string | null>(null);
    const voiceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);


    // Voice recognition setup
    useEffect(() => {
        Voice.onSpeechStart = () => {
            setIsRecording(true);
            if (__DEV__) {
                console.log('🎤 Voice recognition started');
            }
        };

        Voice.onSpeechEnd = () => {
            setIsRecording(false);
            if (__DEV__) {
                console.log('🎤 Voice recognition ended');
            }
        };

        Voice.onSpeechResults = (event) => {
            if (event.value && event.value.length > 0) {
                setVoiceResults(event.value);
                // Update text with the first (most confident) result
                const recognizedText = event.value[0];
                setSearchValue((prevText) => {
                    const baseText = textBeforeRecordingRef.current.trim();
                    // Append to existing text or replace if empty
                    if (baseText && !recognizedText.includes(baseText)) {
                        return `${baseText} ${recognizedText}`.trim();
                    }
                    return recognizedText;
                });
                if (__DEV__) {
                    console.log('🎤 Voice results:', event.value);
                }
            }
        };

        Voice.onSpeechError = (event) => {
            console.error('🎤 Voice recognition error:', event.error);
            setIsRecording(false);
            setError(event.error?.message || 'Voice recognition error');
        };

        Voice.onSpeechPartialResults = (event) => {
            if (event.value && event.value.length > 0) {
                // Update text in real-time as user speaks
                const partialText = event.value[0];
                setSearchValue((prevText) => {
                    const baseText = textBeforeRecordingRef.current.trim();
                    // Replace the last partial result with the new one
                    const cleanText = prevText.replace(/\s+\S+$/, ''); // Remove last word if it was a partial result
                    if (baseText && !partialText.includes(baseText)) {
                        return baseText.trim() ? `${baseText} ${partialText}` : partialText;
                    }
                    return cleanText.trim() ? `${cleanText} ${partialText}` : partialText;
                });
            }
        };

        return () => {
            Voice.destroy().then(Voice.removeAllListeners);
            if (voiceTimeoutRef.current) {
                clearTimeout(voiceTimeoutRef.current);
            }
        };
    }, []);

    const requestMicrophonePermission = useCallback(async (): Promise<boolean> => {
        if (Platform.OS === 'android') {
            try {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
                    {
                        title: 'Microphone Permission',
                        message: 'KudiCall needs access to your microphone for voice recognition.',
                        buttonNeutral: 'Ask Me Later',
                        buttonNegative: 'Cancel',
                        buttonPositive: 'OK',
                    }
                );
                
                if (granted === PermissionsAndroid.RESULTS.GRANTED) {
                    setHasPermission(true);
                    return true;
                } else {
                    setHasPermission(false);
                    Alert.alert(
                        'Microphone Permission Required',
                        'To use voice recognition, please enable microphone permission in app settings.',
                        [
                            { text: 'Cancel', style: 'cancel' },
                            { 
                                text: 'Open Settings', 
                                onPress: () => Linking.openSettings() 
                            }
                        ]
                    );
                    return false;
                }
            } catch (error) {
                console.error('Error requesting microphone permission:', error);
                setHasPermission(false);
                return false;
            }
        }
        // iOS permissions are requested automatically by the system
        setHasPermission(true);
        return true;
    }, []);

    const startVoiceRecognition = useCallback(async () => {
        try {
            // Stop any existing recognition
            if (isRecording) {
                await Voice.stop();
                setIsRecording(false);
                return;
            }

            // Request permissions first
            const hasPerm = await requestMicrophonePermission();
            if (!hasPerm) {
                return;
            }

            // Capture current layout state before recording starts
            const shouldUseExpandedLayout = searchValue.length > 30 || searchImg;
            setLayoutBeforeRecording(shouldUseExpandedLayout ? 'expanded' : 'compact');
            textBeforeRecordingRef.current = searchValue;

            // Start listening
            await Voice.start('en-US');
            setIsRecording(true);
            setError(null);
            
            // Auto-stop after 30 seconds if still listening
            if (voiceTimeoutRef.current) {
                clearTimeout(voiceTimeoutRef.current);
            }
            voiceTimeoutRef.current = setTimeout(async () => {
                try {
                    await Voice.stop();
                    setIsRecording(false);
                } catch (error) {
                    console.error('Error auto-stopping voice recognition:', error);
                }
            }, 30000);
        } catch (error) {
            console.error('Error starting voice recognition:', error);
            setIsRecording(false);
            setError('Failed to start voice recognition');
            Alert.alert(
                'Voice Recognition Error',
                'Failed to start voice recognition. Please check your microphone permissions and try again.',
                [{ text: 'OK' }]
            );
        }
    }, [isRecording, requestMicrophonePermission, searchValue, searchImg]);

    const stopVoiceRecognition = useCallback(async () => {
        try {
            await Voice.stop();
            setIsRecording(false);
            setLayoutBeforeRecording(null);
            if (voiceTimeoutRef.current) {
                clearTimeout(voiceTimeoutRef.current);
                voiceTimeoutRef.current = null;
            }
        } catch (error) {
            console.error('Error stopping voice recognition:', error);
        }
    }, []);

    const controlVals = useMemo(() => {
        if (isRecording && layoutBeforeRecording) {
            return layoutBeforeRecording === 'expanded';
        }
        return searchValue.length > 30 && !isRecording;
    }, [searchValue.length, isRecording, layoutBeforeRecording]);
    
    const handleStartRecording = async () => {
        await startVoiceRecognition();
    };
    
    const handleStopRecording = async () => {
        await stopVoiceRecognition();
    };
    
    const checkPermissions = async () => {
        await requestMicrophonePermission();
    };
    // NEW: Calculate dynamic heights - freeze during recording
    const outerHeight = useMemo(() => {
        if (searchImg) {
            // Expanded height to accommodate the image
            return Platform.OS === "android" ? 212 : 212;
        }
        // If recording, use the layout that was captured before recording started
        if (isRecording && layoutBeforeRecording) {
            return layoutBeforeRecording === 'expanded' 
                ? (Platform.OS === "android" ? 212 : 114)
                : (Platform.OS === "android" ? 66 : 64);
        }
        if (searchValue.length > 30) {
            // Expanded height to accommodate the image
            return Platform.OS === "android" ? 212 : 114;
        }
        // Default compact height
        return Platform.OS === "android" ? 66 : 64;
    }, [searchImg, searchValue, isRecording, layoutBeforeRecording]);

    const innerHeight = useMemo(() => {
        if (searchImg) {
            // Expanded height for the inner view
            return Platform.OS === "android" ? 204 : 209;
        }
        // If recording, use the layout that was captured before recording started
        if (isRecording && layoutBeforeRecording) {
            return layoutBeforeRecording === 'expanded'
                ? (Platform.OS === "android" ? 204 : 112)
                : 62;
        }
        if (searchValue.length > 30) {
            // Expanded height to accommodate the image
            return Platform.OS === "android" ? 204 : 112;
        }
        // Default compact height
        return 62;
    }, [searchImg, searchValue, isRecording, layoutBeforeRecording]);

    const handleCancelRecording = async () => {
        try {
            // Stop voice recognition
            await Voice.stop();
            setIsRecording(false);
            setLayoutBeforeRecording(null);
            
            // Clear timeout if exists
            if (voiceTimeoutRef.current) {
                clearTimeout(voiceTimeoutRef.current);
                voiceTimeoutRef.current = null;
            }
            
            // Restore the text that was there before recording started
            setSearchValue(textBeforeRecordingRef.current);
        } catch (error) {
            console.error('Failed to cancel recording:', error);
            // Force stop even if there's an error
            setIsRecording(false);
            setLayoutBeforeRecording(null);
            setSearchValue(textBeforeRecordingRef.current);
        }
    };

    // Check if app was reinstalled or updated, and reset hints if needed
    useEffect(() => {
        const checkAppVersion = async () => {
            try {
                const storedVersion = await AsyncStorage.getItem(APP_VERSION_KEY);

                if (storedVersion !== CURRENT_APP_VERSION) {
                    await AsyncStorage.removeItem(SEARCH_VISIT_KEY);
                    await AsyncStorage.setItem(APP_VERSION_KEY, CURRENT_APP_VERSION);
                    setShowSwipeHint(true);
                    console.log('App version changed, hints reset');
                }
            } catch (error) {
                console.error('Error checking app version:', error);
            }
        };

        checkAppVersion();
    }, []);

    // useEffect(() => {
    //     if (searchValue.trim().length > 0) {
    //         if (typingTimeoutRef.current) {
    //             clearTimeout(typingTimeoutRef.current);
    //         }
    //         typingTimeoutRef.current = setTimeout(() => {
    //             router.push({ pathname: "/(call)/SearchResult", params: { search: searchValue } })
    //             onClose?.()
    //         }, 2500);
    //     }
    //     // Cleanup timeout on unmount or when searchValue changes
    //     return () => {
    //         if (typingTimeoutRef.current) {
    //             clearTimeout(typingTimeoutRef.current);
    //         }
    //     };
    // }, [searchValue]);
    // useEffect(() => {
    //     if (searchValue.trim().length > 0) {
    //         if (typingTimeoutRef.current) {
    //             clearTimeout(typingTimeoutRef.current);
    //         }
    //         typingTimeoutRef.current = setTimeout(() => {
    //             // setDebouncedSearchValue(searchValue); // Update debounced value
    //             // Optionally navigate or handle results
    //             // router.push({ pathname: "/(call)/SearchResult", params: { search: searchValue } });
    //             // onClose?.();
    //         }, 1000);
    //     } else {
    //         setDebouncedSearchValue(''); // Clear debounced value when search is empty
    //     }
    //     return () => {
    //         if (typingTimeoutRef.current) {
    //             clearTimeout(typingTimeoutRef.current);
    //         }
    //     };
    // }, [searchValue]);

    useEffect(() => {
        const trackVisit = async () => {
            if (visible) {
                try {
                    const visitCount = await AsyncStorage.getItem(SEARCH_VISIT_KEY);
                    const currentCount = visitCount ? parseInt(visitCount, 10) : 0;
                    const newCount = currentCount + 1;

                    if (newCount > MAX_VISITS_TO_SHOW_HINT) {
                        setShowSwipeHint(false);
                    } else {
                        setShowSwipeHint(true);
                    }

                    await AsyncStorage.setItem(SEARCH_VISIT_KEY, newCount.toString());
                } catch (error) {
                    console.error('Error tracking search modal visits:', error);
                    setShowSwipeHint(true);
                }
            }
        };

        trackVisit();
    }, [visible]);

    // Initialize hint visibility on component mount
    useEffect(() => {
        const checkShouldShowHint = async () => {
            try {
                const visitCount = await AsyncStorage.getItem(SEARCH_VISIT_KEY);
                const currentCount = visitCount ? parseInt(visitCount, 10) : 0;
                setShowSwipeHint(currentCount < MAX_VISITS_TO_SHOW_HINT);
            } catch (error) {
                console.error('Error checking visit count:', error);
                setShowSwipeHint(true);
            }
        };

        checkShouldShowHint();
    }, []);

    useEffect(() => {
        if (!visible) {
            setSearchValue('');
            setSearchImg(null);
            setFoodDetectionResult(null);
        }
    }, [visible]);


    const handleSearch = (text: string) => {
        console.log('🔍 handleSearch called with:', text);
        setSearchValue(text);
        console.log('🔍 searchValue set to:', text);
    };

    // Log when searchValue changes
    useEffect(() => {
        console.log('📊 searchValue changed to:', searchValue);
        console.log('📊 searchValue length:', searchValue?.length);
        console.log('📊 searchValue type:', typeof searchValue);
    }, [searchValue]);

    const selectBannerImage = async () => {
        const result = await bannerImage();
        if (result && !result.canceled && result.assets && result.assets.length > 0) {
            setSearchImg(result.assets[0]);
        }
    };

    const selectCameraImage = async () => {
        const result = await pickImage({
            mode: 'camera',
            aspect: [16, 9],
            quality: 0.7,
            allowsEditing: true,
            mediaTypes: ["images"],
            cameraType: ImagePicker.CameraType.back
        })
        if (result && !result.canceled && result.assets && result.assets.length > 0) {
            setSearchImg(result.assets[0]);
        }
    };

    const handleFoodDetected = (result: any) => {
        setFoodDetectionResult(result);
        console.log('Food detected:', result);
    };

    const handleRemoveImage = () => {
        setSearchImg(null);
        setFoodDetectionResult(null);
    };


    const handleNavigation = async () => {
        if (searchValue === '' && !foodDetectionResult) {
            setNotValid(true);
        } else {
            console.log("Searching")
            if (searchValue.trim() || foodDetectionResult) {
                try {
                    // Save search to history before navigating
                    if (searchValue.trim()) {
                        await saveSearchToHistory(searchValue.trim());
                    }
                    
                    if (triggerSearchRef.current) {
                        triggerSearchRef.current();
                        onClose?.();
                        router.push("/(buy)/BeforeYouCall");
                    }
                } catch (error) {
                    console.error('Error triggering search:', error);
                }
            }
        }
    };

    // Memoize the border radius calculation
    // const containerBorderRadius = useMemo(() => {
    //     return searchValue.length > 35 || searchImg ? 'rounded-[45px]' : 'rounded-full';
    // }, [searchValue.length, searchImg]);
    // const innerContainerBorderRadius = useMemo(() => {
    //     return searchValue.length > 35 || searchImg ? 'rounded-[45px]' : 'rounded-full';
    // }, [searchValue.length, searchImg]);
    // const handleMicrophonePress = async () => {
    //       try {
    //         if (!checkPermissions || !startRecording || !stopRecording) {
    //           console.error('Voice recording functions not available');
    //           return;
    //         }

    //         await checkPermissions();
    //         if (isRecording) {
    //           await stopRecording();
    //           setCurrentVolume(0);
    //         } else {
    //           setCurrentVolume(0);
    //           textBeforeRecordingRef.current = value;
    //           lastTranscribedTextRef.current = '';

    //           const success = await startRecording();
    //           if (!success) {
    //             console.log('Failed to start recording');
    //             setLayoutBeforeRecording(null);
    //             setCurrentVolume(0);
    //             textBeforeRecordingRef.current = '';
    //             lastTranscribedTextRef.current = '';
    //           }
    //         }
    //       } catch (error) {
    //         console.error('Error in handleMicrophonePress:', error);
    //         setLayoutBeforeRecording(null);
    //         setCurrentVolume(0);
    //         textBeforeRecordingRef.current = '';
    //         lastTranscribedTextRef.current = '';
    //       }
    //     };
    // const outerBorderRadius = useMemo(() => {
    //   return searchImg ? 16 : 999; // Use a high number for full rounded effect
    // }, [searchImg]);

    // const innerBorderRadius = useMemo(() => {
    //   return searchImg ? 16 : 999;
    // }, [searchImg]);
    const outerBorderRadius = useMemo(() => {
        if (searchImg) {
            return 16;
        }
        // If recording, use the layout that was captured before recording started
        if (isRecording && layoutBeforeRecording) {
            return layoutBeforeRecording === 'expanded' ? 16 : 999;
        }
        if (searchValue.length > 30) {
            return 16; // Reduced radius for a less-rounded effect
        }
        return 999; // Full rounded effect
    }, [searchImg, searchValue, isRecording, layoutBeforeRecording]);

    const innerBorderRadius = useMemo(() => {
        if (searchImg) {
            return 14;
        }
        // If recording, use the layout that was captured before recording started
        if (isRecording && layoutBeforeRecording) {
            return layoutBeforeRecording === 'expanded' ? 14 : 999;
        }
        if (searchValue.length > 30) {
            return 14; // Reduced radius to match the outer radius
        }
        return 999;
    }, [searchImg, searchValue, isRecording, layoutBeforeRecording]);
    const renderTabSkeletonLoader = () => (
        <View style={{ flexDirection: 'row', paddingHorizontal: 8 }}>
            {[...Array(4)].map((_, index) => (
                <View
                    key={index}
                    style={{

                    }}
                >
                    <TabSkeletonLoader

                    />
                </View>
            ))}
        </View>
    );
    return (
        <Modal
            isVisible={visible}
            onBackdropPress={onClose}
            onSwipeComplete={onClose}
            swipeDirection={isScrolling ? [] : ["down"]}
            style={[styles.modal, { paddingHorizontal: 0 }]}
            backdropOpacity={0.7}
            useNativeDriver
        >
            <Pressable 
                style={{ flex: 1 }} 
                onPress={() => {
                    Keyboard.dismiss();
                    if (isImageDropdownOpen) {
                        setIsImageDropdownOpen(false);
                    }
                }}
            >
                {Platform.OS === 'ios' ? (
                    <BlurView intensity={70} tint="dark" style={[styles.blurContainer, { flex: 1 }]}>
                        <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }} >
                            <SafeAreaView style={styles.fullContainer}>
                            {showSwipeHint ? (
                                <View className='flex-col items-center mt-5'>
                                    <Typography size={16} weight="400" color={Colors.white.dark}>
                                        Swipe to browse through the app!
                                    </Typography>
                                    <Image source={Icons.swipUp} className='w-[30px] h-[30px] mt-3' />
                                </View>) : <View />
                            }

                            <View className='w-full' >
                                <View style={{ paddingHorizontal: 8 }}>

                                    <Pressable className="flex-row px-1.5 w-full justify-between items-center mb-3" >
                                        <Typography size={22} weight="800" color={Colors.white.mediumLight} style={{ fontFamily: 'Nunito' }}>What do you want today?</Typography>
                                        {/* <LocationBtn onClose={onClose} /> */}
                                    </Pressable>
                                </View>
                                <View style={{ paddingHorizontal: 8, position: "relative", }}>
                                    {/* <View className={`p-1 border ${containerBorderRadius} border-[#292929] mb-3`} >
                                        <UniversalSearchFeature
                                            onRemoveImage={handleRemoveImage}
                                            pic={searchImg}
                                            onPickImage={selectBannerImage}
                                            onSearch={handleSearch}
                                            value={searchValue}
                                            ref={inputRef}
                                            previewImage={() => { onClose?.(); router.push("/(buy)/AudioImagePreview") }}
                                            onItemDetected={handleFoodDetected}
                                            onSearchTrigger={(triggerFn: () => void) => {
                                                triggerSearchRef.current = triggerFn;
                                            }}
                                        />
                                    </View> */}
                                    <LinearGradient

                                        colors={['rgba(41, 41, 41, 0.7)', '#292929', '#8F8F8F']} // Start with transparent, then fade to the desired colors
                                        locations={[0, 0.5, 1]} // Explicitly set the color stops: 0% (start), 50% (middle), 100% (end)
                                        start={{ x: 0, y: 0.5 }}
                                        end={{ x: 1, y: 0.5 }}
                                        style={[styles.gradientBorderOuter, { height: outerHeight, borderRadius: outerBorderRadius }]}
                                    >
                                        {/* This inner View provides the solid background */}
                                        <View style={[styles.gradientBorderInner, { height: innerHeight, borderRadius: innerBorderRadius }]} className={`rounded-full ${searchImg || searchValue.length > 30 ? "py-1.5" : ""} h-full`}>

                                            <UniversalSearchFeature
                                            onClose={onClose}
                                                onRemoveImage={handleRemoveImage}
                                                pic={searchImg}
                                                hasPermission={hasPermission}
                                                error={error}
                                                layoutBeforeRecording={layoutBeforeRecording}
                                                setLayoutBeforeRecording={setLayoutBeforeRecording}
                                                stopRecording={stopVoiceRecognition}
                                                onPickImage={selectBannerImage}
                                                startRecording={startVoiceRecognition}
                                                checkPermissions={checkPermissions}
                                                isRecording={isRecording}
                                                onStartRecording={handleStartRecording}
                                                onStopRecording={handleStopRecording}
                                                onCancelRecording={handleCancelRecording}
                                                handleMicrophonePress={startVoiceRecognition}
                                                onSearch={handleSearch}
                                                value={searchValue}
                                                ref={inputRef}
                                                previewImage={() => { onClose?.(); router.push("/(buy)/AudioImagePreview") }}
                                                onItemDetected={handleFoodDetected}
                                                onSearchTrigger={(triggerFn: () => void) => {
                                                    triggerSearchRef.current = triggerFn;
                                                }}
                                            />
                                        </View>

                                    </LinearGradient>


                                    {!controlVals && <View className={` absolute  z-30 left-12 top-6 ${searchValue.length > 35 || searchImg && "top-[160px]"}`}>
                                        {isRecording ? (
                                            <TouchableOpacity onPress={handleCancelRecording}>
                                                <EvilIcons name="close" size={28} color={Colors.white.light} style={{ marginRight: 10 }} />
                                            </TouchableOpacity>
                                        ) : (
                                            <ImageDropdownOption
                                                onPhotoSelect={selectBannerImage ?? (() => { })}
                                                onCameraSelect={selectCameraImage}
                                                onDropdownChange={setIsImageDropdownOpen}
                                                isOpen={isImageDropdownOpen}
                                            // disabled={foodDetectionLoading || searchLoading}
                                            />
                                        )}

                                    </View>
                                    }

                                    <View>
                                        {controlVals && !isRecording && <View className={`absolute ${searchImg ? "bottom-12 left-8" : "bottom-7 left-7"}`}>
                                            <ImageDropdownOption
                                                onPhotoSelect={selectBannerImage ?? (() => { })}
                                                onCameraSelect={selectCameraImage}
                                                onDropdownChange={setIsImageDropdownOpen}
                                                isOpen={isImageDropdownOpen}
                                            // disabled={foodDetectionLoading || searchLoading}
                                            />
                                        </View>}
                                    </View>
                                </View>
                                <FlatList
                                    data={keywords}
                                    horizontal={true}
                                    showsHorizontalScrollIndicator={false}
                                    keyExtractor={(item, index) => item?.id?.toString() || `keyword-${index}`}
                                    renderItem={({ item }) => (
                                        <TouchableOpacity activeOpacity={0.6} key={item.id} onPress={() => {
                                            if ((searchValue.trim() || searchImg) && searchValue.trim() !== item.name) {
                                                setPendingSelection({ name: item.name });
                                                setShowReplaceModal(true);
                                            } else {
                                                setSearchValue(item.name);
                                            }
                                        }} className="flex-row p-2 justify-center items-center bg-[#292929] gap-2.5 rounded-xl mr-3">
                                            <Typography style={{ color: '#8F8F8F',textTransform:"capitalize" }} size={14} weight="500">
                                                {item.name} ({item.total_stores || 0})
                                            </Typography>
                                        </TouchableOpacity>
                                    )}
                                    contentContainerStyle={{ paddingBottom: 8, paddingHorizontal: 8 }}
                                    scrollEventThrottle={16}
                                    decelerationRate="fast"
                                    removeClippedSubviews={true}
                                    initialNumToRender={4}
                                    maxToRenderPerBatch={2}
                                    windowSize={5}
                                    ListEmptyComponent={isPending ? renderTabSkeletonLoader() : null}
                                    ListHeaderComponent={() => (<View style={{ width: 4 }} />)}
                                    ListFooterComponent={() => (<View style={{ width: 4 }} />)}
                                />
                                {showSearchFeature && <Typography style={{ textAlign: 'left', width: '100%', paddingHorizontal: 8 }}>Try searching</Typography>}

                                <ScrollView 
                                    horizontal={true} 
                                    nestedScrollEnabled={true} 
                                    showsHorizontalScrollIndicator={false} 
                                    contentContainerStyle={{ paddingHorizontal: 16, marginTop: 7, paddingBottom: 8 }}
                                >
                                    {/* Show search history suggestions, fallback to textData if no history */}
                                    {(filteredSuggestions.length > 0 ? filteredSuggestions : textData)?.map((val: any) => (
                                        <OptionsCard 
                                            key={val.id} 
                                            val={val}
                                            onPress={() => {
                                                if ((searchValue.trim() || searchImg) && searchValue.trim() !== val.name) {
                                                    setPendingSelection({ name: val.name, logo: val.logo });
                                                    setShowReplaceModal(true);
                                                } else {
                                                    setSearchValue(val.name);
                                                    if (val.logo) {
                                                        const asset = Image.resolveAssetSource(val.logo);
                                                        setSearchImg({
                                                            uri: asset.uri,
                                                            width: asset.width,
                                                            height: asset.height,
                                                            type: "image",
                                                            fileName: "search-image.jpg",
                                                        });
                                                    } else {
                                                        setSearchImg(null);
                                                    }
                                                }
                                            }}
                                        />
                                    ))}
                                </ScrollView>
                            </View>


                            <View className='flex-col items-center mb-4'>
                                <TouchableOpacity onPress={handleNavigation}>
                                    <LinearGradient style={[styles.iconContainer]} colors={["#1288FC", "#0B5297"]} start={{ x: 0.5, y: 0 }} end={{ x: 0, y: 0.5 }}>
                                        <CallIcon fillColor={Colors.white.mediumLight} />
                                    </LinearGradient>
                                </TouchableOpacity>
                            </View>

                            <CustomToast visible={notValid} title="Request can't be empty" img={Icons.warning} onClose={() => setNotValid(false)} desc="You need to enter a request to proceed with your call." />
                            
                            <Modal 
                                useNativeDriver 
                                isVisible={showReplaceModal} 
                                onBackdropPress={() => {
                                    setShowReplaceModal(false);
                                    setPendingSelection(null);
                                }} 
                                onBackButtonPress={() => {
                                    setShowReplaceModal(false);
                                    setPendingSelection(null);
                                }} 
                                animationIn={'slideInUp'} 
                                animationOut={'slideOutDown'} 
                                backdropOpacity={0.6} 
                                animationOutTiming={800}
                            >
                                <View className="flex-1 justify-center items-center">
                                    <View style={{ backgroundColor: '#141414', width: '90%', padding: 24, borderRadius: 20 }}>
                                        <Typography size={20} weight='600' style={{ color: Colors.white.light, marginBottom: 16 }}>
                                            Replace current search?
                                        </Typography>
                                        <Typography size={16} weight='400' style={{ color: Colors.white.dark, marginBottom: 24 }}>
                                            You have a current search. Do you want to replace it with this {pendingSelection?.logo ? 'suggestion' : 'keyword'}?
                                        </Typography>
                                        <View className='flex-row justify-between items-center' style={{ gap: 12 }}>
                                            <AppButton 
                                                variant='secondary' 
                                                title="Cancel" 
                                                height={48} 
                                                style={{ flex: 1 }} 
                                                handlePress={() => {
                                                    setShowReplaceModal(false);
                                                    setPendingSelection(null);
                                                }} 
                                            />
                                            <AppButton 
                                                title="Replace" 
                                                height={48} 
                                                style={{ flex: 1 }} 
                                                handlePress={() => {
                                                    if (pendingSelection) {
                                                        setSearchValue(pendingSelection.name);
                                                        if (pendingSelection.logo) {
                                                            const asset = Image.resolveAssetSource(pendingSelection.logo);
                                                            setSearchImg({
                                                                uri: asset.uri,
                                                                width: asset.width,
                                                                height: asset.height,
                                                                type: "image",
                                                                fileName: "search-image.jpg",
                                                            });
                                                        } else {
                                                            setSearchImg(null);
                                                        }
                                                        setFoodDetectionResult(null);
                                                    }
                                                    setShowReplaceModal(false);
                                                    setPendingSelection(null);
                                                }} 
                                            />
                                        </View>
                                    </View>
                                </View>
                            </Modal>
                            </SafeAreaView>
                        </KeyboardAvoidingView>
                    </BlurView>
                ) : (
                    <View style={[styles.blurContainer, { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.7)' }]}>
                        <KeyboardAvoidingView behavior={undefined} style={{ flex: 1 }} >
                            <SafeAreaView style={styles.fullContainer}>
                            {showSwipeHint ? (
                                <View className='flex-col items-center mt-5'>
                                    <Typography size={16} weight="400" color={Colors.white.dark}>
                                        Swipe to browse through the app!
                                    </Typography>
                                    <Image source={Icons.swipUp} className='w-[30px] h-[30px] mt-3' />
                                </View>) : <View />
                            }

                            <View className='w-full' >
                                <View style={{ paddingHorizontal: 8 }}>

                                    <Pressable className="flex-row px-1.5 w-full justify-between items-center mb-3" >
                                        <Typography size={22} weight="800" color={Colors.white.mediumLight} style={{ fontFamily: 'Nunito' }}>What do you want today?</Typography>
                                        {/* <LocationBtn onClose={onClose} /> */}
                                    </Pressable>
                                </View>
                                <View style={{ paddingHorizontal: 8, position: "relative", }}>
                                    {/* <View className={`p-1 border ${containerBorderRadius} border-[#292929] mb-3`} >
                                        <UniversalSearchFeature
                                            onRemoveImage={handleRemoveImage}
                                            pic={searchImg}
                                            onPickImage={selectBannerImage}
                                            onSearch={handleSearch}
                                            value={searchValue}
                                            ref={inputRef}
                                            previewImage={() => { onClose?.(); router.push("/(buy)/AudioImagePreview") }}
                                            onItemDetected={handleFoodDetected}
                                            onSearchTrigger={(triggerFn: () => void) => {
                                                triggerSearchRef.current = triggerFn;
                                            }}
                                        />
                                    </View> */}
                                    <LinearGradient

                                        colors={['rgba(41, 41, 41, 0.7)', '#292929', '#8F8F8F']} // Start with transparent, then fade to the desired colors
                                        locations={[0, 0.5, 1]} // Explicitly set the color stops: 0% (start), 50% (middle), 100% (end)
                                        start={{ x: 0, y: 0.5 }}
                                        end={{ x: 1, y: 0.5 }}
                                        style={[styles.gradientBorderOuter, { height: outerHeight, borderRadius: outerBorderRadius }]}
                                    >
                                        {/* This inner View provides the solid background */}
                                        <View style={[styles.gradientBorderInner, { height: innerHeight, borderRadius: innerBorderRadius }]} className={`rounded-full ${searchImg || searchValue.length > 30 ? "py-1.5" : ""} h-full`}>

                                            <UniversalSearchFeature
                                            onClose={onClose}
                                                onRemoveImage={handleRemoveImage}
                                                pic={searchImg}
                                                hasPermission={hasPermission}
                                                error={error}
                                                layoutBeforeRecording={layoutBeforeRecording}
                                                setLayoutBeforeRecording={setLayoutBeforeRecording}
                                                stopRecording={stopVoiceRecognition}
                                                onPickImage={selectBannerImage}
                                                startRecording={startVoiceRecognition}
                                                checkPermissions={checkPermissions}
                                                isRecording={isRecording}
                                                onStartRecording={handleStartRecording}
                                                onStopRecording={handleStopRecording}
                                                onCancelRecording={handleCancelRecording}
                                                handleMicrophonePress={startVoiceRecognition}
                                                onSearch={handleSearch}
                                                value={searchValue}
                                                ref={inputRef}
                                                previewImage={() => { onClose?.(); router.push("/(buy)/AudioImagePreview") }}
                                                onItemDetected={handleFoodDetected}
                                                onSearchTrigger={(triggerFn: () => void) => {
                                                    triggerSearchRef.current = triggerFn;
                                                }}
                                            />
                                        </View>

                                    </LinearGradient>


                                    {!controlVals && <View className={` absolute  z-30 left-12 top-6 ${searchValue.length > 35 || searchImg && "top-[160px]"}`}>
                                        {isRecording ? (
                                            <TouchableOpacity onPress={handleCancelRecording}>
                                                <EvilIcons name="close" size={28} color={Colors.white.light} style={{ marginRight: 10 }} />
                                            </TouchableOpacity>
                                        ) : (
                                            <ImageDropdownOption
                                                onPhotoSelect={selectBannerImage ?? (() => { })}
                                                onCameraSelect={selectCameraImage}
                                                onDropdownChange={setIsImageDropdownOpen}
                                                isOpen={isImageDropdownOpen}
                                            // disabled={foodDetectionLoading || searchLoading}
                                            />
                                        )}

                                    </View>
                                    }

                                    <View>
                                        {controlVals && !isRecording && <View className={`absolute ${searchImg ? "bottom-12 left-8" : "bottom-7 left-7"}`}>
                                            <ImageDropdownOption
                                                onPhotoSelect={selectBannerImage ?? (() => { })}
                                                onCameraSelect={selectCameraImage}
                                                onDropdownChange={setIsImageDropdownOpen}
                                                isOpen={isImageDropdownOpen}
                                            // disabled={foodDetectionLoading || searchLoading}
                                            />
                                        </View>}
                                    </View>
                                </View>
                                <FlatList
                                    data={keywords}
                                    horizontal={true}
                                    showsHorizontalScrollIndicator={false}
                                    keyExtractor={(item, index) => item?.id?.toString() || `keyword-${index}`}
                                    renderItem={({ item }) => (
                                        <TouchableOpacity activeOpacity={0.6} key={item.id} onPress={() => {
                                            if ((searchValue.trim() || searchImg) && searchValue.trim() !== item.name) {
                                                setPendingSelection({ name: item.name });
                                                setShowReplaceModal(true);
                                            } else {
                                                setSearchValue(item.name);
                                            }
                                        }} className="flex-row p-2 justify-center items-center bg-[#292929] gap-2.5 rounded-xl mr-3">
                                            <Typography style={{ color: '#8F8F8F' }} size={14} weight="500">
                                                {item.name} ({item.total_stores || 0})
                                            </Typography>
                                        </TouchableOpacity>
                                    )}
                                    contentContainerStyle={{ paddingBottom: 8, paddingHorizontal: 8 }}
                                    scrollEventThrottle={16}
                                    decelerationRate="fast"
                                    removeClippedSubviews={true}
                                    initialNumToRender={4}
                                    maxToRenderPerBatch={2}
                                    windowSize={5}
                                    ListEmptyComponent={isPending ? renderTabSkeletonLoader() : null}
                                    ListHeaderComponent={() => (<View style={{ width: 4 }} />)}
                                    ListFooterComponent={() => (<View style={{ width: 4 }} />)}
                                />
                                {showSearchFeature && <Typography style={{ textAlign: 'left', width: '100%', paddingHorizontal: 8 }}>Try searching</Typography>}

                                <ScrollView 
                                    horizontal={true} 
                                    nestedScrollEnabled={true} 
                                    showsHorizontalScrollIndicator={false} 
                                    contentContainerStyle={{ paddingHorizontal: 16, marginTop: 7, paddingBottom: 8 }}
                                >
                                    {/* Show search history suggestions, fallback to textData if no history */}
                                    {(filteredSuggestions.length > 0 ? filteredSuggestions : textData)?.map((val: any) => (
                                        <OptionsCard 
                                            key={val.id} 
                                            val={val}
                                            onPress={() => {
                                                if ((searchValue.trim() || searchImg) && searchValue.trim() !== val.name) {
                                                    setPendingSelection({ name: val.name, logo: val.logo });
                                                    setShowReplaceModal(true);
                                                } else {
                                                    setSearchValue(val.name);
                                                    if (val.logo) {
                                                        const asset = Image.resolveAssetSource(val.logo);
                                                        setSearchImg({
                                                            uri: asset.uri,
                                                            width: asset.width,
                                                            height: asset.height,
                                                            type: "image",
                                                            fileName: "search-image.jpg",
                                                        });
                                                    } else {
                                                        setSearchImg(null);
                                                    }
                                                }
                                            }}
                                        />
                                    ))}
                                </ScrollView>
                            </View>


                            <View className='flex-col items-center mb-4'>
                                <TouchableOpacity onPress={handleNavigation}>
                                    <LinearGradient style={[styles.iconContainer]} colors={["#1288FC", "#0B5297"]} start={{ x: 0.5, y: 0 }} end={{ x: 0, y: 0.5 }}>
                                        <CallIcon fillColor={Colors.white.mediumLight} />
                                    </LinearGradient>
                                </TouchableOpacity>
                            </View>

                            <CustomToast visible={notValid} title="Request can't be empty" img={Icons.warning} onClose={() => setNotValid(false)} desc="You need to enter a request to proceed with your call." />
                            
                            <Modal 
                                useNativeDriver 
                                isVisible={showReplaceModal} 
                                onBackdropPress={() => {
                                    setShowReplaceModal(false);
                                    setPendingSelection(null);
                                }} 
                                onBackButtonPress={() => {
                                    setShowReplaceModal(false);
                                    setPendingSelection(null);
                                }} 
                                animationIn={'slideInUp'} 
                                animationOut={'slideOutDown'} 
                                backdropOpacity={0.6} 
                                animationOutTiming={800}
                            >
                                <View className="flex-1 justify-center items-center">
                                    <View style={{ backgroundColor: '#141414', width: '90%', padding: 24, borderRadius: 20 }}>
                                        <Typography size={20} weight='600' style={{ color: Colors.white.light, marginBottom: 16 }}>
                                            Replace current search?
                                        </Typography>
                                        <Typography size={16} weight='400' style={{ color: Colors.white.dark, marginBottom: 24 }}>
                                            You have a current search. Do you want to replace it with this {pendingSelection?.logo ? 'suggestion' : 'keyword'}?
                                        </Typography>
                                        <View className='flex-row justify-between items-center' style={{ gap: 12 }}>
                                            <AppButton 
                                                variant='secondary' 
                                                title="Cancel" 
                                                height={48} 
                                                style={{ flex: 1 }} 
                                                handlePress={() => {
                                                    setShowReplaceModal(false);
                                                    setPendingSelection(null);
                                                }} 
                                            />
                                            <AppButton 
                                                title="Replace" 
                                                height={48} 
                                                style={{ flex: 1 }} 
                                                handlePress={() => {
                                                    if (pendingSelection) {
                                                        setSearchValue(pendingSelection.name);
                                                        if (pendingSelection.logo) {
                                                            const asset = Image.resolveAssetSource(pendingSelection.logo);
                                                            setSearchImg({
                                                                uri: asset.uri,
                                                                width: asset.width,
                                                                height: asset.height,
                                                                type: "image",
                                                                fileName: "search-image.jpg",
                                                            });
                                                        } else {
                                                            setSearchImg(null);
                                                        }
                                                        setFoodDetectionResult(null);
                                                    }
                                                    setShowReplaceModal(false);
                                                    setPendingSelection(null);
                                                }} 
                                            />
                                        </View>
                                    </View>
                                </View>
                            </Modal>
                            </SafeAreaView>
                        </KeyboardAvoidingView>
                    </View>
                )}
            </Pressable>
        </Modal>

    );
};

export default DefaultSearch;

const styles = StyleSheet.create({
    modal: {
        margin: 0,
        justifyContent: 'flex-end',
    },
    blurContainer: {
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        // paddingHorizontal: 8,
    },
    fullContainer: {
        flex: 1,
        width: '100%',
        justifyContent: 'space-between',
        paddingVertical: 20,
    },
    text: {
        fontSize: 24,
        fontWeight: '600',
        color: '#fff',
    },
    iconContainer: {
        width: 64,
        height: 64,
        borderRadius: 100,
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 1
    },
    gradientBorderOuter: {
        width: OUTER_WIDTH,
        height: Platform.OS === "android" ? 66 : 64,
        overflow: "hidden",
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 14,
        margin: "auto",
        zIndex: 0
    },
    gradientBorderInner: {
        width: INNER_WIDTH,
        height: 62,
        paddingHorizontal: 5,
        overflow: "hidden",
        // The key change: set a solid background color to create the 'hole'
        backgroundColor: '#141414',
        justifyContent: 'center',
        alignItems: 'center',
    },
});
