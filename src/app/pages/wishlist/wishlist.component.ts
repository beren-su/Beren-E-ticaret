import { Component, OnInit } from '@angular/core';
import { Product } from '../../models/product.model';
import { WishlistService } from '../../services/wishlist.service';
import { CartService } from '../../services/cart.service';
import { NotificationService } from '../../services/notification.service';
import { ConfirmDialogService } from '../../services/confirm-dialog.service';

@Component({
  selector: 'app-wishlist',
  templateUrl: './wishlist.component.html',
  styleUrls: ['./wishlist.component.scss']
})
export class WishlistComponent implements OnInit {
  wishlist: Product[] = [];

  constructor(
    private wishlistService: WishlistService,
    private cartService: CartService,
    private notificationService: NotificationService,
    private confirmDialogService: ConfirmDialogService
  ) { }

  ngOnInit(): void {
    this.wishlistService.wishlist$.subscribe(wishlist => {
      this.wishlist = wishlist;
    });
  }

  addAllToCart(): void {
    this.confirmDialogService.confirm({
      title: 'Tümünü Sepete Ekle',
      message: `${this.wishlist.length} ürünü sepete eklemek istediğinizden emin misiniz?`,
      confirmText: 'Ekle',
      cancelText: 'İptal'
    }).subscribe(result => {
      if (result) {
        let addedCount = 0;
        
        this.wishlist.forEach(product => {
          if (product.stock > 0) {
            this.cartService.addToCart(product);
            addedCount++;
          }
        });
        
        if (addedCount > 0) {
          this.notificationService.success(`${addedCount} ürün sepete eklendi!`);
        }
        
        if (addedCount < this.wishlist.length) {
          this.notificationService.warning(`${this.wishlist.length - addedCount} ürün stokta olmadığı için eklenemedi.`);
        }
      }
    });
  }

  clearWishlist(): void {
    this.confirmDialogService.confirm({
      title: 'Favorileri Temizle',
      message: 'Tüm favori ürünleri kaldırmak istediğinizden emin misiniz?',
      confirmText: 'Temizle',
      cancelText: 'İptal'
    }).subscribe(result => {
      if (result) {
        this.wishlistService.clearWishlist();
        this.notificationService.info('Favori listeniz temizlendi.');
      }
    });
  }
}