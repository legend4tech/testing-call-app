import SreenSucess from '@/components/screen-components/SreenSucess';
import { useRouter } from 'expo-router';
import React from 'react';

const PinSetSuccusfull = () => {
 	const router = useRouter();

	return <SreenSucess btnText='Back to secutity' message="Your pin was changed successfully" onPress={()=>router.replace("/Security")}/>;
}

export default PinSetSuccusfull
