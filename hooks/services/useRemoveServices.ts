import { apiCall, handleError } from "@/helpers/utils/request";
import showToast from "@/helpers/utils/showToast";
import { setState } from "@/redux/reducers/storeSlice";
import { useMutation } from "@tanstack/react-query";
import { StyleSheet } from "react-native";
import { useDispatch } from "react-redux";

const useRemoveServicesImage = () => {
  const dispatch = useDispatch();
  const { mutate: deleteServiceImage, isPending: isDeletingServiceImage } =
    useMutation({
      mutationFn: ({ image_ids, service_id,store_id }: {image_ids:any,service_id:string,store_id:string}) =>
        apiCall(`/services/${service_id}/images?store_id=${store_id}`, "DELETE", { image_ids }),
      onSuccess: (data) => {
        if (data?.success) {
            showToast("success","sucessfully deleted")
          dispatch(setState({ key: "selectedProductImages", value: [] }));
        }
      },
      onError: (error: any) => {
        console.error("error:", error);
        handleError(error);
        throw error;
      },
    });
    return {isDeletingServiceImage,deleteServiceImage}
};

export default useRemoveServicesImage;

const styles = StyleSheet.create({});
