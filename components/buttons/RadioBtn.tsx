// import React from 'react';
// import { TouchableOpacity, View } from 'react-native';

// const RadioBtn = ({ active, handlePress }: { active: boolean; handlePress: () => void }) => {
//   console.log(active)
//   return (
//     <TouchableOpacity onPress={handlePress} activeOpacity={0.7}
//     className={`w-5 h-5 rounded-[10px] border-[#292929] border-[2px] flex-row justify-center items-center ${active && 'border-[#1288fc]'}`}>
//       <View className={`w-full h-full rounded-full ${active && 'bg-[#1288fc]'}`}>
//       </View>
//     </TouchableOpacity>
//   )
// }

// export default RadioBtn
import { Colors } from '@/constants/Colors';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

const RadioBtn = ({ active, handlePress }: { active: boolean; handlePress: () => void }) => {
  

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.7}>
      {active ? (
        <LinearGradient
          colors={['#1288FC', '#0B5297']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradientBorderOuter}
        >
          <View style={styles.gradientBorderInner}>
            <View style={styles.activeDot} />
          </View>
        </LinearGradient>
      ) : (
        <View style={styles.inactiveBorderOuter}>
          {/* No inner dot when inactive */}
        </View>
      )}
    </TouchableOpacity>
  );
};

export default RadioBtn;

const styles = StyleSheet.create({
  // --- Active State with Gradient Border ---
  gradientBorderOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gradientBorderInner: {
    width: 20,
    height: 20,
    borderRadius: 10,
    // The key change: set a solid background color to create the 'hole'
    backgroundColor: '#141414', 
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#1288fc',
  },

  // --- Inactive State with Solid Border ---
  inactiveBorderOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.3,
    borderColor: Colors.gray.medium2,
    justifyContent: 'center',
    alignItems: 'center',
  },
});