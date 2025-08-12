import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Product, ProductCategory } from '../../models/product.model';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { WishlistService } from '../../services/wishlist.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-product-detail',
  templateUrl: './product-detail.component.html',
  styleUrls: ['./product-detail.component.scss']
})
export class ProductDetailComponent implements OnInit {
  product: Product | undefined;
  relatedProducts: Product[] = [];
  selectedQuantity = 1;
  isLoading = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private cartService: CartService,
    private wishlistService: WishlistService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const productId = params['id'];
      this.loadProduct(productId);
    });
  }

  private loadProduct(productId: string): void {
    this.isLoading = true;
    
    this.productService.products$.subscribe(products => {
      this.product = products.find(p => p.id === productId);
      
      if (this.product) {
        // Recently viewed functionality can be added later
        this.relatedProducts = products
          .filter(p => p.id !== this.product?.id && p.category === this.product?.category)
          .slice(0, 4);
      }
      
      this.isLoading = false;
    });
  }

  addToCart(): void {
    if (!this.product) return;

    for (let i = 0; i < this.selectedQuantity; i++) {
      this.cartService.addToCart(this.product);
    }

    this.notificationService.success(
      `${this.product?.name || 'Ürün'} sepete eklendi! (${this.selectedQuantity} adet)`
    );
  }

  addToWishlist(): void {
    if (!this.product) return;

    if (this.isInWishlist()) {
      this.wishlistService.removeFromWishlist(this.product.id);
      this.notificationService.info(`${this.product?.name || 'Ürün'} favorilerden çıkarıldı!`);
    } else {
      this.wishlistService.addToWishlist(this.product);
      this.notificationService.success(`${this.product?.name || 'Ürün'} favorilere eklendi!`);
    }
  }

  isInWishlist(): boolean {
    return this.product?.id ? this.wishlistService.isInWishlist(this.product.id) : false;
  }

  getDiscountPrice(): number {
    if (!this.product || !this.product.discount) return this.product?.price || 0;
    return this.product.price - (this.product.price * this.product.discount / 100);
  }

  getStockStatus(): string {
    if (!this.product) return '';
    
    if (this.product?.stock === 0) return 'Stokta Yok';
    if (this.product?.stock && this.product.stock <= 5) return 'Son ' + this.product.stock + ' Adet';
    return 'Stokta Var';
  }

  getStockStatusClass(): string {
    if (!this.product) return '';
    
    if (this.product?.stock === 0) return 'out-of-stock';
    if (this.product?.stock && this.product.stock <= 5) return 'low-stock';
    return 'in-stock';
  }

  onQuantityChange(change: number): void {
    if (!this.product) return;
    
    const newQuantity = this.selectedQuantity + change;
    if (newQuantity >= 1 && newQuantity <= (this.product?.stock || 0)) {
      this.selectedQuantity = newQuantity;
    }
  }

  buyNow(): void {
    this.addToCart();
    this.router.navigate(['/checkout']);
  }

  goBack(): void {
    this.router.navigate(['/products']);
  }

  getCategoryName(category: string): string {
    return category;
  }
}