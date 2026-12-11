import { useMemo } from 'react';
import DataTable from 'react-data-table-component';
import { Pencil, Trash2 } from 'lucide-react';
import Loader from '../common/Loader';
import EmptyState from '../common/EmptyState';
import { PAGE_SIZE_OPTIONS } from '../../utils/constants';
import { formatPrice } from '../../utils/helpers';

const customStyles = {
  headCells: { style: { fontWeight: 600, fontSize: '0.8rem', color: '#4b5563' } },
  rows: { style: { minHeight: '60px' } },
};

export default function ProductTable({
  products, loading, total, currentPage, pageSize, searchQuery,
  onPageChange, onPageSizeChange, onRowClick, onEdit, onDelete,
}) {
  const columns = useMemo(() => [
    {
      name: 'Image', width: '80px',
      cell: (row) => <img src={row.thumbnail} alt={row.title} className="h-10 w-10 rounded border border-gray-200 object-cover" />,
    },
    { name: 'Title', selector: (row) => row.title, grow: 2, wrap: true },
    { name: 'Category', selector: (row) => row.category },
    { name: 'Brand', selector: (row) => row.brand || '—' },
    { name: 'Price', selector: (row) => row.price, format: (row) => formatPrice(row.price) },
    { name: 'Stock', selector: (row) => row.stock, width: '90px' },
    { name: 'Rating', selector: (row) => row.rating, width: '90px', format: (row) => Number(row.rating).toFixed(1) },
    {
      name: 'Actions', width: '110px', ignoreRowClick: true, // clicking these does NOT trigger onRowClicked
      cell: (row) => (
        <div className="flex gap-1">
          <button aria-label={`Edit ${row.title}`} onClick={() => onEdit(row)} className="rounded p-1.5 text-gray-600 hover:bg-gray-100"><Pencil size={16} /></button>
          <button aria-label={`Delete ${row.title}`} onClick={() => onDelete(row)} className="rounded p-1.5 text-red-600 hover:bg-red-50"><Trash2 size={16} /></button>
        </div>
      ),
    },
  ], [onEdit, onDelete]);

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
      <DataTable
        key={searchQuery} // remount on new search so the table returns to page 1
        columns={columns}
        data={products}
        customStyles={customStyles}
        progressPending={loading}
        progressComponent={<Loader label="Loading products..." />}
        noDataComponent={
          <EmptyState
            title="No products found"
            message={searchQuery ? `Nothing matches "${searchQuery}". Try a different search.` : 'There are no products to show.'}
          />
        }
        pagination
        paginationServer
        paginationTotalRows={total}
        paginationPerPage={pageSize}
        paginationDefaultPage={currentPage}
        paginationRowsPerPageOptions={PAGE_SIZE_OPTIONS}
        onChangePage={onPageChange}
        onChangeRowsPerPage={onPageSizeChange}
        onRowClicked={onRowClick}
        pointerOnHover
        highlightOnHover
      />
    </div>
  );
}
