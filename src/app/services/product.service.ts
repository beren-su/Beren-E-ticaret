import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Product, ProductCategory } from '../models/product.model';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private readonly STORAGE_KEY = 'products';
  private productsSubject = new BehaviorSubject<Product[]>([]);
  public products$ = this.productsSubject.asObservable();

  constructor(private storageService: StorageService) {
    this.loadProducts();
  }

  private loadProducts(): void {
    let products = this.storageService.getItem<Product[]>(this.STORAGE_KEY);
    
    if (!products || products.length === 0) {
      products = this.getDefaultProducts();
      this.storageService.setItem(this.STORAGE_KEY, products);
    }
    
    this.productsSubject.next(products);
  }

  private getDefaultProducts(): Product[] {
    return [
      {
        id: '1',
        name: 'iPhone 15 Pro Max',
        price: 65000,
        category: ProductCategory.ELECTRONICS,
        description: 'Apple iPhone 15 Pro Max 256GB Doğal Titanyum. A17 Pro çip, ProRAW fotoğraf, 4K video kayıt.',
        imageUrl: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400',
        stock: 8,
        rating: 4.8,
        reviewCount: 124,
        discount: 10,
        isNew: true,
        isFeatured: true,
        tags: ['apple', 'telefon', 'premium'],
        createdAt: new Date('2024-01-15')
      },
      {
        id: '2',
        name: 'Samsung Galaxy S24 Ultra',
        price: 52000,
        category: ProductCategory.ELECTRONICS,
        description: 'Samsung Galaxy S24 Ultra 512GB Titanyum Gri. S Pen dahil, 200MP kamera, 8K video.',
        imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400',
        stock: 15,
        rating: 4.6,
        reviewCount: 89,
        discount: 15,
        isNew: true,
        tags: ['samsung', 'android', 'camera'],
        createdAt: new Date('2024-02-01')
      },
      {
        id: '3',
        name: 'Nike Air Force 1 \'07',
        price: 4200,
        category: ProductCategory.CLOTHING,
        description: 'Nike Air Force 1 \'07 Beyaz Spor Ayakkabı. Klasik tasarım, rahat kullanım.',
        imageUrl: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400',
        stock: 25,
        rating: 4.4,
        reviewCount: 156,
        discount: 20,
        tags: ['nike', 'ayakkabı', 'spor'],
        createdAt: new Date('2024-01-20')
      },
      {
        id: '4',
        name: 'MacBook Air M3',
        price: 45000,
        category: ProductCategory.ELECTRONICS,
        description: 'Apple MacBook Air 13" M3 Çip 512GB SSD. 18 saat pil ömrü, Liquid Retina ekran.',
        imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400',
        stock: 12,
        rating: 4.9,
        reviewCount: 67,
        isFeatured: true,
        tags: ['apple', 'laptop', 'tasarım'],
        createdAt: new Date('2024-03-01')
      },
      {
        id: '5',
        name: 'Delonghi Dinamica Plus',
        price: 18000,
        category: ProductCategory.HOME,
        description: 'Delonghi Dinamica Plus Otomatik Kahve Makinesi. Çift boiler sistem, süt köpürtme.',
        imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400',
        stock: 7,
        rating: 4.5,
        reviewCount: 43,
        discount: 25,
        tags: ['kahve', 'mutfak', 'otomatik'],
        createdAt: new Date('2024-01-10')
      },
      {
        id: '6',
        name: 'Manduka Pro Yoga Mat',
        price: 850,
        category: ProductCategory.SPORTS,
        description: 'Manduka Pro Yoga ve Pilates Matı 6mm. Kaymaz yüzey, uzun ömürlü malzeme.',
        imageUrl: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400',
        stock: 30,
        rating: 4.7,
        reviewCount: 201,
        tags: ['yoga', 'pilates', 'spor'],
        createdAt: new Date('2024-02-15')
      },
      {
        id: '7',
        name: 'Sony WH-1000XM5',
        price: 8500,
        category: ProductCategory.ELECTRONICS,
        description: 'Sony WH-1000XM5 Kablosuz Kulaklık. Aktif gürültü engelleme, 30 saat pil.',
        imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
        stock: 18,
        rating: 4.6,
        reviewCount: 312,
        discount: 12,
        isNew: true,
        tags: ['sony', 'kulaklık', 'kablosuz'],
        createdAt: new Date('2024-02-28')
      },
      {
        id: '8',
        name: 'Zara Oversized Blazer',
        price: 1200,
        category: ProductCategory.CLOTHING,
        description: 'Zara Kadın Oversize Blazer Ceket. %100 Polyester, rahat kesim.',
        imageUrl: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400',
        stock: 45,
        rating: 4.2,
        reviewCount: 78,
        tags: ['zara', 'blazer', 'kadın'],
        createdAt: new Date('2024-01-25')
      },
      {
        id: '9',
        name: 'Instant Pot Duo 7-in-1',
        price: 3200,
        category: ProductCategory.HOME,
        description: 'Instant Pot Duo 7-in-1 Çok Fonksiyonlu Tencere. Basınçlı pişirme, slow cooker.',
        imageUrl: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400',
        stock: 22,
        rating: 4.8,
        reviewCount: 145,
        discount: 30,
        isFeatured: true,
        tags: ['instant pot', 'mutfak', 'pişirme'],
        createdAt: new Date('2024-03-05')
      },
      {
        id: '10',
        name: 'Kindle Paperwhite',
        price: 2800,
        category: ProductCategory.BOOKS,
        description: 'Amazon Kindle Paperwhite 11. Nesil. 6.8" ekran, su geçirmez, 8GB.',
        imageUrl: 'https://images.unsplash.com/photo-1481277542470-605612bd2d61?w=400',
        stock: 35,
        rating: 4.5,
        reviewCount: 267,
        tags: ['kindle', 'e-book', 'okuma'],
        createdAt: new Date('2024-01-30')
      }
    ];
  }

  getProducts(): Product[] {
    return this.productsSubject.value;
  }

  getProductById(id: string): Product | undefined {
    return this.productsSubject.value.find(p => p.id === id);
  }

  getFeaturedProducts(): Product[] {
    return this.productsSubject.value.filter(p => p.isFeatured);
  }

  getNewProducts(): Product[] {
    return this.productsSubject.value.filter(p => p.isNew);
  }

  addProduct(product: Product): void {
    const products = [...this.productsSubject.value, product];
    this.storageService.setItem(this.STORAGE_KEY, products);
    this.productsSubject.next(products);
  }

  updateProduct(product: Product): void {
    const products = this.productsSubject.value.map(p => 
      p.id === product.id ? product : p
    );
    this.storageService.setItem(this.STORAGE_KEY, products);
    this.productsSubject.next(products);
  }

  deleteProduct(id: string): void {
    const products = this.productsSubject.value.filter(p => p.id !== id);
    this.storageService.setItem(this.STORAGE_KEY, products);
    this.productsSubject.next(products);
  }

  getCategories(): string[] {
    return Object.values(ProductCategory);
  }

  updateStock(productId: string, newStock: number): void {
    const products = this.productsSubject.value.map(p =>
      p.id === productId ? { ...p, stock: newStock } : p
    );
    this.storageService.setItem(this.STORAGE_KEY, products);
    this.productsSubject.next(products);
  }
}