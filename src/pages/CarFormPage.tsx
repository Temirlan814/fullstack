import { useState, useEffect, FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CarFormData } from '../types/car';
import * as carService from '../api/carService';
import { Loader } from '../components/Loader';
import toast from 'react-hot-toast';
import './CarFormPage.css';

export function CarFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<CarFormData>({
    brand: '',
    model: '',
    color: '',
    registrationNumber: '',
    modelYear: new Date().getFullYear(),
    price: 0,
  });

  useEffect(() => {
    if (isEditMode && id) {
      loadCar(parseInt(id));
    }
  }, [id, isEditMode]);

  const loadCar = async (carId: number) => {
    try {
      setLoading(true);
      const car = await carService.getById(carId);
      setFormData(car);
    } catch (error) {
      console.error('Failed to load car:', error);
      toast.error('Failed to load car data');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.brand.trim()) {
      toast.error('Brand is required');
      return;
    }
    if (!formData.model.trim()) {
      toast.error('Model is required');
      return;
    }
    if (!formData.color.trim()) {
      toast.error('Color is required');
      return;
    }
    if (!formData.registrationNumber.trim()) {
      toast.error('Registration number is required');
      return;
    }
    if (formData.modelYear < 1900 || formData.modelYear > new Date().getFullYear() + 1) {
      toast.error('Invalid model year');
      return;
    }
    if (formData.price < 0) {
      toast.error('Price cannot be negative');
      return;
    }

    try {
      setSubmitting(true);

      if (isEditMode && id) {
        await carService.update(parseInt(id), formData);
        toast.success('Car updated successfully!');
      } else {
        await carService.create(formData);
        toast.success('Car created successfully!');
      }

      navigate('/');
    } catch (error) {
      console.error('Failed to save car:', error);
      toast.error(`Failed to ${isEditMode ? 'update' : 'create'} car`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate('/');
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="car-form-page">
      <div className="form-container">
        <h1>{isEditMode ? 'Edit Car' : 'Add New Car'}</h1>

        <form onSubmit={handleSubmit} className="car-form">
          <div className="form-group">
            <label htmlFor="brand">Brand *</label>
            <input
              id="brand"
              type="text"
              value={formData.brand}
              onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
              placeholder="e.g., Toyota, BMW, Mercedes"
              autoFocus
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="model">Model *</label>
            <input
              id="model"
              type="text"
              value={formData.model}
              onChange={(e) => setFormData({ ...formData, model: e.target.value })}
              placeholder="e.g., Camry, X5, E-Class"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="color">Color *</label>
              <input
                id="color"
                type="text"
                value={formData.color}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                placeholder="e.g., Red, Blue, Black"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="registrationNumber">Registration Number *</label>
              <input
                id="registrationNumber"
                type="text"
                value={formData.registrationNumber}
                onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
                placeholder="e.g., ABC-123"
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="modelYear">Model Year *</label>
              <input
                id="modelYear"
                type="number"
                value={formData.modelYear}
                onChange={(e) => setFormData({ ...formData, modelYear: parseInt(e.target.value) })}
                min="1900"
                max={new Date().getFullYear() + 1}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="price">Price ($) *</label>
              <input
                id="price"
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                min="0"
                step="0.01"
                placeholder="e.g., 25000"
                required
              />
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={handleCancel}
              className="btn btn-cancel"
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-submit"
              disabled={submitting}
            >
              {submitting ? 'Saving...' : isEditMode ? 'Update Car' : 'Create Car'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

