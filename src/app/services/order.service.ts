import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Order, OrderStatus, UserInfo } from '../models/order.model';
import { CartItem } from '../models/cart-item.model';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private readonly STORAGE_KEY = 'orders';
  private ordersSubject = new BehaviorSubject<Order[]>([]);
  public orders$ = this.ordersSubject.asObservable();

  constructor(private storageService: StorageService) {
    this.loadOrders();
  }

  private loadOrders(): void {
    const orders = this.storageService.getItem<Order[]>(this.STORAGE_KEY) || [];
    this.ordersSubject.next(orders);
  }

  private saveOrders(): void {
    this.storageService.setItem(this.STORAGE_KEY, this.ordersSubject.value);
  }

  createOrder(items: CartItem[], userInfo: UserInfo): Order {
    const total = items.reduce((sum, item) => sum + item.subtotal, 0);
    
    const newOrder: Order = {
      id: this.generateOrderId(),
      items: [...items],
      total: total,
      date: new Date(),
      userInfo: userInfo,
      status: OrderStatus.PREPARING
    };

    const currentOrders = [...this.ordersSubject.value, newOrder];
    this.ordersSubject.next(currentOrders);
    this.saveOrders();

    return newOrder;
  }

  updateOrderStatus(orderId: string, status: OrderStatus): void {
    const currentOrders = this.ordersSubject.value.map(order =>
      order.id === orderId ? { ...order, status } : order
    );
    this.ordersSubject.next(currentOrders);
    this.saveOrders();
  }

  getOrders(): Order[] {
    return this.ordersSubject.value;
  }

  getOrderById(id: string): Order | undefined {
    return this.ordersSubject.value.find(order => order.id === id);
  }

  private generateOrderId(): string {
    return 'ORD-' + Date.now().toString();
  }
}