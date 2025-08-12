export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  description: string;
  imageUrl: string;
  stock: number;
  createdAt?: Date;
  rating?: number; // EKLENDI
  reviewCount?: number; // EKLENDI
  tags?: string[]; // EKLENDI
  discount?: number; // EKLENDI
  isNew?: boolean; // EKLENDI
  isFeatured?: boolean; // EKLENDI
}

export interface ProductReview {
  id: string;
  productId: string;
  userName: string;
  rating: number;
  comment: string;
  date: Date;
}

export enum ProductCategory {
  ELECTRONICS = 'Elektronik',
  CLOTHING = 'Giyim',
  HOME = 'Ev & Yaşam',
  BOOKS = 'Kitap',
  SPORTS = 'Spor',
  BEAUTY = 'Kozmetik'
}