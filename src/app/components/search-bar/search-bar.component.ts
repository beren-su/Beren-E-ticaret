import { Component, OnInit } from '@angular/core';
import { trigger, state, style, transition, animate } from '@angular/animations';
import { SearchService, SearchFilters } from '../../services/search.service';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-search-bar',
  templateUrl: './search-bar.component.html',
  styleUrls: ['./search-bar.component.scss'],
  animations: [
    trigger('slideDown', [
      transition(':enter', [
        style({ height: '0', opacity: 0 }),
        animate('300ms ease-out', style({ height: '*', opacity: 1 }))
      ]),
      transition(':leave', [
        animate('300ms ease-in', style({ height: '0', opacity: 0 }))
      ])
    ])
  ]
})
export class SearchBarComponent implements OnInit {
  showFilters = false;
  searchTerm = '';
  filters!: SearchFilters;
  categories: string[] = [];
  activeFilterCount = 0;

  constructor(
    private searchService: SearchService,
    private productService: ProductService
  ) { }

  ngOnInit(): void {
    this.categories = this.productService.getCategories();
    
    this.searchService.filters$.subscribe(filters => {
      this.filters = filters;
      this.searchTerm = filters.searchTerm;
      this.calculateActiveFilters();
    });
  }

  onSearchChange(event: any): void {
    const value = event.target.value;
    this.searchTerm = value;
    this.searchService.updateFilters({ searchTerm: value });
  }

  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  updateCategory(category: string): void {
    this.searchService.updateFilters({ category });
  }

  updateMinPrice(event: any): void {
    const value = parseInt(event.target.value) || 0;
    this.searchService.updateFilters({ minPrice: value });
  }

  updateMaxPrice(event: any): void {
    const value = parseInt(event.target.value) || 100000;
    this.searchService.updateFilters({ maxPrice: value });
  }

  updateSort(value: string): void {
    const [sortBy, sortOrder] = value.split('_');
    this.searchService.updateFilters({ 
      sortBy: sortBy as any, 
      sortOrder: sortOrder as any 
    });
  }

  updateStockFilter(inStock: boolean): void {
    this.searchService.updateFilters({ inStock });
  }

  resetFilters(): void {
    this.searchService.resetFilters();
  }

  applyFilters(): void {
    this.showFilters = false;
  }

  private calculateActiveFilters(): void {
    let count = 0;
    
    if (this.filters.searchTerm) count++;
    if (this.filters.category) count++;
    if (this.filters.minPrice > 0) count++;
    if (this.filters.maxPrice < 100000) count++;
    if (this.filters.inStock) count++;
    
    this.activeFilterCount = count;
  }
}