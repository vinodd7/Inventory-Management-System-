import { Component, OnInit } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { NavigationComponent } from './components/navigation/navigation.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { ProductListComponent } from './components/products/product-list.component';
import { ReportsComponent } from './components/reports/reports.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NavigationComponent,
    DashboardComponent,
    ProductListComponent,
    ReportsComponent
  ],
  template: `
    <div class="app-layout">
      <app-navigation></app-navigation>
      
      <main class="main-content">
        <div class="mobile-header">
          <button class="mobile-menu-btn" (click)="toggleMobileMenu()">☰</button>
          <h1 class="mobile-title">{{ getCurrentSectionTitle() }}</h1>
        </div>
        
        <div class="content-container">
          <app-dashboard *ngIf="currentSection === 'dashboard'"></app-dashboard>
          <app-product-list *ngIf="currentSection === 'products'"></app-product-list>
          <app-reports *ngIf="currentSection === 'reports'"></app-reports>
        </div>
      </main>
    </div>
    
    <div *ngIf="mobileMenuOpen" class="mobile-overlay" (click)="closeMobileMenu()"></div>
  `,
  styles: [`
    .app-layout {
      display: flex;
      min-height: 100vh;
    }

    .main-content {
      flex: 1;
      margin-left: 260px;
      background-color: #f8fafc;
      min-height: 100vh;
    }

    .mobile-header {
      display: none;
      align-items: center;
      padding: 16px 20px;
      background: white;
      border-bottom: 1px solid #e2e8f0;
      position: sticky;
      top: 0;
      z-index: 10;
    }

    .mobile-menu-btn {
      background: none;
      border: none;
      font-size: 18px;
      padding: 8px;
      margin-right: 12px;
      cursor: pointer;
      border-radius: 6px;
      transition: background-color 0.2s ease;
    }

    .mobile-menu-btn:hover {
      background-color: #f3f4f6;
    }

    .mobile-title {
      font-size: 1.125rem;
      font-weight: 600;
      color: #1e293b;
      margin: 0;
    }

    .content-container {
      position: relative;
      z-index: 1;
    }

    .mobile-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      z-index: 150;
    }

    @media (max-width: 768px) {
      .main-content {
        margin-left: 0;
      }

      .mobile-header {
        display: flex;
      }
    }
  `]
})
export class App implements OnInit {
  currentSection = 'dashboard';
  mobileMenuOpen = false;

  ngOnInit(): void {
    // Listen for navigation changes
    window.addEventListener('navigationChange', (event: any) => {
      this.currentSection = event.detail;
      this.closeMobileMenu();
    });
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen = !this.mobileMenuOpen;
    const nav = document.querySelector('.navigation');
    if (nav) {
      nav.classList.toggle('mobile-open', this.mobileMenuOpen);
    }
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen = false;
    const nav = document.querySelector('.navigation');
    if (nav) {
      nav.classList.remove('mobile-open');
    }
  }

  getCurrentSectionTitle(): string {
    switch (this.currentSection) {
      case 'dashboard':
        return 'Dashboard';
      case 'products':
        return 'Products';
      case 'reports':
        return 'Reports';
      default:
        return 'Inventory Management';
    }
  }
}

bootstrapApplication(App);