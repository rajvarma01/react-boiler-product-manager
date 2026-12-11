import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import {
  fetchProducts, addProduct, updateProduct, deleteProduct,
  setCurrentPage, setPageSize, setSearchQuery, clearMutationError,
} from '../redux/products/productSlice';
import useDebounce from '../hooks/useDebounce';
import { DEBOUNCE_DELAY } from '../utils/constants';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import ErrorMessage from '../components/common/ErrorMessage';
import ProductTable from '../components/products/ProductTable';
import ProductForm from '../components/products/ProductForm';
import DeleteProductDialog from '../components/products/DeleteProductDialog';

export default function Dashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { products, loading, error, mutationLoading, mutationError, total, currentPage, pageSize, searchQuery } =
    useSelector((state) => state.products);

  // Only UI state lives in the component; API data lives in Redux.
  const [search, setSearch] = useState(searchQuery);
  const [formState, setFormState] = useState(null); // { mode: 'add' | 'edit', product? }
  const [deleteTarget, setDeleteTarget] = useState(null);

  const debouncedSearch = useDebounce(search, DEBOUNCE_DELAY);

  // Debounced text -> Redux (the reducer resets to page 1 when it actually changes).
  useEffect(() => { dispatch(setSearchQuery(debouncedSearch.trim())); }, [debouncedSearch, dispatch]);

  // Real server-side fetch whenever page, size or query changes. abort() cancels stale requests.
  useEffect(() => {
    const request = dispatch(fetchProducts());
    return () => request.abort();
  }, [dispatch, searchQuery, currentPage, pageSize]);

  const openAdd = () => { dispatch(clearMutationError()); setFormState({ mode: 'add' }); };
  const openEdit = useCallback((product) => { dispatch(clearMutationError()); setFormState({ mode: 'edit', product }); }, [dispatch]);
  const openDelete = useCallback((product) => { dispatch(clearMutationError()); setDeleteTarget(product); }, [dispatch]);
  const closeForm = () => setFormState(null);

  const handleSubmit = async (data) => {
    const action = formState.mode === 'add' ? addProduct(data) : updateProduct({ id: formState.product.id, data });
    try {
      await dispatch(action).unwrap();
      closeForm();
    } catch {
      // error is already in Redux (mutationError) and shown in the form
    }
  };

  const handleDelete = async () => {
    try {
      await dispatch(deleteProduct(deleteTarget.id)).unwrap();
      setDeleteTarget(null);
    } catch {
      // shown in the dialog via mutationError
    }
  };

  const handlePageChange = useCallback((page) => dispatch(setCurrentPage(page)), [dispatch]);
  const handlePageSizeChange = useCallback((size) => dispatch(setPageSize(size)), [dispatch]);
  const handleRowClick = useCallback((row) => navigate(`/products/${row.id}`), [navigate]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Product Management</h1>
        <Button onClick={openAdd}><Plus size={16} /> Add Product</Button>
      </div>

      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products by title"
          aria-label="Search products"
          className="w-full rounded-md border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {error ? (
        <ErrorMessage message={error} onRetry={() => dispatch(fetchProducts())} />
      ) : (
        <ProductTable
          products={products} loading={loading} total={total}
          currentPage={currentPage} pageSize={pageSize} searchQuery={searchQuery}
          onPageChange={handlePageChange} onPageSizeChange={handlePageSizeChange}
          onRowClick={handleRowClick} onEdit={openEdit} onDelete={openDelete}
        />
      )}

      <Modal isOpen={Boolean(formState)} title={formState?.mode === 'edit' ? 'Edit Product' : 'Add Product'} onClose={closeForm}>
        {formState && (
          <ProductForm
            mode={formState.mode}
            initialData={formState.product}
            onSubmit={handleSubmit}
            onCancel={closeForm}
            loading={mutationLoading}
            error={mutationError}
          />
        )}
      </Modal>

      <DeleteProductDialog
        product={deleteTarget}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={mutationLoading}
        error={mutationError}
      />
    </div>
  );
}
