import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as productService from '../../services/productService';
import { DEFAULT_PAGE_SIZE } from '../../utils/constants';
import { getErrorMessage } from '../../utils/helpers';

/*
 DummyJSON fakes create/update/delete (nothing is saved server-side), so the slice keeps a small
 "overlay" so the demo behaves like a real backend:
   created    -> products added locally (they don't exist on the server)
   edits      -> { [id]: changedFields } applied on top of every server response
   deletedIds -> server products hidden after deletion
*/
const initialState = {
  products: [], selectedProduct: null,
  loading: false, detailsLoading: false, mutationLoading: false,
  error: null, mutationError: null,
  total: 0, currentPage: 1, pageSize: DEFAULT_PAGE_SIZE, searchQuery: '',
  created: [], edits: {}, deletedIds: [],
};

const findCreated = (getState, id) => getState().products.created.find((p) => p.id === id);

export const fetchProducts = createAsyncThunk('products/fetchAll', async (_, { getState, signal, rejectWithValue }) => {
  const { currentPage, pageSize, searchQuery } = getState().products;
  try {
    return await productService.getProducts({ limit: pageSize, skip: (currentPage - 1) * pageSize, q: searchQuery }, signal);
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const fetchProductById = createAsyncThunk('products/fetchById', async (id, { getState, signal, rejectWithValue }) => {
  const local = findCreated(getState, id);
  if (local) return local;
  try {
    return await productService.getProductById(id, signal);
  } catch (error) {
    return rejectWithValue(error.response?.status === 404 ? 'Product not found' : getErrorMessage(error));
  }
});

export const addProduct = createAsyncThunk('products/add', async (data, { rejectWithValue }) => {
  try {
    const res = await productService.createProduct(data);
    // DummyJSON always answers id 195, so give each demo product a unique id.
    return { ...res, id: Date.now(), images: data.thumbnail ? [data.thumbnail] : [] };
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const updateProduct = createAsyncThunk('products/update', async ({ id, data }, { getState, rejectWithValue }) => {
  try {
    if (!findCreated(getState, id)) await productService.updateProduct(id, data); // local products have no server record
    return { id, changes: data };
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const deleteProduct = createAsyncThunk('products/delete', async (id, { getState, rejectWithValue }) => {
  try {
    if (!findCreated(getState, id)) await productService.deleteProduct(id);
    return id;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setCurrentPage: (state, { payload }) => { state.currentPage = payload; },
    setPageSize: (state, { payload }) => { state.pageSize = payload; state.currentPage = 1; },
    setSearchQuery: (state, { payload }) => {
      if (state.searchQuery === payload) return; // no change -> no refetch
      state.searchQuery = payload;
      state.currentPage = 1; // new search starts on page 1
    },
    clearSelectedProduct: (state) => { state.selectedProduct = null; },
    clearError: (state) => { state.error = null; },
    clearMutationError: (state) => { state.mutationError = null; },
  },
  extraReducers: (builder) => {
    builder
      // fetchProducts
      .addCase(fetchProducts.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchProducts.fulfilled, (state, { payload }) => {
        state.loading = false;
        const list = payload.products
          .filter((p) => !state.deletedIds.includes(p.id))
          .map((p) => ({ ...p, ...state.edits[p.id] }));
        const showCreated = !state.searchQuery && state.currentPage === 1;
        state.products = showCreated ? [...state.created, ...list] : list;
        state.total = state.searchQuery ? payload.total : payload.total + state.created.length - state.deletedIds.length;
      })
      .addCase(fetchProducts.rejected, (state, { payload, meta }) => {
        if (meta.aborted) return; // superseded by a newer request
        state.loading = false;
        state.error = payload || 'Failed to load products';
      })
      // fetchProductById
      .addCase(fetchProductById.pending, (state) => { state.detailsLoading = true; state.error = null; state.selectedProduct = null; })
      .addCase(fetchProductById.fulfilled, (state, { payload }) => {
        state.detailsLoading = false;
        state.selectedProduct = { ...payload, ...state.edits[payload.id] };
      })
      .addCase(fetchProductById.rejected, (state, { payload, meta }) => {
        if (meta.aborted) return;
        state.detailsLoading = false;
        state.error = payload || 'Failed to load product';
      })
      // addProduct
      .addCase(addProduct.fulfilled, (state, { payload }) => {
        state.mutationLoading = false;
        state.created.unshift({ ...payload });
        if (!state.searchQuery && state.currentPage === 1) state.products.unshift(payload);
        state.total += 1;
      })
      // updateProduct
      .addCase(updateProduct.fulfilled, (state, { payload: { id, changes } }) => {
        state.mutationLoading = false;
        const apply = (p) => (p.id === id ? { ...p, ...changes } : p);
        state.products = state.products.map(apply);
        state.created = state.created.map(apply);
        if (state.selectedProduct) state.selectedProduct = apply(state.selectedProduct);
        if (!state.created.some((p) => p.id === id)) state.edits[id] = { ...state.edits[id], ...changes };
      })
      // deleteProduct
      .addCase(deleteProduct.fulfilled, (state, { payload: id }) => {
        state.mutationLoading = false;
        const wasLocal = state.created.some((p) => p.id === id);
        state.created = state.created.filter((p) => p.id !== id);
        if (!wasLocal) state.deletedIds.push(id);
        state.products = state.products.filter((p) => p.id !== id);
        state.total = Math.max(0, state.total - 1);
        if (state.selectedProduct?.id === id) state.selectedProduct = null;
      });

    // Shared pending/rejected handling for the three mutations
    [addProduct, updateProduct, deleteProduct].forEach((thunk) => {
      builder
        .addCase(thunk.pending, (state) => { state.mutationLoading = true; state.mutationError = null; })
        .addCase(thunk.rejected, (state, { payload, error }) => {
          state.mutationLoading = false;
          state.mutationError = payload || error.message;
        });
    });
  },
});

export const { setCurrentPage, setPageSize, setSearchQuery, clearSelectedProduct, clearError, clearMutationError } = productSlice.actions;
export default productSlice.reducer;
