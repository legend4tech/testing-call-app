

import AppButton from '@/components/buttons/AppButton';
import BackButton from '@/components/buttons/BackButton';
import RadioBtn from '@/components/buttons/RadioBtn';
import Typography from '@/components/formatting/Typography';
import { ExternalLink } from '@/components/shared/ExternalLink';
import { BottomSheetModal } from '@/components/ui/CustomBottomSheet';
import Wrapper from '@/components/ui/Wrapper';
import { Colors } from '@/constants/Colors';
import { nigerianLanguages } from '@/data/dummyData';
import { Option } from '@/helpers/types/types';
import { setState } from '@/redux/reducers/userSlice';
// import FastImage from '@d11/react-native-fast-image';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Image, Keyboard, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';

const langs = [
    { label: "English", value: "English", image: "https://res.cloudinary.com/dlmrfu7uw/image/upload/f_auto,q_auto/v1757488472/english_mvlp6y.png", },
    { label: "Hausa", value: "Hausa", image: "https://res.cloudinary.com/dlmrfu7uw/image/upload/f_auto,q_auto/v1757488635/hausa_gk092q.png" },
    { label: "Igbo", value: "Igbo", image: "https://res.cloudinary.com/dlmrfu7uw/image/upload/f_auto,q_auto/v1757488915/ibo_vhi0zz.png" },
    { label: "Pidgin", value: "Pidgin", image: "https://res.cloudinary.com/dlmrfu7uw/image/upload/f_auto,q_auto,w_auto,dpr_auto/v1757489600/yoruba_vvuoiz.png" },
    { label: "Yoruba", value: "Yoruba", image: "https://res.cloudinary.com/dlmrfu7uw/image/upload/f_auto,q_auto,w_auto,dpr_auto/v1757489600/yoruba_vvuoiz.png" },
];

const Language = () => {
    const [allLanguages, setAllLanguages] = useState<Option[]>([]);
    const [selectedLanguage, setSelectedLanguage] = useState<Option | null>({ value: "English", label: "English" });
    const router = useRouter();
    const dispatch = useDispatch();
                const insets = useSafeAreaInsets();
    
    

    useEffect(() => {
        const lang = nigerianLanguages.map((language) => ({
            value: language.value,
            label: language.label,
        }));
        setAllLanguages(lang);
    }, []);

    const handleSelect = (value: string) => {
        const selected = langs.find(lang => lang.value === value) || null;
        setSelectedLanguage(selected);
        // Dispatching the action with the correct selected language object
        dispatch(setState({ key: "userLang", value: selected }));
        setIsDropdownOpen(false); // Close the dropdown after selection
    };

    const handleContinue = () => {
        if (!selectedLanguage) return;
        router.push("/phoneNumber/phone")
    };

    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const closeDropdown = () => {
        if (isDropdownOpen) setIsDropdownOpen(false);
    };

    return (
        <Wrapper>
            <View className="flex-1 bg-primary py-2.5">
                <BackButton handlePress={() => router.replace({ pathname: "/Onboarding", params: { comingFrom: 'lang' } })} />
                <TouchableWithoutFeedback onPress={() => { Keyboard.dismiss(); closeDropdown(); }}>
                    <View className="w-full flex-1 h-full px-3 py-10">
                        <Typography align="center" weight="800" size={24} color="#b5b5b5">Select your preferred language</Typography>
                        <View className="flex-1 mt-16" style={{ paddingHorizontal: 22 }}>
                            <TouchableOpacity onPress={() => setIsDropdownOpen(true)} className='flex-row justify-between bg-[#141414] h-[56px] w-[322px] items-center py-[16px] px-[20px] rounded-[200px]  '>
                                <Typography size={16} weight='500'>{selectedLanguage?.value}</Typography>
                                <Ionicons name='chevron-down' size={20}  color={Colors.white.dark} />
                            </TouchableOpacity>
                            <Typography size={16} weight='400' color={Colors.gray.medium} style={{ marginTop: 43 }}>
                                By continuing, you are agreeing to our {""}
                                <ExternalLink href="https://betacrypto.com/terms-of-service">
                                    <Typography weight="600" size={16} color='#0B5297'>Terms of service {""}</Typography>{" "}
                                </ExternalLink>
                                and <ExternalLink href="https://betacrypto.com/privacyPolicy">
                                    <Typography weight="600" size={16} color='#0B5297'>Privacy Policy {""}</Typography>{" "}
                                </ExternalLink>
                            </Typography>
                        </View>

                        
                    </View>
                </TouchableWithoutFeedback>
                <BottomSheetModal backdropOpacity={0.5} visible={isDropdownOpen} onClose={() => setIsDropdownOpen(false)} snapPoints={["47%"]}>
                    <View >
                        <Typography size={20} style={{ marginBottom: 15 }} weight='500'>Select language</Typography>
                        {langs.map((item) => (
                            <TouchableOpacity
                                key={item.value}
                                onPress={() => handleSelect(item.value)}
                                className='flex-row justify-between items-center mb-5'
                            >
                                <View className='flex-row gap-2 items-center'>
                                    <Image source={{ uri: item.image }} style={{ width: 25.44, height: 47 }} />
                                    <Typography size={18} weight='600'>{item.label}</Typography>
                                </View>
                                <RadioBtn
                                    handlePress={() => handleSelect(item.value)}
                                    active={selectedLanguage?.value === item.value}
                                />
                            </TouchableOpacity>
                        ))}
                    </View>
                </BottomSheetModal>
            </View>
            <View style={{ width: '100%', paddingHorizontal: 20 }}>
                            <AppButton disabled={!selectedLanguage} handlePress={handleContinue} title="I accept" />
                        </View>
        </Wrapper>
    );
};

export default Language;