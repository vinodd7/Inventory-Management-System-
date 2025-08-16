import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { Product, Category, Supplier, StockMovement, DashboardStats, StockStatus } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class InventoryService {
  private products = new BehaviorSubject<Product[]>(this.getStoredProducts());
  private categories = new BehaviorSubject<Category[]>(this.getStoredCategories());
  private suppliers = new BehaviorSubject<Supplier[]>(this.getStoredSuppliers());
  private stockMovements = new BehaviorSubject<StockMovement[]>(this.getStoredStockMovements());

  constructor() {
    this.initializeDefaultData();
  }

  // Products
  getProducts(): Observable<Product[]> {
    return this.products.asObservable();
  }

  getProduct(id: string): Observable<Product | undefined> {
    const product = this.products.value.find(p => p.id === id);
    return of(product);
  }

  addProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Observable<Product> {
    const newProduct: Product = {
      ...product,
      id: this.generateId(),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const currentProducts = this.products.value;
    const updatedProducts = [...currentProducts, newProduct];
    this.products.next(updatedProducts);
    this.saveProducts(updatedProducts);

    // Record initial stock movement
    if (product.quantity > 0) {
      this.addStockMovement({
        productId: newProduct.id,
        productName: newProduct.name,
        type: 'IN',
        quantity: product.quantity,
        previousQuantity: 0,
        newQuantity: product.quantity,
        reason: 'Initial stock',
        createdBy: 'System'
      });
    }

    return of(newProduct);
  }

  updateProduct(id: string, updates: Partial<Product>): Observable<Product | null> {
    const currentProducts = this.products.value;
    const productIndex = currentProducts.findIndex(p => p.id === id);

    if (productIndex === -1) {
      return of(null);
    }

    const updatedProduct = {
      ...currentProducts[productIndex],
      ...updates,
      updatedAt: new Date()
    };

    currentProducts[productIndex] = updatedProduct;
    this.products.next([...currentProducts]);
    this.saveProducts(currentProducts);

    return of(updatedProduct);
  }

  deleteProduct(id: string): Observable<boolean> {
    const currentProducts = this.products.value;
    const filteredProducts = currentProducts.filter(p => p.id !== id);
    
    if (filteredProducts.length === currentProducts.length) {
      return of(false);
    }

    this.products.next(filteredProducts);
    this.saveProducts(filteredProducts);
    return of(true);
  }

  updateStock(productId: string, newQuantity: number, reason: string, type: 'IN' | 'OUT' | 'ADJUSTMENT' = 'ADJUSTMENT'): Observable<boolean> {
    const currentProducts = this.products.value;
    const productIndex = currentProducts.findIndex(p => p.id === productId);

    if (productIndex === -1) {
      return of(false);
    }

    const product = currentProducts[productIndex];
    const previousQuantity = product.quantity;

    const updatedProduct = {
      ...product,
      quantity: newQuantity,
      updatedAt: new Date()
    };

    currentProducts[productIndex] = updatedProduct;
    this.products.next([...currentProducts]);
    this.saveProducts(currentProducts);

    // Record stock movement
    this.addStockMovement({
      productId: productId,
      productName: product.name,
      type: type,
      quantity: Math.abs(newQuantity - previousQuantity),
      previousQuantity: previousQuantity,
      newQuantity: newQuantity,
      reason: reason,
      createdBy: 'System'
    });

    return of(true);
  }

  getProductStockStatus(product: Product): StockStatus {
    if (product.quantity === 0) {
      return StockStatus.OUT_OF_STOCK;
    } else if (product.quantity <= product.reorderPoint) {
      return StockStatus.LOW_STOCK;
    } else {
      return StockStatus.IN_STOCK;
    }
  }

  // Categories
  getCategories(): Observable<Category[]> {
    return this.categories.asObservable();
  }

  addCategory(category: Omit<Category, 'id'>): Observable<Category> {
    const newCategory: Category = {
      ...category,
      id: this.generateId()
    };

    const currentCategories = this.categories.value;
    const updatedCategories = [...currentCategories, newCategory];
    this.categories.next(updatedCategories);
    this.saveCategories(updatedCategories);

    return of(newCategory);
  }

  // Suppliers
  getSuppliers(): Observable<Supplier[]> {
    return this.suppliers.asObservable();
  }

  addSupplier(supplier: Omit<Supplier, 'id'>): Observable<Supplier> {
    const newSupplier: Supplier = {
      ...supplier,
      id: this.generateId()
    };

    const currentSuppliers = this.suppliers.value;
    const updatedSuppliers = [...currentSuppliers, newSupplier];
    this.suppliers.next(updatedSuppliers);
    this.saveSuppliers(updatedSuppliers);

    return of(newSupplier);
  }

  // Stock Movements
  getStockMovements(): Observable<StockMovement[]> {
    return this.stockMovements.asObservable();
  }

  addStockMovement(movement: Omit<StockMovement, 'id' | 'createdAt'>): Observable<StockMovement> {
    const newMovement: StockMovement = {
      ...movement,
      id: this.generateId(),
      createdAt: new Date()
    };

    const currentMovements = this.stockMovements.value;
    const updatedMovements = [newMovement, ...currentMovements];
    this.stockMovements.next(updatedMovements);
    this.saveStockMovements(updatedMovements);

    return of(newMovement);
  }

  // Dashboard Stats
  getDashboardStats(): Observable<DashboardStats> {
    const products = this.products.value;
    const movements = this.stockMovements.value;

    const totalProducts = products.length;
    const totalValue = products.reduce((sum, p) => sum + (p.quantity * p.sellingPrice), 0);
    const lowStockItems = products.filter(p => this.getProductStockStatus(p) === StockStatus.LOW_STOCK).length;
    const outOfStockItems = products.filter(p => this.getProductStockStatus(p) === StockStatus.OUT_OF_STOCK).length;
    const recentMovements = movements.slice(0, 10);
    const topProducts = products
      .sort((a, b) => (b.quantity * b.sellingPrice) - (a.quantity * a.sellingPrice))
      .slice(0, 5);

    const stats: DashboardStats = {
      totalProducts,
      totalValue,
      lowStockItems,
      outOfStockItems,
      recentMovements,
      topProducts
    };

    return of(stats);
  }

  // Private methods
  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  private getStoredProducts(): Product[] {
    const stored = localStorage.getItem('inventory_products');
    return stored ? JSON.parse(stored) : [];
  }

  private saveProducts(products: Product[]): void {
    localStorage.setItem('inventory_products', JSON.stringify(products));
  }

  private getStoredCategories(): Category[] {
    const stored = localStorage.getItem('inventory_categories');
    return stored ? JSON.parse(stored) : [];
  }

  private saveCategories(categories: Category[]): void {
    localStorage.setItem('inventory_categories', JSON.stringify(categories));
  }

  private getStoredSuppliers(): Supplier[] {
    const stored = localStorage.getItem('inventory_suppliers');
    return stored ? JSON.parse(stored) : [];
  }

  private saveSuppliers(suppliers: Supplier[]): void {
    localStorage.setItem('inventory_suppliers', JSON.stringify(suppliers));
  }

  private getStoredStockMovements(): StockMovement[] {
    const stored = localStorage.getItem('inventory_movements');
    return stored ? JSON.parse(stored) : [];
  }

  private saveStockMovements(movements: StockMovement[]): void {
    localStorage.setItem('inventory_movements', JSON.stringify(movements));
  }

  private initializeDefaultData(): void {
    const products = this.products.value;
    const categories = this.categories.value;
    const suppliers = this.suppliers.value;

    // Initialize default categories
    if (categories.length === 0) {
      const defaultCategories: Category[] = [
        { id: 'cat1', name: 'Electronics', description: 'Electronic devices and components', isActive: true },
        { id: 'cat2', name: 'Office Supplies', description: 'Office and stationery items', isActive: true },
        { id: 'cat3', name: 'Furniture', description: 'Office and home furniture', isActive: true },
        { id: 'cat4', name: 'Tools', description: 'Hand tools and equipment', isActive: true }
      ];
      this.categories.next(defaultCategories);
      this.saveCategories(defaultCategories);
    }

    // Initialize default suppliers
    if (suppliers.length === 0) {
      const defaultSuppliers: Supplier[] = [
        {
          id: 'sup1',
          name: 'Tech Solutions Inc.',
          contactPerson: 'John Smith',
          email: 'john@techsolutions.com',
          phone: '+1-555-0123',
          address: '123 Tech Street, Silicon Valley, CA 94000',
          isActive: true
        },
        {
          id: 'sup2',
          name: 'Office Pro Supply',
          contactPerson: 'Sarah Johnson',
          email: 'sarah@officepro.com',
          phone: '+1-555-0456',
          address: '456 Business Ave, New York, NY 10001',
          isActive: true
        }
      ];
      this.suppliers.next(defaultSuppliers);
      this.saveSuppliers(defaultSuppliers);
    }

    // Initialize sample products
    if (products.length === 0) {
      const sampleProducts: Product[] = [
        {
          id: 'prod1',
          name: 'Wireless Bluetooth Headphones',
          sku: 'WBH-001',
          description: 'High-quality wireless headphones with noise cancellation',
          category: 'Electronics',
          supplier: 'Tech Solutions Inc.',
          purchasePrice: 75.00,
          sellingPrice: 129.99,
          quantity: 25,
          minStockLevel: 5,
          maxStockLevel: 100,
          reorderPoint: 10,
          location: 'A-01-01',
          createdAt: new Date('2024-01-15'),
          updatedAt: new Date('2024-01-15'),
          isActive: true
        },
        {
          id: 'prod2',
          name: 'Ergonomic Office Chair',
          sku: 'EOC-002',
          description: 'Comfortable ergonomic chair with lumbar support',
          category: 'Furniture',
          supplier: 'Office Pro Supply',
          purchasePrice: 180.00,
          sellingPrice: 299.99,
          quantity: 8,
          minStockLevel: 2,
          maxStockLevel: 20,
          reorderPoint: 5,
          location: 'B-02-03',
          createdAt: new Date('2024-01-20'),
          updatedAt: new Date('2024-01-20'),
          isActive: true
        },
        {
          id: 'prod3',
          name: 'USB-C Hub',
          sku: 'UCH-003',
          description: '7-in-1 USB-C hub with HDMI and ethernet',
          category: 'Electronics',
          supplier: 'Tech Solutions Inc.',
          purchasePrice: 35.00,
          sellingPrice: 59.99,
          quantity: 3,
          minStockLevel: 10,
          maxStockLevel: 50,
          reorderPoint: 15,
          location: 'A-01-02',
          createdAt: new Date('2024-02-01'),
          updatedAt: new Date('2024-02-01'),
          isActive: true
        }
      ];

      this.products.next(sampleProducts);
      this.saveProducts(sampleProducts);
    }
  }
}