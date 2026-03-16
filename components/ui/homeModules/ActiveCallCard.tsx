import BackButton from '@/components/buttons/BackButton';

import Typography from '@/components/formatting/Typography';

import { PersonAddIcon } from '@/components/icons/PersonAddIcon';

import { Colors } from '@/constants/Colors';



import React from 'react';

import { StyleSheet, TouchableOpacity, View } from 'react-native';



interface ActiveCallCardProps{

    shopName: string;

    timer: any;

    goBack?: ()=>void;

    addUser?: ()=>void;

    onCall?: boolean

}

 

const ActiveCallCard:React.FC<ActiveCallCardProps> = ({shopName, timer="00:01", goBack, addUser, onCall=true}) => {





  return (

   <View className='my-3 flex-row items-center justify-between'>

      <View style={{ width: '10%', opacity: onCall ? 0.02 : 1 }}>

        <BackButton handlePress={goBack}/>

      </View>

{/* <LinearGradient

          colors={['rgba(0, 0, 0, 0.0)', 'rgba(0, 0, 0, 0.5)']}

          style={styles.gradient}

        />

        <BlurView

          style={styles.blurView}

          blurType="light"

          blurAmount={2}

        /> */}

      <View className='flex-col items-center justify-center'>

        <Typography size={16} weight='600' color={Colors.white.dark}>{shopName}</Typography>

        <View className='bg-[]'>



        <Typography size={14} weight='400' color={Colors.gray.medium}>{timer}</Typography>

        </View>

      </View>

      

      <TouchableOpacity onPress={addUser} disabled={onCall} style={{ opacity: onCall ? 0.02 : 1 }}>

        <PersonAddIcon/>

      </TouchableOpacity>

   </View>

  )

}



export default ActiveCallCard



const styles = StyleSheet.create({

   gradient: {

    position: 'absolute',

    left: 0,

    right: 0,

    top: 0,

    bottom: 0,

  },

  blurView: {

    position: 'absolute',

    left: 0,

    top: 0,

    bottom: 0,

    right: 0,

  },

})


