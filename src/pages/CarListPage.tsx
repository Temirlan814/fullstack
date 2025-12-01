import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Car } from '../types/car';
import * as carService from '../api/carService';
import { DataTable } from '../components/DataTable';
import { Loader } from '../components/Loader';
import toast from 'react-hot-toast';
import './CarListPage.css';

export function CarListPage() {
  const [cars, setCars] = useState<Car[]>([]);
  const [filteredCars, setFilteredCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadCars();
  }, []);

  useEffect(() => {
    filterCars();
  }, [cars, searchTerm]);

  const loadCars = async () => {
    try {
      setLoading(true);
      const data = await carService.getAll();
      setCars(data);
      toast.success('Cars loaded successfully!');
    } catch (error) {
      console.error('Failed to load cars:', error);
      toast.error('Failed to load cars. Please try again.');
      setCars([]);
    } finally {
      setLoading(false);
    }
  };

  const filterCars = () => {
    if (!searchTerm.trim()) {
      setFilteredCars(cars);
      return;
    }

    const term = searchTerm.toLowerCase();
    const filtered = cars.filter((car) =>
      car.brand.toLowerCase().includes(term) ||
      car.model.toLowerCase().includes(term) ||
      car.color.toLowerCase().includes(term) ||
      car.registrationNumber.toLowerCase().includes(term) ||
      car.modelYear.toString().includes(term) ||
      car.price.toString().includes(term)
    );
    setFilteredCars(filtered);
  };

  const handleEdit = (car: Car) => {
    navigate(`/cars/edit/${car.id}`);
  };

  const handleDelete = async (car: Car) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${car.brand} ${car.model} (${car.registrationNumber})?`
    );

    if (!confirmed) {
      return;
    }

    try {
      await carService.remove(car.id);
      toast.success(`${car.brand} ${car.model} deleted successfully!`);
      loadCars();
    } catch (error) {
      console.error('Failed to delete car:', error);
      toast.error('Failed to delete car. Please try again.');
    }
  };

  const handleAddNew = () => {
    navigate('/cars/new');
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="car-list-page">
      <div className="page-header">
        <h1>Cars Management</h1>
        <button className="btn btn-primary" onClick={handleAddNew}>
          ➕ Add New Car
        </button>
      </div>

      <div className="search-section">
        <div className="search-box">
          <input
            type="text"
            placeholder="🔍 Search by brand, model, color, registration, year, or price..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          {searchTerm && (
            <button
              className="clear-search"
              onClick={() => setSearchTerm('')}
              title="Clear search"
            >
              ✕
            </button>
          )}
        </div>
        {searchTerm && (
          <p className="search-results">
            Found {filteredCars.length} car{filteredCars.length !== 1 ? 's' : ''}
          </p>
        )}
      </div>

      <DataTable
        cars={filteredCars}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    </div>
  );
}

