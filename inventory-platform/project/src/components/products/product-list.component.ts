import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InventoryService } from '../../services/inventory.service';
import { Product, StockStatus } from '../../models/product.model';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="product-list">
      <div class="list-header">
        <div class="header-content">
          <h1>Product Management</h1>
          <button class="btn btn-primary" (click)="showAddModal = true">
            + Add Product
          </button>
        </div>
        
        <div class="search-filters">
          <input
            type="text"
            class="search-box"
            placeholder="Search products..."
            [(ngModel)]="searchTerm"
            (input)="filterProducts()"
          />
          <select class="form-input" [(ngModel)]="selectedCategory" (change)="filterProducts()" style="max-width: 200px;">
            <option value="">All Categories</option>
            <option *ngFor="let category of categories" [value]="category.name">{{ category.name }}</option>
          </select>
          <select class="form-input" [(ngModel)]="selectedStatus" (change)="filterProducts()" style="max-width: 200px;">
            <option value="">All Status</option>
            <option value="IN_STOCK">In Stock</option>
            <option value="LOW_STOCK">Low Stock</option>
            <option value="OUT_OF_STOCK">Out of Stock</option>
          </select>
        </div>
      </div>

      <div class="card">
        <table class="table">
          <thead>
            <tr>
              <th>Product</th>
              <th>SKU</th>
              <th>Category</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Price</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let product of filteredProducts">
              <td>
                <div class="product-cell">
                  <div class="product-name">{{ product.name }}</div>
                  <div class="product-description">{{ product.description }}</div>
                </div>
              </td>
              <td>{{ product.sku }}</td>
              <td>{{ product.category }}</td>
              <td>
                <div class="stock-cell">
                  <div class="stock-quantity">{{ product.quantity }}</div>
                  <div class="stock-info">Min: {{ product.minStockLevel }} | Reorder: {{ product.reorderPoint }}</div>
                </div>
              </td>
              <td>
                <span class="status-badge" [class]="getStatusClass(product)">
                  {{ getStatusText(product) }}
                </span>
              </td>
              <td>\${{ product.sellingPrice.toFixed(2) }}</td>
              <td>
                <div class="action-buttons">
                  <button class="btn btn-sm" (click)="editProduct(product)" style="background: #f3f4f6; color: #374151; padding: 6px 12px; font-size: 12px;">
                    Edit
                  </button>
                  <button class="btn btn-sm" (click)="updateStock(product)" style="background: #dbeafe; color: #1d4ed8; padding: 6px 12px; font-size: 12px;">
                    Stock
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
        
        <div *ngIf="filteredProducts.length === 0" class="no-data">
          <p>No products found matching your criteria</p>
        </div>
      </div>
    </div>

    <!-- Add/Edit Product Modal -->
    <div *ngIf="showAddModal || showEditModal" class="modal-overlay" (click)="closeModals()">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>{{ showAddModal ? 'Add New Product' : 'Edit Product' }}</h3>
          <button class="close-btn" (click)="closeModals()">&times;</button>
        </div>
        <div class="modal-content">
          <form (ngSubmit)="saveProduct()">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Product Name</label>
                <input type="text" class="form-input" [(ngModel)]="currentProduct.name" name="name" required>
              </div>
              <div class="form-group">
                <label class="form-label">SKU</label>
                <input type="text" class="form-input" [(ngModel)]="currentProduct.sku" name="sku" required>
              </div>
            </div>
            
            <div class="form-group">
              <label class="form-label">Description</label>
              <textarea class="form-input" [(ngModel)]="currentProduct.description" name="description" rows="3"></textarea>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Category</label>
                <select class="form-input" [(ngModel)]="currentProduct.category" name="category" required>
                  <option value="">Select Category</option>
                  <option *ngFor="let category of categories" [value]="category.name">{{ category.name }}</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Supplier</label>
                <select class="form-input" [(ngModel)]="currentProduct.supplier" name="supplier" required>
                  <option value="">Select Supplier</option>
                  <option *ngFor="let supplier of suppliers" [value]="supplier.name">{{ supplier.name }}</option>
                </select>
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Purchase Price</label>
                <input type="number" step="0.01" class="form-input" [(ngModel)]="currentProduct.purchasePrice" name="purchasePrice" required>
              </div>
              <div class="form-group">
                <label class="form-label">Selling Price</label>
                <input type="number" step="0.01" class="form-input" [(ngModel)]="currentProduct.sellingPrice" name="sellingPrice" required>
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Current Stock</label>
                <input type="number" class="form-input" [(ngModel)]="currentProduct.quantity" name="quantity" required>
              </div>
              <div class="form-group">
                <label class="form-label">Location</label>
                <input type="text" class="form-input" [(ngModel)]="currentProduct.location" name="location" placeholder="e.g., A-01-01">
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Min Stock Level</label>
                <input type="number" class="form-input" [(ngModel)]="currentProduct.minStockLevel" name="minStockLevel" required>
              </div>
              <div class="form-group">
                <label class="form-label">Reorder Point</label>
                <input type="number" class="form-input" [(ngModel)]="currentProduct.reorderPoint" name="reorderPoint" required>
              </div>
            </div>
            
            <div class="modal-actions">
              <button type="button" class="btn" (click)="closeModals()" style="background: #f3f4f6; color: #374151;">
                Cancel
              </button>
              <button type="submit" class="btn btn-primary">
                {{ showAddModal ? 'Add Product' : 'Update Product' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Stock Update Modal -->
    <div *ngIf="showStockModal" class="modal-overlay" (click)="closeModals()">
      <div class="modal" (click)="$event.stopPropagation()" style="max-width: 500px;">
        <div class="modal-header">
          <h3>Update Stock - {{ selectedProduct?.name }}</h3>
          <button class="close-btn" (click)="closeModals()">&times;</button>
        </div>
        <div class="modal-content">
          <div class="current-stock">
            <p>Current Stock: <strong>{{ selectedProduct?.quantity }} units</strong></p>
          </div>
          
          <form (ngSubmit)="saveStockUpdate()">
            <div class="form-group">
              <label class="form-label">New Stock Quantity</label>
              <input type="number" class="form-input" [(ngModel)]="newStockQuantity" name="newStockQuantity" required>
            </div>
            
            <div class="form-group">
              <label class="form-label">Reason</label>
              <select class="form-input" [(ngModel)]="stockReason" name="stockReason" required>
                <option value="">Select reason</option>
                <option value="Purchase received">Purchase received</option>
                <option value="Sale/Issue">Sale/Issue</option>
                <option value="Stock adjustment">Stock adjustment</option>
                <option value="Damaged goods">Damaged goods</option>
                <option value="Return">Return</option>
                <option value="Transfer">Transfer</option>
                <option value="Physical count">Physical count</option>
              </select>
            </div>
            
            <div class="form-group">
              <label class="form-label">Additional Notes</label>
              <textarea class="form-input" [(ngModel)]="stockNotes" name="stockNotes" rows="3" placeholder="Optional additional information"></textarea>
            </div>
            
            <div class="modal-actions">
              <button type="button" class="btn" (click)="closeModals()" style="background: #f3f4f6; color: #374151;">
                Cancel
              </button>
              <button type="submit" class="btn btn-primary">
                Update Stock
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .product-list {
      padding: 20px;
    }

    .list-header {
      margin-bottom: 24px;
    }

    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    .header-content h1 {
      font-size: 1.875rem;
      font-weight: 700;
      color: #1e293b;
    }

    .search-filters {
      display: flex;
      gap: 16px;
      align-items: center;
    }

    .search-filters .search-box,
    .search-filters .form-input {
      margin-bottom: 0;
    }

    .product-cell {
      max-width: 200px;
    }

    .product-name {
      font-weight: 500;
      color: #1e293b;
      margin-bottom: 4px;
    }

    .product-description {
      font-size: 13px;
      color: #64748b;
      line-height: 1.4;
    }

    .stock-cell {
      text-align: center;
    }

    .stock-quantity {
      font-weight: 600;
      font-size: 16px;
      color: #1e293b;
    }

    .stock-info {
      font-size: 12px;
      color: #64748b;
      margin-top: 2px;
    }

    .action-buttons {
      display: flex;
      gap: 8px;
    }

    .btn-sm {
      padding: 6px 12px;
      font-size: 12px;
      border-radius: 6px;
    }

    .no-data {
      text-align: center;
      padding: 60px 20px;
      color: #64748b;
    }

    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal {
      background: white;
      border-radius: 12px;
      max-width: 800px;
      width: 90%;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 24px;
      border-bottom: 1px solid #e2e8f0;
    }

    .modal-header h3 {
      font-size: 1.25rem;
      font-weight: 600;
      color: #1e293b;
    }

    .close-btn {
      background: none;
      border: none;
      font-size: 24px;
      color: #64748b;
      cursor: pointer;
      padding: 0;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 6px;
      transition: all 0.2s ease;
    }

    .close-btn:hover {
      background: #f1f5f9;
      color: #1e293b;
    }

    .modal-content {
      padding: 24px;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }

    .modal-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
      margin-top: 24px;
      padding-top: 24px;
      border-top: 1px solid #e2e8f0;
    }

    .current-stock {
      background: #f8fafc;
      padding: 16px;
      border-radius: 8px;
      margin-bottom: 24px;
      text-align: center;
    }

    .current-stock p {
      margin: 0;
      font-size: 16px;
      color: #475569;
    }

    @media (max-width: 768px) {
      .search-filters {
        flex-direction: column;
        align-items: stretch;
      }

      .header-content {
        flex-direction: column;
        align-items: stretch;
        gap: 16px;
      }

      .action-buttons {
        flex-direction: column;
      }

      .form-row {
        grid-template-columns: 1fr;
      }

      .modal {
        width: 95%;
        max-height: 95vh;
      }

      .modal-header,
      .modal-content {
        padding: 16px;
      }
    }
  `]
})
export class ProductListComponent implements OnInit {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  categories: any[] = [];
  suppliers: any[] = [];
  
  searchTerm = '';
  selectedCategory = '';
  selectedStatus = '';
  
  showAddModal = false;
  showEditModal = false;
  showStockModal = false;
  
  currentProduct: any = this.getEmptyProduct();
  selectedProduct: Product | null = null;
  newStockQuantity = 0;
  stockReason = '';
  stockNotes = '';

  constructor(private inventoryService: InventoryService) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.inventoryService.getProducts().subscribe(products => {
      this.products = products;
      this.filterProducts();
    });

    this.inventoryService.getCategories().subscribe(categories => {
      this.categories = categories;
    });

    this.inventoryService.getSuppliers().subscribe(suppliers => {
      this.suppliers = suppliers;
    });
  }

  filterProducts(): void {
    let filtered = this.products;

    if (this.searchTerm) {
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        p.sku.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        p.description.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    }

    if (this.selectedCategory) {
      filtered = filtered.filter(p => p.category === this.selectedCategory);
    }

    if (this.selectedStatus) {
      filtered = filtered.filter(p => {
        const status = this.inventoryService.getProductStockStatus(p);
        return status === this.selectedStatus;
      });
    }

    this.filteredProducts = filtered;
  }

  editProduct(product: Product): void {
    this.currentProduct = { ...product };
    this.showEditModal = true;
  }

  updateStock(product: Product): void {
    this.selectedProduct = product;
    this.newStockQuantity = product.quantity;
    this.stockReason = '';
    this.stockNotes = '';
    this.showStockModal = true;
  }

  saveProduct(): void {
    if (this.showAddModal) {
      this.inventoryService.addProduct(this.currentProduct).subscribe(() => {
        this.closeModals();
        this.loadData();
      });
    } else if (this.showEditModal) {
      this.inventoryService.updateProduct(this.currentProduct.id, this.currentProduct).subscribe(() => {
        this.closeModals();
        this.loadData();
      });
    }
  }

  saveStockUpdate(): void {
    if (this.selectedProduct && this.stockReason) {
      const reason = this.stockNotes ? `${this.stockReason} - ${this.stockNotes}` : this.stockReason;
      
      this.inventoryService.updateStock(
        this.selectedProduct.id,
        this.newStockQuantity,
        reason
      ).subscribe(() => {
        this.closeModals();
        this.loadData();
      });
    }
  }

  closeModals(): void {
    this.showAddModal = false;
    this.showEditModal = false;
    this.showStockModal = false;
    this.currentProduct = this.getEmptyProduct();
    this.selectedProduct = null;
  }

  getEmptyProduct(): any {
    return {
      name: '',
      sku: '',
      description: '',
      category: '',
      supplier: '',
      purchasePrice: 0,
      sellingPrice: 0,
      quantity: 0,
      minStockLevel: 0,
      maxStockLevel: 100,
      reorderPoint: 0,
      location: '',
      isActive: true
    };
  }

  getStatusClass(product: Product): string {
    const status = this.inventoryService.getProductStockStatus(product);
    switch (status) {
      case StockStatus.IN_STOCK:
        return 'status-in-stock';
      case StockStatus.LOW_STOCK:
        return 'status-low-stock';
      case StockStatus.OUT_OF_STOCK:
        return 'status-out-of-stock';
      default:
        return '';
    }
  }

  getStatusText(product: Product): string {
    const status = this.inventoryService.getProductStockStatus(product);
    switch (status) {
      case StockStatus.IN_STOCK:
        return 'In Stock';
      case StockStatus.LOW_STOCK:
        return 'Low Stock';
      case StockStatus.OUT_OF_STOCK:
        return 'Out of Stock';
      default:
        return 'Unknown';
    }
  }
}