import { z } from 'zod';

// Form inputs give strings. Empty -> undefined (so "required" fires), otherwise convert to a number.
const toNumber = (v) => (v === '' || v == null ? undefined : Number(v));
const numberField = (label, refine = (s) => s) =>
  z.preprocess(
    toNumber,
    refine(z.number({ required_error: `${label} is required`, invalid_type_error: `${label} must be a number` }))
  );

export const productSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters'),
  description: z.string().trim().min(10, 'Description must be at least 10 characters'),
  category: z.string().trim().min(1, 'Category is required'),
  brand: z.string().trim().min(1, 'Brand is required'),
  price: numberField('Price', (s) => s.gt(0, 'Price must be greater than 0')),
  discountPercentage: numberField('Discount', (s) => s.min(0, 'Minimum is 0').max(100, 'Maximum is 100')),
  stock: numberField('Stock', (s) => s.int('Stock must be a whole number').min(0, 'Stock cannot be negative')),
  rating: numberField('Rating', (s) => s.min(0, 'Minimum is 0').max(5, 'Maximum is 5')),
  thumbnail: z.union([z.literal(''), z.string().trim().url('Enter a valid URL')]),
});
