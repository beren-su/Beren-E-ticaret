import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Product } from '../models/product.model';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root'
})
export class WishlistService {
  private readonly STORAGE_KEY = 'wishlist';
  private wishlistSubject = new BehaviorSubject<Product[]>([]);
  public wishlist$ = this.wishlistSubject.asObservable();

  constructor(private storageService: StorageService) {
    this.loadWishlist();
  }

  private loadWishlist(): void {
    const wishlist = this.storageService.getItem<Product[]>(this.STORAGE_KEY) || [];
    this.wishlistSubject.next(wishlist);
  }

  private saveWishlist(): void {
    this.storageService.setItem(this.STORAGE_KEY, this.wishlistSubject.value);
  }

  addToWishlist(product: Product): void {
    const currentWishlist = [...this.wishlistSubject.value];
    const existingIndex = currentWishlist.findIndex(p => p.id === product.id);
    
    if (existingIndex === -1) {
      currentWishlist.push(product);
      this.wishlistSubject.next(currentWishlist);
      this.saveWishlist();
    }
  }

  removeFromWishlist(productId: string): void {
    const currentWishlist = this.wishlistSubject.value.filter(p => p.id !== productId);
    this.wishlistSubject.next(currentWishlist);
    this.saveWishlist();
  }

  toggleWishlist(product: Product): boolean {
    const isInWishlist = this.isInWishlist(product.id);
    
    if (isInWishlist) {
      this.removeFromWishlist(product.id);
    } else {
      this.addToWishlist(product);
    }
    
    return !isInWishlist;
  }

  isInWishlist(productId: string): boolean {
    return this.wishlistSubject.value.some(p => p.id === productId);
  }

  getWishlistCount(): number {
    return this.wishlistSubject.value.length;
  }

  clearWishlist(): void {
    this.wishlistSubject.next([]);
    this.storageService.removeItem(this.STORAGE_KEY);
  }
}