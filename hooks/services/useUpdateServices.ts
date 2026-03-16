import { handleError } from "@/helpers/utils/request";
import showToast from "@/helpers/utils/showToast";
import { setState } from "@/redux/reducers/storeSlice";
import {
  storeServiceType,
  uploadStoreServices,
} from "@/services/storeServices";
import { conditionalRemove } from "@/utils/helpers";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { StyleSheet } from "react-native";
import { useDispatch } from "react-redux";

const useUpdateServices = () => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  const { mutate: updateService, isPending: isUpdatingServices } = useMutation({
    mutationFn: (data: storeServiceType) => uploadStoreServices(data),
    onSuccess: async (data) => {
      if (data?.success) {
        dispatch(setState({ key: "selectedProductImages", value: null }));
        // Invalidate all services queries (with or without storeId)
        queryClient.invalidateQueries({ queryKey: ["storesServices"], exact: false });

        // Clear complementary items BEFORE navigation to ensure they're cleared
        await conditionalRemove("extras");
        await conditionalRemove("complementaryItem");
        await conditionalRemove("categoryData");

        // router.replace({
        //   pathname: "/(product)/AddProductSuccess",
        //   params: { type: "service" }
        // });
        router.back();

        showToast("success", "service sucessfully added to store");
      }
    },
    onError: (error: any) => {
      handleError(error);
    },
  });
  return { updateService, isUpdatingServices };
};

export default useUpdateServices;

const styles = StyleSheet.create({});
