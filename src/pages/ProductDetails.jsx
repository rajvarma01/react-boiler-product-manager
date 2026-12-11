import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import { fetchProductById, updateProduct, deleteProduct, clearSelectedProduct, clearMutationError } from '../redux/products/productSlice';
import { formatPrice } from '../utils/helpers';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import Modal from '../components/common/Modal';
import ErrorMessage from '../components/common/ErrorMessage';
import ProductCard from '../components/products/ProductCard';
import ProductForm from '../components/products/ProductForm';
import DeleteProductDialog from '../components/products/DeleteProductDialog';

const Detail = ({ label, value }) => (
  <div>
    <dt className="text-xs text-gray-500">{label}</dt>
    <dd className="font-medium">{value}</dd>
  </div>
);

export default function ProductDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { selectedProduct: product, detailsLoading, error, mutationLoading, mutationError } = useSelector((s) => s.products);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const isValidId = /^\d+$/.test(id);

  useEffect(() => {
    if (!isValidId) return;
    const request = dispatch(fetchProductById(Number(id)));
    return () => { request.abort(); dispatch(clearSelectedProduct()); };
  }, [dispatch, id, isValidId]);

  const openEdit = () => { dispatch(clearMutationError()); setEditOpen(true); };
  const openDelete = () => { dispatch(clearMutationError()); setDeleteOpen(true); };

  const handleUpdate = async (changes) => {
    try {
      await dispatch(updateProduct({ id: product.id, data: changes })).unwrap();
      setEditOpen(false);
    } catch { /* shown in the form */ }
  };

  const handleDelete = async () => {
    try {
      await dispatch(deleteProduct(product.id)).unwrap();
      navigate('/');
    } catch { /* shown in the dialog */ }
  };

  const back = (
    <Link to="/" className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline">
      <ArrowLeft size={16} /> Back to products
    </Link>
  );

  if (!isValidId) return <div className="space-y-4">{back}<ErrorMessage message={`"${id}" is not a valid product ID.`} /></div>;
  if (detailsLoading) return <Loader label="Loading product..." />;
  if (error) return <div className="space-y-4">{back}<ErrorMessage message={error} /></div>;
  if (!product) return null;

  return (
    <div className="space-y-4">
      {back}
      <div className="grid gap-4 md:grid-cols-3">
        <ProductCard className="flex items-center justify-center">
          <img src={product.thumbnail || product.images?.[0]} alt={product.title} className="max-h-72 w-full object-contain" />
        </ProductCard>

        <ProductCard className="md:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h1 className="text-2xl font-semibold">{product.title}</h1>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={openEdit}><Pencil size={16} /> Edit</Button>
              <Button variant="danger" onClick={openDelete}><Trash2 size={16} /> Delete</Button>
            </div>
          </div>
          <p className="mt-3 text-sm text-gray-600">{product.description}</p>
          <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
            <Detail label="Category" value={product.category} />
            <Detail label="Brand" value={product.brand || '—'} />
            <Detail label="Price" value={formatPrice(product.price)} />
            <Detail label="Discount" value={`${product.discountPercentage}%`} />
            <Detail label="Rating" value={`${Number(product.rating).toFixed(1)} / 5`} />
            <Detail label="Stock" value={product.stock} />
          </dl>
        </ProductCard>
      </div>

      <Modal isOpen={editOpen} title="Edit Product" onClose={() => setEditOpen(false)}>
        <ProductForm mode="edit" initialData={product} onSubmit={handleUpdate} onCancel={() => setEditOpen(false)} loading={mutationLoading} error={mutationError} />
      </Modal>

      <DeleteProductDialog
        product={deleteOpen ? product : null}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
        loading={mutationLoading}
        error={mutationError}
      />
    </div>
  );
}
