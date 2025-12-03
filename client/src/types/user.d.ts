// User and Order types mirroring server models

export interface OrderProductItem {
  product: string; // MongoDB ObjectId as string
  quantity: number;
}

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface Order {
  products: OrderProductItem[];
  totalAmount: number;
  status: OrderStatus;
  createdAt: string | Date;
  _id?: string;
}

export interface User {
  _id?: string;
  username: string;
  email: string;
  password?: string; // usually excluded from API responses
  orders?: Order[];
}


