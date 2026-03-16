import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop, } from 'react-native-svg';

const MyProgressComponent = () => {
  const totalStrikes = 2;
  const currentStrikes = 0;
  const progressPercentage = (currentStrikes / totalStrikes) * 100;

  return (
  <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Svg height="200" width="200">
        <Defs>
          <LinearGradient id="grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor="#48e0c8" />
            <Stop offset="75%" stopColor="#006C60" />
            <Stop offset="100%" stopColor="#006C60" />
          </LinearGradient>
        </Defs>
        <Circle
          cx="100"
          cy="100"
          r="90"
          strokeWidth="20"
          stroke="url(#grad)"
        />
      </Svg>
      <View style={{ position: 'absolute',  }} className='flex-row items-center gap-x-1'>
        <Text style={{ fontSize: 50, fontWeight: 'bold', color: 'white',}}>
          {currentStrikes}
        </Text>
        <Text style={{ fontSize: 26, color: '#888',marginTop:15}}>
          /{totalStrikes}
        </Text>
      </View>
    </View>
 
  );
};

export default MyProgressComponent;