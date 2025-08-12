import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { CartItem } from '../models/cart-item.model';
import { Product } from '../models/product.model';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private readonly STORAGE_KEY = 'cartItems';
  private cartItemsSubject = new BehaviorSubject<CartItem[]>([]);
  public cartItems$ = this.cartItemsSubject.asObservable();

  constructor(private storageService: StorageService) {
    this.loadCartItems();
  }

  private loadCartItems(): void {
    const items = this.storageService.getItem<CartItem[]>(this.STORAGE_KEY) || [];
    this.cartItemsSubject.next(items);
  }

  private saveCartItems(): void {
    this.storageService.setItem(this.STORAGE_KEY, this.cartItemsSubject.value);
  }

  addToCart(product: Product, quantity: number = 1): void {
    const currentItems = [...this.cartItemsSubject.value];
    const existingItemIndex = currentItems.findIndex(item => item.productId === product.id);

    if (existingItemIndex > -1) {
      currentItems[existingItemIndex].quantity += quantity;
      currentItems[existingItemIndex].subtotal = 
        currentItems[existingItemIndex].quantity * currentItems[existingItemIndex].price;
    } else {
      const newItem: CartItem = {
        productId: product.id,
        productName: product.name,
        quantity: quantity,
        price: product.price,
        imageUrl: product.imageUrl,
        subtotal: product.price * quantity
      };
      currentItems.push(newItem);
    }

    this.cartItemsSubject.next(currentItems);
    this.saveCartItems();
  }

  updateQuantity(productId: string, quantity: number): void {
    const currentItems = [...this.cartItemsSubject.value];
    const itemIndex = currentItems.findIndex(item => item.productId === productId);

    if (itemIndex > -1) {
      if (quantity <= 0) {
        currentItems.splice(itemIndex, 1);
      } else {
        currentItems[itemIndex].quantity = quantity;
        currentItems[itemIndex].subtotal = currentItems[itemIndex].price * quantity;
      }
      
      this.cartItemsSubject.next(currentItems);
      this.saveCartItems();
    }
  }

  removeFromCart(productId: string): void {
    const currentItems = this.cartItemsSubject.value.filter(item => item.productId !== productId);
    this.cartItemsSubject.next(currentItems);
    this.saveCartItems();
  }

  clearCart(): void {
    this.cartItemsSubject.next([]);
    this.storageService.removeItem(this.STORAGE_KEY);
  }

  getCartItems(): CartItem[] {
    return this.cartItemsSubject.value;
  }

  getCartItemCount(): number {
    return this.cartItemsSubject.value.reduce((total, item) => total + item.quantity, 0);
  }

  getCartTotal(): number {
    return this.cartItemsSubject.value.reduce((total, item) => total + item.subtotal, 0);
  }
}