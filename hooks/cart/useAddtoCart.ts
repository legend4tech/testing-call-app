import { apiCall } from '@/helpers/utils/request'
import { useMutation } from '@tanstack/react-query'
import { StyleSheet } from 'react-native'

const useAddtoCart = ({storeId}:{storeId:string}) => {
 const {mutate,isPending}=useMutation({
    mutationFn:(data:{product_id:number,quantity:number})=>apiCall(`/cart/add/${storeId}`,"POST",data)
 })
 return {mutate,isPending}
}

export default useAddtoCart

const styles = StyleSheet.create({})

