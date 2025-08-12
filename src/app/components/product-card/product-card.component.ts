import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Product } from '../../models/product.model';
import { CartService } from '../../services/cart.service';
import { WishlistService } from '../../services/wishlist.service';
import { NotificationService } from '../../services/notification.service';
import { ConfirmDialogService } from '../../services/confirm-dialog.service'; // EKLENDI

@Component({
  selector: 'app-product-card',
  templateUrl: './product-card.component.html',
  styleUrls: ['./product-card.component.scss']
})
export class ProductCardComponent implements OnInit {
  @Input() product!: Product;
  isInWishlist = false;

  constructor(
    private cartService: CartService,
    private wishlistService: WishlistService,
    private notificationService: NotificationService,
    private confirmDialogService: ConfirmDialogService, // EKLENDI
    private router: Router // EKLENDI
  ) { }

  ngOnInit(): void {
    this.isInWishlist = this.wishlistService.isInWishlist(this.product.id);
  }

  addToCart(): void {
    if (this.product.stock > 0) {
      this.cartService.addToCart(this.product);
      this.notificationService.success(`${this.product.name} sepete eklendi!`);
    }
  }

  // EKLENDI: Hızlı Satın Alma
  quickBuy(): void {
    if (this.product.stock > 0) {
      this.confirmDialogService.confirm({
        title: 'Hızlı Satın Al',
        message: `${this.product.name} ürününü sepete ekleyip direkt ödeme sayfasına gitmek istediğinizden emin misiniz?`,
        confirmText: 'Evet, Devam Et',
        cancelText: 'İptal'
      }).subscribe(result => {
        if (result) {
          this.cartService.addToCart(this.product);
          this.notificationService.success('Ürün sepete eklendi! Ödeme sayfasına yönlendiriliyorsunuz...');
          setTimeout(() => {
            this.router.navigate(['/checkout']);
          }, 1000);
        }
      });
    }
  }

  toggleWishlist(event: Event): void {
    event.stopPropagation();
    
    const wasInWishlist = this.isInWishlist;
    this.isInWishlist = this.wishlistService.toggleWishlist(this.product);
    
    if (this.isInWishlist) {
      this.notificationService.success(`${this.product.name} favorilere eklendi!`);
    } else {
      this.notificationService.info(`${this.product.name} favorilerden çıkarıldı`);
    }
  }

  getCurrentPrice(): number {
    if (this.product.discount && this.product.discount > 0) {
      return this.product.price * (1 - this.product.discount / 100);
    }
    return this.product.price;
  }

  getStockText(): string {
    if (this.product.stock === 0) {
      return 'Stokta yok';
    } else if (this.product.stock < 5) {
      return `Son ${this.product.stock} adet`;
    } else {
      return 'Stokta';
    }
  }

  onImageError(event: any): void {
    event.target.src = 'https://via.placeholder.com/400x300?text=Resim+Yüklenemedi';
  }
}