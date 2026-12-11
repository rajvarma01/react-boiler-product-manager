import axiosInstance from './axiosInstance';

export const getProducts = async ({ limit, skip, q }, signal) => {
  const url = q ? '/products/search' : '/products';
  const params = q ? { q, limit, skip } : { limit, skip };
  const { data } = await axiosInstance.get(url, { params, signal });
  return data; // { products, total, skip, limit }
};

export const getProductById = async (id, signal) => (await axiosInstance.get(`/products/${id}`, { signal })).data;
export const createProduct = async (product) => (await axiosInstance.post('/products/add', product)).data;
export const updateProduct = async (id, changes) => (await axiosInstance.put(`/products/${id}`, changes)).data;
export const deleteProduct = async (id) => (await axiosInstance.delete(`/products/${id}`)).data;
