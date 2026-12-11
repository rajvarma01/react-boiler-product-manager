import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { productSchema } from '../../schemas/productSchema';
import { toFormValues } from '../../utils/helpers';
import Input from '../common/Input';
import Button from '../common/Button';
import ErrorMessage from '../common/ErrorMessage';

const FIELDS = [
  { name: 'title', label: 'Product title', full: true },
  { name: 'description', label: 'Description', as: 'textarea', rows: 3, full: true },
  { name: 'category', label: 'Category' },
  { name: 'brand', label: 'Brand' },
  { name: 'price', label: 'Price ($)', type: 'number', step: '0.01' },
  { name: 'discountPercentage', label: 'Discount (%)', type: 'number', step: '0.01' },
  { name: 'stock', label: 'Stock', type: 'number' },
  { name: 'rating', label: 'Rating (0-5)', type: 'number', step: '0.1' },
  { name: 'thumbnail', label: 'Thumbnail URL (optional)', full: true },
];

export default function ProductForm({ mode = 'add', initialData, onSubmit, onCancel, loading = false, error }) {
  const isEdit = mode === 'edit';

  const {
    register, handleSubmit, reset,
    formState: { errors, isValid, isDirty, dirtyFields },
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: toFormValues(initialData),
    mode: 'onChange', // validate as the user types so isValid stays up to date
  });

  // Re-sync the form if the product changes (e.g. updated in Redux).
  useEffect(() => { reset(toFormValues(initialData)); }, [initialData, reset]);

  const submit = (values) => {
    if (!isEdit) return onSubmit(values);
    if (!isDirty) return; // never submit unchanged data
    const changes = Object.keys(dirtyFields).reduce((acc, key) => ({ ...acc, [key]: values[key] }), {});
    return onSubmit(changes);
  };

  const handleCancel = () => { reset(toFormValues(initialData)); onCancel(); };
  const canSubmit = isValid && !loading && (!isEdit || isDirty);

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {FIELDS.map(({ name, label, full, ...rest }) => (
          <div key={name} className={full ? 'sm:col-span-2' : ''}>
            <Input id={name} label={label} error={errors[name]?.message} {...rest} {...register(name)} />
          </div>
        ))}
      </div>

      {error && <ErrorMessage message={error} />}

      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={handleCancel} disabled={loading}>Cancel</Button>
        <Button type="submit" disabled={!canSubmit}>
          {loading ? (isEdit ? 'Updating...' : 'Adding...') : isEdit ? 'Update Product' : 'Add Product'}
        </Button>
      </div>
    </form>
  );
}
