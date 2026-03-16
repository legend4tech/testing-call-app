import { apiCall } from "@/helpers/utils/request";
import showToast from "@/helpers/utils/showToast";
import { setState } from "@/redux/reducers/userSlice";
import { RootState } from "@/redux/store";
import { useDispatch, useSelector } from "react-redux";

export const useUser = () => {
  const dispatch = useDispatch();
  const storeInfo = useSelector((state: RootState) => state.user.storeInfo);
  const getStoreId = () => {
    return storeInfo?.id || null;
  };
  
  const getCurrentUser = async () => {
    const res = await apiCall('/user/refresh', 'get');
    if (res?.success) {
      dispatch(setState({key: 'userInfo', value: res.data.user}));
      return true;
    }
    return false;
  }

  const isTokenValid = async () => {
    const res = await apiCall('/token/info', 'get');
    console.log("res", res);
    return res?.success ? res.data.valid : false;
  }
  const updateUser = async (data: any) => {
    const res = await apiCall("/user/update", 'PUT', data);
    if (res?.success) {
      await getCurrentUser();
      return true;
    }
    return false;
  }
  const checkIfVerified = async () => {
    const res = await apiCall("/kyc/status", 'get');
    return res?.success ? res.data.verified : false;
  }
    // get store information
    const getSingleStore = async () => {
      const id = getStoreId();
      if (!id) return null;
    
      const res = await apiCall(`/stores/${id}`, 'get');
      if (res?.success) {
        dispatch(setState({key: 'storeInfo', value: res.data}));
        return res.data;
      }
      return null;
    }

  // get all stores for single user
  const getUserStores = async (pageNumber = 1) => {
    const res = await apiCall(`/stores`, 'get');
    return res?.success ? res.data.result : null;
  }

    // update store
    const updateStore = async (data: any) => {
      const id = getStoreId();
      if (!id) return null;
      const res = await apiCall(`/v1/store/${id}`, 'PATCH', data);
      if (res?.success) {
        await getSingleStore();
        return true
      }
    }

  // products endpoints
  const getStoreProducts = async (pageNumber = 1) => {
    const id = getStoreId();
    if (!id) return null;
    const res = await apiCall(`/v1/store-product/all/${id}/${pageNumber}`, 'get');
    return res?.success ? res.data.result : null;
  }
  const getSingleProduct = async (id: string) => {
    const res = await apiCall(`/v1/store-product/single/${id}`, 'get');
    return res?.success ? res.data : null;
  }

  const updateProduct = async (data: any, id:string) => {
    const response = await apiCall(`/v1/store-product/${id}`, 'PATCH', data);
    if (response?.success) {
      await getStoreProducts();
    }
    return response
  }
  const deleteProduct = async (id: string) => {
    const response = await apiCall(`/v1/store-product/remove/${id}`, 'DELETE');
    if (response?.success) {
      await getStoreProducts();
      showToast("success", "Product deleted successfully");
      return true
    }else{
      return false
    }
  }
  // collaborator api calls

  const getStoreCollaborators = async (pageNumber = 1) => {
    const id = getStoreId();
    if (!id) return null;
    const response = await apiCall(`/v1/store-contributor/all/${id}/${pageNumber}`, 'get');
    return response?.success ? response.data.result : null
  }

  const deleteCollaborator = async (data: any) => {
    const response = await apiCall('/v1/store-contributor/remove', 'DELETE', data);
    return response
  }
  const getCategories = async (pageNumber = 1) => {
    const res = await apiCall(`/v1/category/all/${pageNumber}`, 'get');
    return res?.success ? res.data.result : null;
  }
  return{
    getCurrentUser,
    updateUser,
    getSingleStore,
    getUserStores,
    updateStore,
    getStoreProducts,
    getSingleProduct,
    updateProduct,
    deleteProduct,
    getStoreCollaborators,
    deleteCollaborator,
    getCategories,
    isTokenValid,
  }
}

