import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InventoryService } from '../../services/inventory.service';
import { Product, StockMovement, StockStatus } from '../../models/product.model';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="reports">
      <div class="reports-header">
        <h1>Inventory Reports</h1>
        <p>Analytics and insights for your inventory management</p>
      </div>

      <div class="report-cards grid grid-3">
        <div class="card report-card">
          <h3>Stock Status Summary</h3>
          <div class="stock-summary">
            <div class="summary-item">
              <span class="summary-label">In Stock:</span>
              <span class="summary-value in-stock">{{ stockSummary.inStock }}</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Low Stock:</span>
              <span class="summary-value low-stock">{{ stockSummary.lowStock }}</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Out of Stock:</span>
              <span class="summary-value out-of-stock">{{ stockSummary.outOfStock }}</span>
            </div>
          </div>
        </div>

        <div class="card report-card">
          <h3>Inventory Value</h3>
          <div class="value-summary">
            <div class="value-item">
              <div class="value-amount">\${{ formatCurrency(totalValue.purchase) }}</div>
              <div class="value-label">Purchase Value</div>
            </div>
            <div class="value-item">
              <div class="value-amount">\${{ formatCurrency(totalValue.selling) }}</div>
              <div class="value-label">Selling Value</div>
            </div>
            <div class="value-item">
              <div class="value-amount profit" [class.positive]="totalValue.profit > 0">\${{ formatCurrency(totalValue.profit) }}</div>
              <div class="value-label">Potential Profit</div>
            </div>
          </div>
        </div>

        <div class="card report-card">
          <h3>Category Distribution</h3>
          <div class="category-chart">
            <div *ngFor="let item of categoryData" class="category-item">
              <div class="category-bar">
                <div class="category-fill" [style.width.%]="item.percentage"></div>
              </div>
              <div class="category-info">
                <span class="category-name">{{ item.category }}</span>
                <span class="category-count">{{ item.count }} items</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="detailed-reports grid grid-2">
        <div class="card">
          <div class="card-header">
            <h3>Low Stock Alert</h3>
          </div>
          <div class="alert-list">
            <div *ngFor="let product of lowStockProducts" class="alert-item">
              <div class="alert-info">
                <div class="alert-product">{{ product.name }}</div>
                <div class="alert-details">
                  <span class="alert-sku">{{ product.sku }}</span>
                  <span class="alert-stock">{{ product.quantity }} remaining</span>
                  <span class="alert-reorder">Reorder at: {{ product.reorderPoint }}</span>
                </div>
              </div>
              <div class="alert-urgency" [class]="getUrgencyClass(product)">
                {{ getUrgencyText(product) }}
              </div>
            </div>
            <div *ngIf="lowStockProducts.length === 0" class="no-data">
              All products are well stocked! 🎉
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3>Recent Stock Movements</h3>
          </div>
          <div class="movements-timeline">
            <div *ngFor="let movement of recentMovements" class="movement-timeline-item">
              <div class="movement-marker" [class]="movement.type.toLowerCase()"></div>
              <div class="movement-content">
                <div class="movement-header">
                  <span class="movement-product">{{ movement.productName }}</span>
                  <span class="movement-time">{{ formatDate(movement.createdAt) }}</span>
                </div>
                <div class="movement-details">
                  <span class="movement-type" [class]="movement.type.toLowerCase()">{{ movement.type }}</span>
                  <span class="movement-quantity">{{ movement.quantity }} units</span>
                  <span class="movement-change">
                    {{ movement.previousQuantity }} → {{ movement.newQuantity }}
                  </span>
                </div>
                <div class="movement-reason">{{ movement.reason }}</div>
              </div>
            </div>
            <div *ngIf="recentMovements.length === 0" class="no-data">
              No recent stock movements
            </div>
          </div>
        </div>
      </div>

      <div class="detailed-tables">
        <div class="card">
          <div class="card-header">
            <h3>Inventory Valuation Report</h3>
          </div>
          <table class="table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Stock</th>
                <th>Purchase Price</th>
                <th>Selling Price</th>
                <th>Purchase Value</th>
                <th>Selling Value</th>
                <th>Potential Profit</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let product of products">
                <td>
                  <div class="product-cell">
                    <div class="product-name">{{ product.name }}</div>
                    <div class="product-sku">{{ product.sku }}</div>
                  </div>
                </td>
                <td>{{ product.category }}</td>
                <td>{{ product.quantity }}</td>
                <td>\${{ product.purchasePrice.toFixed(2) }}</td>
                <td>\${{ product.sellingPrice.toFixed(2) }}</td>
                <td>\${{ (product.quantity * product.purchasePrice).toFixed(2) }}</td>
                <td>\${{ (product.quantity * product.sellingPrice).toFixed(2) }}</td>
                <td class="profit-cell" [class.positive]="getProductProfit(product) > 0" [class.negative]="getProductProfit(product) < 0">
                  \${{ getProductProfit(product).toFixed(2) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .reports {
      padding: 20px;
    }

    .reports-header {
      margin-bottom: 30px;
    }

    .reports-header h1 {
      font-size: 2rem;
      font-weight: 700;
      color: #1e293b;
      margin-bottom: 8px;
    }

    .reports-header p {
      color: #64748b;
      font-size: 1rem;
    }

    .report-cards {
      margin-bottom: 30px;
    }

    .report-card {
      padding: 24px;
    }

    .report-card h3 {
      font-size: 1.125rem;
      font-weight: 600;
      color: #1e293b;
      margin-bottom: 20px;
    }

    .stock-summary {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .summary-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .summary-label {
      font-weight: 500;
      color: #475569;
    }

    .summary-value {
      font-size: 1.25rem;
      font-weight: 600;
      padding: 4px 12px;
      border-radius: 20px;
    }

    .summary-value.in-stock {
      background-color: #dcfce7;
      color: #166534;
    }

    .summary-value.low-stock {
      background-color: #fef3c7;
      color: #92400e;
    }

    .summary-value.out-of-stock {
      background-color: #fee2e2;
      color: #991b1b;
    }

    .value-summary {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .value-item {
      text-align: center;
    }

    .value-amount {
      font-size: 1.5rem;
      font-weight: 700;
      color: #1e293b;
      margin-bottom: 4px;
    }

    .value-amount.profit.positive {
      color: #059669;
    }

    .value-amount.profit:not(.positive) {
      color: #dc2626;
    }

    .value-label {
      font-size: 14px;
      color: #64748b;
      font-weight: 500;
    }

    .category-chart {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .category-item {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .category-bar {
      flex: 1;
      height: 8px;
      background-color: #f1f5f9;
      border-radius: 4px;
      overflow: hidden;
    }

    .category-fill {
      height: 100%;
      background: linear-gradient(90deg, #3b82f6, #1d4ed8);
      border-radius: 4px;
      transition: width 0.3s ease;
    }

    .category-info {
      display: flex;
      flex-direction: column;
      min-width: 100px;
      font-size: 13px;
    }

    .category-name {
      font-weight: 500;
      color: #1e293b;
    }

    .category-count {
      color: #64748b;
    }

    .detailed-reports {
      margin-bottom: 30px;
    }

    .card-header {
      padding-bottom: 16px;
      border-bottom: 1px solid #e2e8f0;
      margin-bottom: 20px;
    }

    .card-header h3 {
      font-size: 1.25rem;
      font-weight: 600;
      color: #1e293b;
    }

    .alert-list {
      max-height: 400px;
      overflow-y: auto;
    }

    .alert-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px;
      border-bottom: 1px solid #f1f5f9;
      transition: background-color 0.2s ease;
    }

    .alert-item:hover {
      background-color: #f8fafc;
    }

    .alert-item:last-child {
      border-bottom: none;
    }

    .alert-product {
      font-weight: 500;
      color: #1e293b;
      margin-bottom: 8px;
    }

    .alert-details {
      display: flex;
      gap: 12px;
      font-size: 13px;
      color: #64748b;
    }

    .alert-urgency {
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 500;
      text-transform: uppercase;
    }

    .alert-urgency.critical {
      background-color: #fee2e2;
      color: #991b1b;
    }

    .alert-urgency.warning {
      background-color: #fef3c7;
      color: #92400e;
    }

    .movements-timeline {
      max-height: 400px;
      overflow-y: auto;
    }

    .movement-timeline-item {
      display: flex;
      gap: 16px;
      padding: 16px;
      border-bottom: 1px solid #f1f5f9;
    }

    .movement-timeline-item:last-child {
      border-bottom: none;
    }

    .movement-marker {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      margin-top: 4px;
      flex-shrink: 0;
    }

    .movement-marker.in {
      background-color: #10b981;
    }

    .movement-marker.out {
      background-color: #ef4444;
    }

    .movement-marker.adjustment {
      background-color: #f59e0b;
    }

    .movement-content {
      flex: 1;
    }

    .movement-header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 8px;
    }

    .movement-product {
      font-weight: 500;
      color: #1e293b;
    }

    .movement-time {
      font-size: 13px;
      color: #64748b;
    }

    .movement-details {
      display: flex;
      gap: 12px;
      margin-bottom: 4px;
      font-size: 13px;
    }

    .movement-type {
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 11px;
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

    .movement-quantity {
      color: #475569;
    }

    .movement-change {
      color: #64748b;
    }

    .movement-reason {
      font-size: 13px;
      color: #64748b;
      font-style: italic;
    }

    .profit-cell.positive {
      color: #059669;
      font-weight: 500;
    }

    .profit-cell.negative {
      color: #dc2626;
      font-weight: 500;
    }

    .no-data {
      text-align: center;
      padding: 40px;
      color: #94a3b8;
      font-style: italic;
    }

    @media (max-width: 768px) {
      .reports {
        padding: 15px;
      }

      .report-cards {
        grid-template-columns: 1fr;
      }

      .detailed-reports {
        grid-template-columns: 1fr;
      }

      .alert-item,
      .movement-timeline-item {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
      }

      .movement-header {
        flex-direction: column;
        gap: 4px;
      }
    }
  `]
})
export class ReportsComponent implements OnInit {
  products: Product[] = [];
  recentMovements: StockMovement[] = [];
  stockSummary = { inStock: 0, lowStock: 0, outOfStock: 0 };
  totalValue = { purchase: 0, selling: 0, profit: 0 };
  categoryData: any[] = [];
  lowStockProducts: Product[] = [];

  constructor(private inventoryService: InventoryService) {}

  ngOnInit(): void {
    this.loadReportData();
  }

  loadReportData(): void {
    this.inventoryService.getProducts().subscribe(products => {
      this.products = products;
      this.calculateStockSummary();
      this.calculateTotalValue();
      this.calculateCategoryData();
      this.identifyLowStockProducts();
    });

    this.inventoryService.getStockMovements().subscribe(movements => {
      this.recentMovements = movements.slice(0, 20);
    });
  }

  calculateStockSummary(): void {
    this.stockSummary = { inStock: 0, lowStock: 0, outOfStock: 0 };

    this.products.forEach(product => {
      const status = this.inventoryService.getProductStockStatus(product);
      switch (status) {
        case StockStatus.IN_STOCK:
          this.stockSummary.inStock++;
          break;
        case StockStatus.LOW_STOCK:
          this.stockSummary.lowStock++;
          break;
        case StockStatus.OUT_OF_STOCK:
          this.stockSummary.outOfStock++;
          break;
      }
    });
  }

  calculateTotalValue(): void {
    this.totalValue = this.products.reduce(
      (acc, product) => ({
        purchase: acc.purchase + (product.quantity * product.purchasePrice),
        selling: acc.selling + (product.quantity * product.sellingPrice),
        profit: acc.profit + ((product.sellingPrice - product.purchasePrice) * product.quantity)
      }),
      { purchase: 0, selling: 0, profit: 0 }
    );
  }

  calculateCategoryData(): void {
    const categoryCount: { [key: string]: number } = {};
    
    this.products.forEach(product => {
      categoryCount[product.category] = (categoryCount[product.category] || 0) + 1;
    });

    const maxCount = Math.max(...Object.values(categoryCount));

    this.categoryData = Object.entries(categoryCount).map(([category, count]) => ({
      category,
      count,
      percentage: (count / maxCount) * 100
    }));
  }

  identifyLowStockProducts(): void {
    this.lowStockProducts = this.products.filter(product => {
      const status = this.inventoryService.getProductStockStatus(product);
      return status === StockStatus.LOW_STOCK || status === StockStatus.OUT_OF_STOCK;
    }).sort((a, b) => a.quantity - b.quantity);
  }

  getProductProfit(product: Product): number {
    return (product.sellingPrice - product.purchasePrice) * product.quantity;
  }

  getUrgencyClass(product: Product): string {
    if (product.quantity === 0) {
      return 'critical';
    } else if (product.quantity <= product.reorderPoint) {
      return 'critical';
    } else {
      return 'warning';
    }
  }

  getUrgencyText(product: Product): string {
    if (product.quantity === 0) {
      return 'Out of Stock';
    } else if (product.quantity <= product.reorderPoint) {
      return 'Critical';
    } else {
      return 'Low Stock';
    }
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
}