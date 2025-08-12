import { CartItem } from './cart-item.model';

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  date: Date;
  userInfo: UserInfo;
  status: OrderStatus;
}

export interface UserInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  paymentMethod: string;
}

export enum OrderStatus {
  PREPARING = 'Hazırlanıyor',
  SHIPPED = 'Kargoda',
  DELIVERED = 'Teslim Edildi',
  CANCELLED = 'İptal Edildi'
}