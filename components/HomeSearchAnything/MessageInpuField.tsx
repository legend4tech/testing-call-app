// import React from 'react';
// import { Pressable, StyleSheet, TextInput, View } from 'react-native';
// import { AttachIcon } from '../icons/AttachIcon';

// interface MessageInpuFieldProps {
//   placeholder?: string;
//   secondIcon?: any;
//   firstIcon?: any;
//   onAttachedSelect?: () => void;
//   onSendOrRecord?: () => void;
//   autoFocus?: boolean;
// }

// const MessageInpuField: React.FC<MessageInpuFieldProps> = ({ onAttachedSelect, onSendOrRecord, autoFocus = true, placeholder, secondIcon, firstIcon }) => {
//   return (
//     <View className='flex-row justify-between items-center mt-4 mb-3 h-[60px] bg-[red] rounded-full px-5'>
//       <TextInput numberOfLines={5} multiline placeholder={placeholder || 'Type in here'} className='flex-1' style={styles.textField} placeholderTextColor={'#454545'} selectionColor="#fff" />
//       <View className='flex-row gap-x-2 items-center'>
//         {secondIcon && <Pressable onPress={onAttachedSelect} className='w-10 h-10 p-2 flex-row justify-center items-center rounded-full bg-[#292929] mr-3'>
//           {secondIcon}

//         </Pressable>}
//         <Pressable onPress={onSendOrRecord} className='w-10 h-10 flex-row p-2 justify-center items-center rounded-full bg-[#292929]'>
//           {firstIcon ?? <AttachIcon color={'#DADADA'} width={20} height={20} />}
//         </Pressable>
//       </View>
//     </View>
//   )
// }

// export default MessageInpuField

// const styles = StyleSheet.create({
//   textField: {
//     color: '#fff',
//     flexWrap: 'wrap',
//   }
// })
import React, { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { AttachIcon } from '../icons/AttachIcon';

interface MessageInpuFieldProps {
  placeholder?: string;
  secondIcon?: any;
  firstIcon?: any;
  onAttachedSelect?: () => void;
  onSendOrRecord?: () => void;
  autoFocus?: boolean;
  onPress?: () => void;
}

const MessageInpuField: React.FC<MessageInpuFieldProps> = ({ 
  onAttachedSelect, 
  onSendOrRecord, 
  autoFocus = true, 
  placeholder, 
  secondIcon, 
  firstIcon,
  onPress
}) => {
  const [containerHeight, setContainerHeight] = useState(60);
  const [text, setText] = useState('');
  
  const BASE_HEIGHT = 60;
  const LINE_HEIGHT = 10;
  const MAX_LINES = 5;

  const handleContentSizeChange = (event: any) => {
    const contentHeight = event.nativeEvent.contentSize.height;
    
    // If text is empty, reset to base height
    if (text.trim() === '') {
      setContainerHeight(BASE_HEIGHT);
      return;
    }
    
    // Calculate how many lines based on content height
    const numberOfLines = Math.max(1, Math.ceil(contentHeight / LINE_HEIGHT));
    
    // Limit to max 5 lines
    const actualLines = Math.min(numberOfLines, MAX_LINES);
    
    // Calculate new container height
    const newHeight = BASE_HEIGHT + ((actualLines - 1) * LINE_HEIGHT);
    
    setContainerHeight(newHeight);
  };

  const handleTextChange = (newText: string) => {
    setText(newText);
    
    // If text is being cleared, reset height immediately
    if (newText.trim() === '') {
      setContainerHeight(BASE_HEIGHT);
    }
  };

  // Adjust border radius based on height
  const borderRadius = containerHeight > BASE_HEIGHT ? 20 : 30;

  return (
    <Pressable 
      onPress={onPress}
      style={[styles.container, { height: containerHeight, borderRadius }]}
      className='flex-row justify-between items-center  mt-4 mb-3 bg-[#141414] px-5'
    >
      <TextInput 
        multiline 
        placeholder={placeholder || 'Type in here'} 
        className='flex-1' 
        style={styles.textField}
        placeholderTextColor={'#454545'} 
        selectionColor="#fff"
        onContentSizeChange={handleContentSizeChange}
        onChangeText={handleTextChange}
        value={text}
        maxLength={500}
        scrollEnabled={containerHeight >= BASE_HEIGHT + ((MAX_LINES - 1) * LINE_HEIGHT)}
        editable={!onPress}
        pointerEvents={onPress ? 'none' : 'auto'}
      />
      <View className='flex-row gap-x-2 items-center'>
        {secondIcon && (
          <Pressable 
            onPress={onAttachedSelect} 
            className='w-10 h-10 p-2 flex-row justify-center items-center rounded-full bg-[#292929] mr-3'
          >
            {secondIcon}
          </Pressable>
        )}
        <Pressable 
          onPress={onSendOrRecord} 
          className='w-10 h-10 flex-row p-2 justify-center items-center rounded-full bg-[#292929]'
        >
          {firstIcon ?? <AttachIcon color={'#DADADA'} width={20} height={20} />}
        </Pressable>
      </View>
    </Pressable>
  );
};

export default MessageInpuField;

const styles = StyleSheet.create({
  container: {
    minHeight: 60,
    maxHeight: 148,
  },
  textField: {
    color: '#fff',
    flexWrap: 'wrap',
    // paddingTop: 12,
    // padding:9,
    margin:9,
fontFamily: "Nunito-SemiBold",
    // lineHeight: 22,
    fontSize: 16,
  }
});