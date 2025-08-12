import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CartItem } from '../../models/cart-item.model';
import { CartService } from '../../services/cart.service';
import { ConfirmDialogService } from '../../services/confirm-dialog.service';
import { NotificationService } from '../../services/notification.service'; // EKLENDI
import { LoadingService } from '../../services/loading.service'; // EKLENDI

@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.scss']
})
export class CartComponent implements OnInit {
  cartItems: CartItem[] = [];

  constructor(
    private cartService: CartService,
    private confirmDialogService: ConfirmDialogService,
    private notificationService: NotificationService, // EKLENDI
    private loadingService: LoadingService, // EKLENDI
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loadCartItems();
  }

  loadCartItems(): void {
    this.cartService.cartItems$.subscribe(items => {
      this.cartItems = items;
    });
  }

  increaseQuantity(item: CartItem): void {
    this.cartService.updateQuantity(item.productId, item.quantity + 1);
    this.notificationService.info(`${item.productName} miktarı artırıldı`);
  }

  decreaseQuantity(item: CartItem): void {
    if (item.quantity > 1) {
      this.cartService.updateQuantity(item.productId, item.quantity - 1);
      this.notificationService.info(`${item.productName} miktarı azaltıldı`);
    }
  }

  removeItem(item: CartItem): void {
    this.confirmDialogService.confirm({
      title: 'Ürünü Kaldır',
      message: `${item.productName} ürününü sepetten kaldırmak istediğinizden emin misiniz?`,
      confirmText: 'Kaldır',
      cancelText: 'İptal'
    }).subscribe(result => {
      if (result) {
        this.cartService.removeFromCart(item.productId);
        this.notificationService.success(`${item.productName} sepetten kaldırıldı`);
      }
    });
  }

  clearCart(): void {
    this.confirmDialogService.confirm({
      title: 'Sepeti Temizle',
      message: 'Sepetinizdeki tüm ürünleri kaldırmak istediğinizden emin misiniz?',
      confirmText: 'Temizle',
      cancelText: 'İptal'
    }).subscribe(result => {
      if (result) {
        this.loadingService.show();
        
        setTimeout(() => {
          this.cartService.clearCart();
          this.notificationService.success('Sepetiniz temizlendi');
          this.loadingService.hide();
        }, 500);
      }
    });
  }

  getCartTotal(): number {
    return this.cartService.getCartTotal();
  }

  getFinalTotal(): number {
    const subtotal = this.getCartTotal();
    const shipping = subtotal > 500 ? 0 : 29.90;
    return subtotal + shipping;
  }

  proceedToCheckout(): void {
    this.loadingService.show();
    
    setTimeout(() => {
      this.loadingService.hide();
      this.router.navigate(['/checkout']);
    }, 800);
  }
}