import eventBus from "@/helpers/utils/eventBus";
import showToast from "@/helpers/utils/showToast";
import { logout } from "@/redux/reducers/userSlice";

import WebSocketManager from "@/services/websocketManager";
import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { useEffect } from "react";
import { useDispatch } from "react-redux";


const useSessionHandler = () => {
  const queryClient = useQueryClient()
  const dispatch = useDispatch()
 
  useEffect(() => {
    const sessionExpiredHandler = () => {
      showToast('error', 'Session expired, please login again')
      
      const performLocalLogout = async () => {
        try {
          WebSocketManager.disconnect();
          
          queryClient.removeQueries();
          
          dispatch(logout());
          
          // Navigate after logout is dispatched
          router.replace('/phoneNumber/phone');
        } catch (error) {
          console.error('Error during logout:', error);
        }
      }
      
      performLocalLogout();
    };
    
    eventBus.on('handleSessionExpired', sessionExpiredHandler);

    return () => eventBus.off('handleSessionExpired', sessionExpiredHandler);
  }, [dispatch, queryClient])
}

export default useSessionHandler;