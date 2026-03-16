import { apiCall } from '@/helpers/utils/request'
import { useQuery } from '@tanstack/react-query'
import { StyleSheet } from 'react-native'

const useGetUserCart = () => {
 const {data,isPending}=useQuery({
    queryKey:["cart"],
       
    queryFn:()=>apiCall(`/cart`,"GET")
 })
 return {data,isPending}
}

export default useGetUserCart

const styles = StyleSheet.create({})