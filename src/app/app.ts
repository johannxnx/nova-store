
import {
  Component,
  afterNextRender,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService, Product } from './services/product';

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

  private productService = inject(ProductService);
  private changeDetector = inject(ChangeDetectorRef);

  products: Product[] = [];
  filteredProducts: Product[] = [];

  searchTerm = '';

  loading = true;
  error = false;

  selectedProduct: Product | null = null;

  constructor() {
    afterNextRender(() => {
      this.productService.getProducts().subscribe({
        next: (response) => {
          this.products = response.products;
          this.filteredProducts = response.products;
          this.loading = false;

          this.changeDetector.detectChanges();

          console.log('Productos recibidos:', this.products.length);
        },
        error: (err) => {
          console.error('Error al obtener productos:', err);

          this.error = true;
          this.loading = false;

          this.changeDetector.detectChanges();
        }
      });
    });
  }

  searchProducts(): void {
    const search = this.searchTerm.toLowerCase().trim();

    this.filteredProducts = this.products.filter(product =>
      product.title.toLowerCase().includes(search)
    );
  }

  openProduct(product: Product): void {
    this.selectedProduct = product;
  }

  closeProduct(): void {
    this.selectedProduct = null;
  }
}
