import ConfirmDialog from '../common/ConfirmDialog';

export default function DeleteProductDialog({ product, onConfirm, onCancel, loading, error }) {
  return (
    <ConfirmDialog
      isOpen={Boolean(product)}
      title="Delete product"
      message={`Are you sure you want to delete "${product?.title}"? This cannot be undone.`}
      confirmLabel="Delete"
      onConfirm={onConfirm}
      onCancel={onCancel}
      loading={loading}
      error={error}
    />
  );
}
