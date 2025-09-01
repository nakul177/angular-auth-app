import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product.model';

type SortOrder = 'asc' | 'desc';

@Component({
  selector: 'app-products',
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.scss']
})
export class ProductsComponent implements OnInit, OnDestroy {
  products: Product[] = [];
  sortedProducts: Product[] = [];
  isLoading = true;
  sortOrder: SortOrder = 'asc';
  private destroy$ = new Subject<void>();

  constructor(private productService: ProductService) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadProducts(): void {
    this.productService.getProducts()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.products = response.products;
          this.sortedProducts = [...this.products];
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Failed to load products:', error);
          this.isLoading = false;
        }
      });
  }

  sortByPrice(): void {
    this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';

    this.sortedProducts = [...this.sortedProducts].sort((a, b) => {
      return this.sortOrder === 'asc' ? a.price - b.price : b.price - a.price;
    });
  }

  getSortButtonText(): string {
    return `Sort by Price (${this.sortOrder === 'asc' ? 'Low to High' : 'High to Low'})`;
  }

  trackByProductId(index: number, product: Product): number {
    return product.id;
  }

  getDiscountedPrice(product: Product): number {
    return product.price * (1 - product.discountPercentage / 100);
  }

  formatPrice(price: number): string {
    return price.toFixed(2);
  }
}
