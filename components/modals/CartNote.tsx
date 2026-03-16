import { Colors } from '@/constants/Colors';
import { AntDesign } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import Modal from 'react-native-modal';
import GradientBtn from '../buttons/GradientBtn';
import Typography from '@/components/formatting/Typography';

interface CartNoteProps{
    visible: boolean;
    onClose?: () => void;
    onAddToCart?: (note: string) => void;
    isLoading?:boolean;
    initialNote?: string; // Existing note to edit
    title?: string; // Custom title for the modal
}

const CartNote:React.FC<CartNoteProps> = ({visible, isLoading, onClose, onAddToCart, initialNote = '', title = 'Add to cart'}) => {
    const [prompt, setPrompt] = useState(initialNote);
    const MAX_CHAR_LIMIT = 250;

    // Update prompt when initialNote changes (for editing existing notes)
    React.useEffect(() => {
        setPrompt(initialNote);
    }, [initialNote, visible]);

    // const handleAddToCart = () => {
    //     onClose?.();
    //     setTimeout(() => {
    //         router.push('/(call)/Cart');
    //     }, 150);
    // };
// const prevLoadingRef = React.useRef(isLoading);
    
//         React.useEffect(() => {
     
      
//       if (prevLoadingRef.current === true && isLoading === false) {
     
//         onClose?.();
//       }
//       prevLoadingRef.current = isLoading;
//     }, [isLoading, onClose]);
  return (
   <Modal useNativeDriver isVisible={visible} onBackdropPress={onClose} onBackButtonPress={onClose} animationIn={'slideInUp'} animationOut={'slideOutDown'} backdropOpacity={0.6} animationOutTiming={800}>
        <View className="flex-1 justify-center items-center">
            {/* <View style={StyleSheet.absoluteFill} className="bg-black/40" /> */}
            <View className="bg-[#1C1C1C] w-[97%] px-5 py-6 rounded-[40px] shadow-2xl">
                <View className='flex-row justify-between items-center'>
                    <View className='flex-row items-center'>
                        <Typography size={20} weight='500' style={{color:Colors.white.light, marginLeft: 2}}>{title}</Typography>
                    </View>
                    <Pressable onPress={onClose}>
                        <AntDesign name="close-circle" size={32} color={Colors.gray.medium} />
                    </Pressable>
                </View>
                <Typography size={16} weight='400' style={{color: Colors.white.light, marginVertical: 24}}>Would you like to attach a note for this vendor to specify how you want your package?</Typography>

                <Typography size={16} weight='500' style={{color: Colors.gray.medium}}>Additional note (optional)</Typography>
                <View className='h-[125px] rounded-[20px] px-5 py-2.5 my-2' style={{ backgroundColor: '#141414' }}>
                    <TextInput
                    className="text-white h-full w-full bg-transparent text-base"
                    placeholder="Enter text here"
                    placeholderTextColor="#999999" 
                    selectionColor="#ffffff"  
                    value={prompt}
                    onChangeText={setPrompt}
                    multiline
                    numberOfLines={4}
                    maxLength={MAX_CHAR_LIMIT}
                    textAlignVertical="top"
                    />
                </View>
                <Typography size={16} weight='500' style={{color: Colors.gray.medium, marginBottom: 26}}>{prompt.length}/{MAX_CHAR_LIMIT} characters</Typography>
                <GradientBtn 
                    disabled={false} 
                    isLoading={isLoading} 
                    title={title === 'Add to cart' ? 'Add to cart' : 'Save note'} 
                    handlePress={() => onAddToCart?.(prompt)} 
                    size={16} 
                    weight="600" 
                    color="#fff" 
                />
            </View>
        </View>
    </Modal>
  )
}

export default CartNote