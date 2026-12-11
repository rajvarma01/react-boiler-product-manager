const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const formatPrice = (value) => currency.format(Number(value) || 0);

export const getErrorMessage = (error) =>
  error.response?.data?.message || (error.request ? 'Network error. Check your connection.' : error.message) || 'Something went wrong';

export const emptyProduct = {
  title: '', description: '', category: '', brand: '',
  price: '', discountPercentage: 0, stock: '', rating: 0, thumbnail: '',
};

// Maps an API product to the shape the form expects (no null/undefined values).
export const toFormValues = (product) =>
  product
    ? {
        title: product.title ?? '',
        description: product.description ?? '',
        category: product.category ?? '',
        brand: product.brand ?? '',
        price: product.price ?? '',
        discountPercentage: product.discountPercentage ?? 0,
        stock: product.stock ?? '',
        rating: product.rating ?? 0,
        thumbnail: product.thumbnail ?? '',
      }
    : emptyProduct;
