import { Car, CarFormData } from '../types/car';
import { apiRequest } from './client';

const CARS_ENDPOINT = '/cars';

export async function getAll(): Promise<Car[]> {
  return apiRequest<Car[]>(CARS_ENDPOINT);
}

export async function getById(id: number): Promise<Car> {
  return apiRequest<Car>(`${CARS_ENDPOINT}/${id}`);
}

export async function create(car: CarFormData): Promise<Car> {
  return apiRequest<Car>(CARS_ENDPOINT, {
    method: 'POST',
    body: JSON.stringify(car),
  });
}

export async function update(id: number, car: CarFormData): Promise<Car> {
  return apiRequest<Car>(`${CARS_ENDPOINT}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(car),
  });
}

export async function remove(id: number): Promise<void> {
  return apiRequest<void>(`${CARS_ENDPOINT}/${id}`, {
    method: 'DELETE',
  });
}

