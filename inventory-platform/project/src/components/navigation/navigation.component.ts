import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navigation',
  standalone: true,
  imports: [CommonModule],
  template: `
    <nav class="navigation">
      <div class="nav-brand">
        <div class="brand-logo">📦</div>
        <span class="brand-text">InventoryPro</span>
      </div>
      
      <ul class="nav-menu">
        <li class="nav-item">
          <a href="#" class="nav-link" [class.active]="activeSection === 'dashboard'" (click)="setActiveSection('dashboard')">
            <span class="nav-icon">📊</span>
            Dashboard
          </a>
        </li>
        <li class="nav-item">
          <a href="#" class="nav-link" [class.active]="activeSection === 'products'" (click)="setActiveSection('products')">
            <span class="nav-icon">📋</span>
            Products
          </a>
        </li>
        <li class="nav-item">
          <a href="#" class="nav-link" [class.active]="activeSection === 'reports'" (click)="setActiveSection('reports')">
            <span class="nav-icon">📈</span>
            Reports
          </a>
        </li>
      </ul>
    </nav>
  `,
  styles: [`
    .navigation {
      background: white;
      border-right: 1px solid #e2e8f0;
      height: 100vh;
      width: 260px;
      position: fixed;
      left: 0;
      top: 0;
      z-index: 100;
      display: flex;
      flex-direction: column;
      box-shadow: 2px 0 4px rgba(0, 0, 0, 0.05);
    }

    .nav-brand {
      display: flex;
      align-items: center;
      padding: 24px 20px;
      border-bottom: 1px solid #e2e8f0;
      margin-bottom: 20px;
    }

    .brand-logo {
      font-size: 24px;
      margin-right: 12px;
    }

    .brand-text {
      font-size: 1.25rem;
      font-weight: 700;
      color: #1e293b;
    }

    .nav-menu {
      list-style: none;
      padding: 0;
      margin: 0;
      flex: 1;
    }

    .nav-item {
      margin-bottom: 4px;
    }

    .nav-link {
      display: flex;
      align-items: center;
      padding: 12px 20px;
      color: #64748b;
      text-decoration: none;
      font-weight: 500;
      transition: all 0.2s ease;
      position: relative;
    }

    .nav-link:hover {
      background-color: #f8fafc;
      color: #3b82f6;
    }

    .nav-link.active {
      background-color: #eff6ff;
      color: #3b82f6;
    }

    .nav-link.active::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 3px;
      background-color: #3b82f6;
    }

    .nav-icon {
      font-size: 18px;
      margin-right: 12px;
      width: 20px;
      text-align: center;
    }

    @media (max-width: 768px) {
      .navigation {
        transform: translateX(-100%);
        transition: transform 0.3s ease;
      }

      .navigation.mobile-open {
        transform: translateX(0);
      }
    }
  `]
})
export class NavigationComponent {
  activeSection = 'dashboard';

  setActiveSection(section: string): void {
    this.activeSection = section;
    // Emit event to parent component
    const event = new CustomEvent('navigationChange', { detail: section });
    window.dispatchEvent(event);
  }
}