export interface Car {
  id: number;
  brand: string;
  model: string;
  color: string;
  registrationNumber: string;
  modelYear: number;
  price: number;
}

export type CarFormData = Omit<Car, 'id'> & { id?: number };
