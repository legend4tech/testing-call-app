// import { RootState } from '@/redux/store'
// import { useEffect } from 'react'
// import { useDispatch, useSelector } from 'react-redux'
// import useAuth from './useAuth'

// const useAutorefresh = () => {
//  const dispatch = useDispatch()
//    const { userInfo,lastRefreshTime,  } = useSelector((state: RootState) => state.user);
//   const {   updateUser} = useAuth()


//   useEffect(() => {
//     if(!userInfo) return   
    
//     const checkAndRefreshToken = async () => {
//       try{
//         const currentTime = Date.now();
//         const hoursSinceLastRefresh = lastRefreshTime ? (currentTime - lastRefreshTime) / (1000 * 60 * 60) : Infinity
//         if(!lastRefreshTime || hoursSinceLastRefresh >= 23){
//           await updateUser()
//         }
//       }catch(err){
//         console.error(err)
//       }
//     }

//     checkAndRefreshToken()

//     // check every hour 
//     const intervalId = setInterval(checkAndRefreshToken, 1000 * 60 * 60); 

//     return () => clearInterval(intervalId)
//   }, [lastRefreshTime, userInfo, dispatch])
// }

// export default useAutorefresh

