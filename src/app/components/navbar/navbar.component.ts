import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="navbar">
      <div class="navbar-container">
        <a routerLink="/home" class="navbar-brand">
          <span class="brand-icon">🌿</span>
          <span class="brand-text">Endangered Species Explorer</span>
        </a>
        
        <button class="navbar-toggle" (click)="toggleMenu()" [attr.aria-expanded]="menuOpen">
          <span></span>
          <span></span>
          <span></span>
        </button>

        <ul class="navbar-menu" [class.active]="menuOpen">
          <li><a routerLink="/home" routerLinkActive="active" (click)="closeMenu()">Home</a></li>
          <li><a routerLink="/explore" routerLinkActive="active" (click)="closeMenu()">Explore</a></li>
          <li><a routerLink="/dashboard" routerLinkActive="active" (click)="closeMenu()">Dashboard</a></li>
          <li><a routerLink="/favorites" routerLinkActive="active" (click)="closeMenu()">Favorites</a></li>
        </ul>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      background-color: var(--primary-color);
      color: white;
      box-shadow: var(--shadow);
      z-index: 1000;
    }

    .navbar-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 1rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 70px;
    }

    .navbar-brand {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      text-decoration: none;
      color: white;
      font-size: 1.25rem;
      font-weight: 600;
    }

    .brand-icon {
      font-size: 1.5rem;
    }

    .brand-text {
      display: none;
    }

    .navbar-menu {
      display: flex;
      list-style: none;
      gap: 2rem;
      margin: 0;
      padding: 0;
    }

    .navbar-menu li a {
      color: white;
      text-decoration: none;
      font-weight: 500;
      transition: opacity 0.3s ease;
      padding: 0.5rem 0;
    }

    .navbar-menu li a:hover,
    .navbar-menu li a.active {
      opacity: 0.8;
      border-bottom: 2px solid white;
    }

    .navbar-toggle {
      display: none;
      flex-direction: column;
      background: transparent;
      border: none;
      cursor: pointer;
      padding: 0.5rem;
      gap: 4px;
    }

    .navbar-toggle span {
      width: 25px;
      height: 3px;
      background-color: white;
      border-radius: 2px;
      transition: all 0.3s ease;
    }

    @media (max-width: 768px) {
      .brand-text {
        display: inline;
      }

      .navbar-toggle {
        display: flex;
      }

      .navbar-menu {
        position: absolute;
        top: 70px;
        left: 0;
        right: 0;
        background-color: var(--primary-color);
        flex-direction: column;
        padding: 1rem;
        gap: 0;
        transform: translateY(-100%);
        opacity: 0;
        visibility: hidden;
        transition: all 0.3s ease;
        box-shadow: var(--shadow);
      }

      .navbar-menu.active {
        transform: translateY(0);
        opacity: 1;
        visibility: visible;
      }

      .navbar-menu li {
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      }

      .navbar-menu li a {
        display: block;
        padding: 1rem;
      }
    }
  `]
})
export class NavbarComponent {
  menuOpen = false;

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu(): void {
    this.menuOpen = false;
  }
}




