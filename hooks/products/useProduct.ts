import { setObject } from "@/helpers/utils/appmmkvStorage";
import { apiCall, handleError } from "@/helpers/utils/request";
import { storeData } from "@/helpers/utils/storage";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { StyleSheet } from "react-native";
interface dataProp {
  name: string;
}
type CategoryData = {
  description: string;
  icon: string; 
  name: string;
};

type editCategoryType = {
  data: CategoryData;
  categoryId?: string; 
};
const useProduct = () => {
  const queryClient=useQueryClient()
  const { mutate: addCategory, isPending: isAddingCategory } = useMutation({
    mutationFn: (data: dataProp) => apiCall("/user-categories", "POST", data),
    onSuccess: async (data) => {
      if (data?.success) {
   
         setObject("categoryData", data.data);
        queryClient.invalidateQueries({ queryKey: ["productCategory"] });
        router.back();
      }
    },
    onError: (error: any) => {
      console.error("error:", error);
     handleError(error)
      throw error;
    },
  });
  const { mutate: editCategory, isPending: isEditingCategory } = useMutation({
    mutationFn: ({data,categoryId}: editCategoryType) => apiCall(`/user-categories/${categoryId}`, "PUT", data),
    onSuccess: async (data) => {
      if (data?.success) {
    
        await storeData("categoryData", data.data);
        queryClient.invalidateQueries({ queryKey: ["productCategory"] });
        router.back();
      }
    },
    onError: (error: any) => {
   
      handleError(error)
      throw error;
    },
  });
  return { addCategory, isAddingCategory,editCategory,isEditingCategory };
};

export default useProduct;

const styles = StyleSheet.create({});
