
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

  categories: string[] = [];

  searchTerm = '';
  selectedCategory = 'all';
  sortOption = 'default';

  // Configuración de paginación
  currentPage = 1;
  pageSize = 8;

  loading = true;
  error = false;

  selectedProduct: Product | null = null;

  // Productos que se muestran en la página actual
  get paginatedProducts(): Product[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;

    return this.filteredProducts.slice(
      startIndex,
      startIndex + this.pageSize
    );
  }

  // Cantidad total de páginas
  get totalPages(): number {
    return Math.ceil(this.filteredProducts.length / this.pageSize);
  }

  // Números de página
  get pages(): number[] {
    return Array.from(
      { length: this.totalPages },
      (_, index) => index + 1
    );
  }

  constructor() {
    afterNextRender(() => {
      this.productService.getProducts().subscribe({
        next: (response) => {
          this.products = response.products;

          this.categories = [
            ...new Set(response.products.map(product => product.category))
          ].sort();

          this.loading = false;

          this.applyFilters();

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
    this.applyFilters();
  }

  applyFilters(): void {
    const search = this.searchTerm.toLowerCase().trim();

    let results = this.products.filter(product => {
      const matchesSearch = product.title.toLowerCase().includes(search);

      const matchesCategory =
        this.selectedCategory === 'all' ||
        product.category === this.selectedCategory;

      return matchesSearch && matchesCategory;
    });

    switch (this.sortOption) {
      case 'price-high':
        results.sort((a, b) => b.price - a.price);
        break;

      case 'price-low':
        results.sort((a, b) => a.price - b.price);
        break;

      case 'name':
        results.sort((a, b) => a.title.localeCompare(b.title));
        break;
    }

    this.filteredProducts = results;

    // Volver a la primera página al aplicar filtros
    this.currentPage = 1;
  }

  // Cambiar de página
  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  // Página anterior
  previousPage(): void {
    this.goToPage(this.currentPage - 1);
  }

  // Página siguiente
  nextPage(): void {
    this.goToPage(this.currentPage + 1);
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.selectedCategory = 'all';
    this.sortOption = 'default';

    this.applyFilters();
  }

  openProduct(product: Product): void {
    this.selectedProduct = product;
  }

  closeProduct(): void {
    this.selectedProduct = null;
  }
}
