import useSWR, { mutate } from 'swr';
import useSWRMutation from 'swr/mutation';
import apiService from '@services/api-service';
import toast from 'react-hot-toast';

const useApi = () => {
  const useGet = (key) => useSWR(key, () => apiService.get(key));

  // POST Request
  const usePost = (key, successMessage = 'Added successfully!') =>
    useSWRMutation(key, async (url, { arg }) => {
      try {
        const response = await apiService.post(url, arg);
        mutate(key);
        toast.success(successMessage);
        return response;
      } catch (error) {
        toast.error(error.message || 'Error adding item');
        throw error;
      }
    });

  // PUT Request
  const usePut = (key, successMessage = 'Updated successfully!') =>
    useSWRMutation(key, async (url, { arg }) => {
      try {
        const response = await apiService.put(url, arg);
        mutate(key);
        toast.success(successMessage);
        return response;
      } catch (error) {
        toast.error(error.message || 'Error updating item');
        throw error;
      }
    });

  // DELETE Request
  const useDelete = (key, successMessage = 'Deleted successfully!') =>
    useSWRMutation(key, async (url) => {
      try {
        const response = await apiService.delete(url);
        mutate(key);
        toast.success(successMessage);
        return response;
      } catch (error) {
        toast.error(error.message || 'Error deleting item');
        throw error;
      }
    });

  return { useGet, usePost, usePut, useDelete };
};

export default useApi;
