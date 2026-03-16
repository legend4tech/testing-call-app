import { FontAwesome } from '@expo/vector-icons';

import React, { useState } from 'react';

import { TouchableOpacity, View } from 'react-native';



const StarRating = ({ maxRating = 5, size = 24, onChange }: { maxRating?: number; size?: number; onChange?: (rating: number) => void }) => {

  const [rating, setRating] = useState(0);



  const handleRating = (value: number) => {

    setRating(value);

    if (onChange) onChange(value);

  };



  return (

    <View className="flex-row items-center">

      {Array.from({ length: maxRating }, (_, index) => {

        const isFilled = index < rating;

        return (

          <TouchableOpacity activeOpacity={0.6} key={index} onPress={() => handleRating(index + 1)} className='ml-2'>

            <FontAwesome

              name={isFilled ? 'star' : 'star-o'}

              size={size}

              color={isFilled ? '#B54708' : '#6A6A6A'}

            />

          </TouchableOpacity>

        );

      })}

    </View>

  );

};



export default StarRating;

