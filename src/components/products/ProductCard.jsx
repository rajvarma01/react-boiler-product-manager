// Simple reusable bordered card used to build the details page.
export default function ProductCard({ title, children, className = '' }) {
  return (
    <section className={`rounded-lg border border-gray-200 bg-white p-5 shadow-sm ${className}`}>
      {title && <h3 className="mb-3 text-sm font-semibold text-gray-500">{title}</h3>}
      {children}
    </section>
  );
}
