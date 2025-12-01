import { useState } from 'react';
import { Car } from '../types/car';
import './DataTable.css';

interface DataTableProps {
  cars: Car[];
  onEdit: (car: Car) => void;
  onDelete: (car: Car) => void;
}

type SortField = keyof Car;
type SortDirection = 'asc' | 'desc';

export function DataTable({ cars, onEdit, onDelete }: DataTableProps) {
  const [sortField, setSortField] = useState<SortField>('id');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1); // Reset to first page on sort
  };

  const sortedCars = [...cars].sort((a, b) => {
    const aValue = a[sortField];
    const bValue = b[sortField];

    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortDirection === 'asc'
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }

    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
    }

    return 0;
  });

  // Pagination
  const totalPages = Math.ceil(sortedCars.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedCars = sortedCars.slice(startIndex, endIndex);

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) return '⇅';
    return sortDirection === 'asc' ? '↑' : '↓';
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    pages.push(1);

    if (currentPage > 3) {
      pages.push('...');
    }

    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (currentPage < totalPages - 2) {
      pages.push('...');
    }

    if (totalPages > 1) {
      pages.push(totalPages);
    }

    return pages;
  };

  if (cars.length === 0) {
    return (
      <div className="no-data">
        <p>No cars found. Add your first car!</p>
      </div>
    );
  }

  return (
    <div className="data-table-container">
      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th onClick={() => handleSort('id')}>
                ID {getSortIcon('id')}
              </th>
              <th onClick={() => handleSort('brand')}>
                Brand {getSortIcon('brand')}
              </th>
              <th onClick={() => handleSort('model')}>
                Model {getSortIcon('model')}
              </th>
              <th onClick={() => handleSort('color')}>
                Color {getSortIcon('color')}
              </th>
              <th onClick={() => handleSort('registrationNumber')}>
                Registration {getSortIcon('registrationNumber')}
              </th>
              <th onClick={() => handleSort('modelYear')}>
                Year {getSortIcon('modelYear')}
              </th>
              <th onClick={() => handleSort('price')}>
                Price {getSortIcon('price')}
              </th>
              <th className="actions-column">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedCars.map((car) => (
              <tr key={car.id}>
                <td>{car.id}</td>
                <td>{car.brand}</td>
                <td>{car.model}</td>
                <td>
                  <span className="color-badge" style={{ backgroundColor: car.color.toLowerCase() }}>
                    {car.color}
                  </span>
                </td>
                <td>{car.registrationNumber}</td>
                <td>{car.modelYear}</td>
                <td>${car.price.toLocaleString()}</td>
                <td className="actions-cell">
                  <button
                    className="btn btn-edit"
                    onClick={() => onEdit(car)}
                    title="Edit"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    className="btn btn-delete"
                    onClick={() => onDelete(car)}
                    title="Delete"
                  >
                    🗑️ Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button
            className="pagination-btn"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Previous
          </button>

          <div className="pagination-numbers">
            {getPageNumbers().map((page, index) => (
              <button
                key={index}
                className={`pagination-btn ${page === currentPage ? 'active' : ''} ${
                  page === '...' ? 'dots' : ''
                }`}
                onClick={() => typeof page === 'number' && handlePageChange(page)}
                disabled={page === '...'}
              >
                {page}
              </button>
            ))}
          </div>

          <button
            className="pagination-btn"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      )}

      <div className="table-info">
        Showing {startIndex + 1} to {Math.min(endIndex, cars.length)} of {cars.length} entries
      </div>
    </div>
  );
}

