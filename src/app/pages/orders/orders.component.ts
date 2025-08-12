import { Component, OnInit } from '@angular/core';
import { Order, OrderStatus } from '../../models/order.model';
import { OrderService } from '../../services/order.service';
import { ConfirmDialogService } from '../../services/confirm-dialog.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-orders',
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.scss']
})
export class OrdersComponent implements OnInit {
  orders: Order[] = [];

  constructor(
    private orderService: OrderService,
    private confirmDialogService: ConfirmDialogService,
    private notificationService: NotificationService
  ) { }

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.orderService.orders$.subscribe(orders => {
      // Sort orders by date (newest first)
      this.orders = orders.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    });
  }

  getStatusClass(status: OrderStatus): string {
    switch (status) {
      case OrderStatus.PREPARING:
        return 'status-preparing';
      case OrderStatus.SHIPPED:
        return 'status-shipped';
      case OrderStatus.DELIVERED:
        return 'status-delivered';
      case OrderStatus.CANCELLED:
        return 'status-cancelled';
      default:
        return '';
    }
  }

  getPaymentMethodName(method: string): string {
    switch (method) {
      case 'credit-card':
        return 'Kredi Kartı';
      case 'debit-card':
        return 'Banka Kartı';
      case 'cash-on-delivery':
        return 'Kapıda Ödeme';
      default:
        return method;
    }
  }

  cancelOrder(order: Order): void {
    this.confirmDialogService.confirm({
      title: 'Siparişi İptal Et',
      message: `${order.id} numaralı siparişi iptal etmek istediğinizden emin misiniz? Bu işlem geri alınamaz.`,
      confirmText: 'İptal Et',
      cancelText: 'Vazgeç'
    }).subscribe(result => {
      if (result) {
        this.orderService.updateOrderStatus(order.id, OrderStatus.CANCELLED);
        this.notificationService.success(
          'Sipariş başarıyla iptal edildi.'
        );
      }
    });
  }

  trackOrder(order: Order): void {
    // Sipariş takip simülasyonu
    let trackingMessage = '';
    
    switch (order.status) {
      case OrderStatus.PREPARING:
        trackingMessage = `Siparişiniz ${order.id} hazırlanıyor. Tahmini hazırlanma süresi: 1-2 iş günü.`;
        break;
      case OrderStatus.SHIPPED:
        trackingMessage = `Siparişiniz ${order.id} kargoya verildi. Takip kodu: KRG${order.id.slice(-6)}. Tahmini teslimat: 2-3 iş günü.`;
        break;
      default:
        trackingMessage = `Sipariş durumu: ${order.status}`;
    }

    this.notificationService.info(trackingMessage);
  }
}