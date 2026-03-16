import SreenSucess from '@/components/screen-components/SreenSucess';
import { RootState } from '@/redux/store';
import { router } from 'expo-router';
import React from 'react';
import { useSelector } from 'react-redux';

const EmailSucessful = () => {
 const {addEmail}=useSelector((state:RootState)=>state.user)

  //    useEffect(() => {
  //   const timeout = setTimeout(() => {
  //     router.push('/CreateStore'); 
  //   }, 3000); 

  //   return () => clearTimeout(timeout); 
  // }, []);

  const handleClick = function(){
    if(addEmail){
      router.replace("/Account")
    }else{
      router.replace("/CreateStore")
    }
  }
 	return <SreenSucess message="Your email was added successfully" onPress={handleClick} btnText={`${addEmail?"Back to homepage":"Proceed to create store"}`}/>;

}

export default EmailSucessful
 