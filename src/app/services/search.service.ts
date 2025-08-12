import { Injectable } from '@angular/core';
import { BehaviorSubject, combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Product } from '../models/product.model';
import { ProductService } from './product.service';

export interface SearchFilters {
  searchTerm: string;
  category: string;
  minPrice: number;
  maxPrice: number;
  inStock: boolean;
  sortBy: 'name' | 'price' | 'stock' | 'newest';
  sortOrder: 'asc' | 'desc';
}

@Injectable({
  providedIn: 'root'
})
export class SearchService {
  private filtersSubject = new BehaviorSubject<SearchFilters>({
    searchTerm: '',
    category: '',
    minPrice: 0,
    maxPrice: 100000,
    inStock: false,
    sortBy: 'newest',
    sortOrder: 'desc'
  });

  public filters$ = this.filtersSubject.asObservable();

  constructor(private productService: ProductService) { }

  getFilteredProducts(): Observable<Product[]> {
    return combineLatest([
      this.productService.products$,
      this.filters$
    ]).pipe(
      map(([products, filters]) => {
        let filtered = [...products];

        // Search term filter
        if (filters.searchTerm) {
          const term = filters.searchTerm.toLowerCase();
          filtered = filtered.filter(p => 
            p.name.toLowerCase().includes(term) ||
            p.description.toLowerCase().includes(term) ||
            p.category.toLowerCase().includes(term)
          );
        }

        // Category filter
        if (filters.category) {
          filtered = filtered.filter(p => p.category === filters.category);
        }

        // Price range filter
        filtered = filtered.filter(p => 
          p.price >= filters.minPrice && p.price <= filters.maxPrice
        );

        // Stock filter
        if (filters.inStock) {
          filtered = filtered.filter(p => p.stock > 0);
        }

        // Sorting
        filtered.sort((a, b) => {
          let comparison = 0;
          
          switch (filters.sortBy) {
            case 'name':
              comparison = a.name.localeCompare(b.name);
              break;
            case 'price':
              comparison = a.price - b.price;
              break;
            case 'stock':
              comparison = a.stock - b.stock;
              break;
            case 'newest':
              comparison = (a.createdAt?.getTime() || 0) - (b.createdAt?.getTime() || 0);
              break;
          }

          return filters.sortOrder === 'desc' ? -comparison : comparison;
        });

        return filtered;
      })
    );
  }

  updateFilters(filters: Partial<SearchFilters>): void {
    const currentFilters = this.filtersSubject.value;
    this.filtersSubject.next({ ...currentFilters, ...filters });
  }

  resetFilters(): void {
    this.filtersSubject.next({
      searchTerm: '',
      category: '',
      minPrice: 0,
      maxPrice: 100000,
      inStock: false,
      sortBy: 'newest',
      sortOrder: 'desc'
    });
  }

  getCurrentFilters(): SearchFilters {
    return this.filtersSubject.value;
  }
}