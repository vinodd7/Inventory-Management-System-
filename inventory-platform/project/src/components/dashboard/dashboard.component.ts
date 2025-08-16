import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InventoryService } from '../../services/inventory.service';
import { DashboardStats, StockStatus } from '../../models/product.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dashboard">
      <div class="dashboard-header">
        <h1>Inventory Dashboard</h1>
        <p>Overview of your inventory status and key metrics</p>
      </div>

      <div class="stats-grid grid grid-4">
        <div class="stat-card">
          <div class="stat-value" style="color: #3b82f6;">{{ stats?.totalProducts || 0 }}</div>
          <div class="stat-label">Total Products</div>
        </div>
        <div class="stat-card">
          <div class="stat-value" style="color: #10b981;">\${{ formatCurrency(stats?.totalValue || 0) }}</div>
          <div class="stat-label">Total Inventory Value</div>
        </div>
        <div class="stat-card">
          <div class="stat-value" style="color: #f59e0b;">{{ stats?.lowStockItems || 0 }}</div>
          <div class="stat-label">Low Stock Items</div>
        </div>
        <div class="stat-card">
          <div class="stat-value" style="color: #ef4444;">{{ stats?.outOfStockItems || 0 }}</div>
          <div class="stat-label">Out of Stock</div>
        </div>
      </div>

      <div class="dashboard-content grid grid-2">
        <div class="card">
          <div class="card-header">
            <h3>Recent Stock Movements</h3>
          </div>
          <div class="movements-list">
            <div *ngFor="let movement of stats?.recentMovements" class="movement-item">
              <div class="movement-info">
                <div class="movement-product">{{ movement.productName }}</div>
                <div class="movement-details">
                  <span class="movement-type" [class]="getMovementClass(movement.type)">
                    {{ movement.type }}
                  </span>
                  <span class="movement-quantity">{{ movement.quantity }} units</span>
                  <span class="movement-date">{{ formatDate(movement.createdAt) }}</span>
                </div>
              </div>
            </div>
            <div *ngIf="!stats?.recentMovements?.length" class="no-data">
              No recent stock movements
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3>Top Products by Value</h3>
          </div>
          <div class="products-list">
            <div *ngFor="let product of stats?.topProducts" class="product-item">
              <div class="product-info">
                <div class="product-name">{{ product.name }}</div>
                <div class="product-details">
                  <span class="product-sku">{{ product.sku }}</span>
                  <span class="product-value">\${{ formatCurrency(product.quantity * product.sellingPrice) }}</span>
                  <span class="product-stock" [class]="getStockStatusClass(product)">
                    {{ product.quantity }} in stock
                  </span>
                </div>
              </div>
            </div>
            <div *ngIf="!stats?.topProducts?.length" class="no-data">
              No products available
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard {
      padding: 20px;
    }

    .dashboard-header {
      margin-bottom: 30px;
    }

    .dashboard-header h1 {
      font-size: 2rem;
      font-weight: 700;
      color: #1e293b;
      margin-bottom: 8px;
    }

    .dashboard-header p {
      color: #64748b;
      font-size: 1rem;
    }

    .stats-grid {
      margin-bottom: 30px;
    }

    .dashboard-content {
      gap: 24px;
    }

    .card {
      padding: 24px;
    }

    .card-header {
      margin-bottom: 20px;
      padding-bottom: 12px;
      border-bottom: 1px solid #e2e8f0;
    }

    .card-header h3 {
      font-size: 1.25rem;
      font-weight: 600;
      color: #1e293b;
    }

    .movements-list,
    .products-list {
      max-height: 400px;
      overflow-y: auto;
    }

    .movement-item,
    .product-item {
      padding: 16px;
      border-bottom: 1px solid #f1f5f9;
      transition: background-color 0.2s ease;
    }

    .movement-item:hover,
    .product-item:hover {
      background-color: #f8fafc;
    }

    .movement-item:last-child,
    .product-item:last-child {
      border-bottom: none;
    }

    .movement-product,
    .product-name {
      font-weight: 500;
      color: #1e293b;
      margin-bottom: 8px;
    }

    .movement-details,
    .product-details {
      display: flex;
      gap: 12px;
      align-items: center;
      font-size: 14px;
      color: #64748b;
    }

    .movement-type {
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: 500;
      text-transform: uppercase;
    }

    .movement-type.in {
      background-color: #dcfce7;
      color: #166534;
    }

    .movement-type.out {
      background-color: #fee2e2;
      color: #991b1b;
    }

    .movement-type.adjustment {
      background-color: #fef3c7;
      color: #92400e;
    }

    .product-stock.in-stock {
      color: #059669;
    }

    .product-stock.low-stock {
      color: #d97706;
    }

    .product-stock.out-of-stock {
      color: #dc2626;
    }

    .no-data {
      text-align: center;
      color: #94a3b8;
      padding: 40px;
      font-style: italic;
    }

    @media (max-width: 768px) {
      .dashboard {
        padding: 15px;
      }

      .stats-grid {
        grid-template-columns: repeat(2, 1fr);
      }

      .dashboard-content {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  stats: DashboardStats | null = null;

  constructor(private inventoryService: InventoryService) {}

  ngOnInit(): void {
    this.loadDashboardStats();
  }

  loadDashboardStats(): void {
    this.inventoryService.getDashboardStats().subscribe(stats => {
      this.stats = stats;
    });
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getMovementClass(type: string): string {
    return type.toLowerCase();
  }

  getStockStatusClass(product: any): string {
    const status = this.inventoryService.getProductStockStatus(product);
    switch (status) {
      case StockStatus.IN_STOCK:
        return 'in-stock';
      case StockStatus.LOW_STOCK:
        return 'low-stock';
      case StockStatus.OUT_OF_STOCK:
        return 'out-of-stock';
      default:
        return '';
    }
  }
}