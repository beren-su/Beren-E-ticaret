import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Product, ProductCategory } from '../../models/product.model';
import { Order, OrderStatus } from '../../models/order.model';
import { ProductService } from '../../services/product.service';
import { OrderService } from '../../services/order.service';
import { ConfirmDialogService } from '../../services/confirm-dialog.service';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.scss']
})
export class AdminComponent implements OnInit {
  products: Product[] = [];
  orders: Order[] = [];
  categories: string[] = [];
  
  productColumns: string[] = ['image', 'name', 'category', 'price', 'stock', 'actions'];
  orderColumns: string[] = ['id', 'customer', 'date', 'total', 'status', 'actions'];
  
  showProductDialog = false;
  isEditMode = false;
  productForm!: FormGroup;
  editingProduct: Product | null = null;

  constructor(
    private productService: ProductService,
    private orderService: OrderService,
    private confirmDialogService: ConfirmDialogService,
    private fb: FormBuilder,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.initializeForm();
    this.loadData();
  }

  initializeForm(): void {
    this.productForm = this.fb.group({
      name: ['', Validators.required],
      category: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0)]],
      stock: [0, [Validators.required, Validators.min(0)]],
      description: ['', Validators.required],
      imageUrl: ['', Validators.required]
    });
  }

  loadData(): void {
    this.loadProducts();
    this.loadOrders();
    this.loadCategories();
  }

  loadProducts(): void {
    this.productService.products$.subscribe(products => {
      this.products = products;
    });
  }

  loadOrders(): void {
    this.orderService.orders$.subscribe(orders => {
      this.orders = orders.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    });
  }

  loadCategories(): void {
    this.categories = this.productService.getCategories();
  }

  openProductDialog(): void {
    this.isEditMode = false;
    this.editingProduct = null;
    this.productForm.reset();
    this.showProductDialog = true;
  }

  editProduct(product: Product): void {
    this.isEditMode = true;
    this.editingProduct = product;
    this.productForm.patchValue(product);
    this.showProductDialog = true;
  }

  closeProductDialog(): void {
    this.showProductDialog = false;
    this.productForm.reset();
    this.editingProduct = null;
  }

  saveProduct(): void {
    if (this.productForm.valid) {
      const formValue = this.productForm.value;
      
      if (this.isEditMode && this.editingProduct) {
        const updatedProduct: Product = {
          ...this.editingProduct,
          ...formValue
        };
        
        this.confirmDialogService.confirm({
          title: 'Ürünü Güncelle',
          message: 'Bu ürünü güncellemek istediğinizden emin misiniz?',
          confirmText: 'Güncelle',
          cancelText: 'İptal'
        }).subscribe(result => {
          if (result) {
            this.productService.updateProduct(updatedProduct);
            this.closeProductDialog();
            this.snackBar.open('Ürün başarıyla güncellendi!', 'Kapat', { duration: 3000 });
          }
        });
      } else {
        const newProduct: Product = {
          id: this.generateProductId(),
          ...formValue,
          createdAt: new Date()
        };
        
        this.productService.addProduct(newProduct);
        this.closeProductDialog();
        this.snackBar.open('Ürün başarıyla eklendi!', 'Kapat', { duration: 3000 });
      }
    }
  }

  deleteProduct(product: Product): void {
    this.confirmDialogService.confirm({
      title: 'Ürünü Sil',
      message: `${product.name} ürününü silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.`,
      confirmText: 'Sil',
      cancelText: 'İptal'
    }).subscribe(result => {
      if (result) {
        this.productService.deleteProduct(product.id);
        this.snackBar.open('Ürün başarıyla silindi!', 'Kapat', { duration: 3000 });
      }
    });
  }

  updateOrderStatus(order: Order, newStatus: OrderStatus): void {
    if (order.status !== newStatus) {
      this.confirmDialogService.confirm({
        title: 'Sipariş Durumunu Güncelle',
        message: `${order.id} numaralı siparişin durumunu "${newStatus}" olarak güncellemek istediğinizden emin misiniz?`,
        confirmText: 'Güncelle',
        cancelText: 'İptal'
      }).subscribe(result => {
        if (result) {
          this.orderService.updateOrderStatus(order.id, newStatus);
          this.snackBar.open('Sipariş durumu güncellendi!', 'Kapat', { duration: 3000 });
        }
      });
    }
  }

  viewOrderDetails(order: Order): void {
    // This could open a detailed view modal or navigate to a detail page
    this.snackBar.open(`Sipariş detayları: ${order.id}`, 'Kapat', { duration: 3000 });
  }

  private generateProductId(): string {
    return 'PRD-' + Date.now().toString();
  }
}