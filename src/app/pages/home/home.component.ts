import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SpeciesCardComponent } from '../../components/species-card/species-card.component';
import { SpeciesStoreService } from '../../services/species-store.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, SpeciesCardComponent],
  template: `
    <div class="home-container">
      <section class="hero">
        <div class="hero-content">
          <h1 class="hero-title">Endangered Species Explorer</h1>
          <p class="hero-subtitle">
            Discover and learn about animals at risk of extinction. 
            Track your conservation journey and make a difference.
          </p>
          <div class="hero-actions">
            <a routerLink="/explore" class="btn btn-primary">Explore Species</a>
            <a routerLink="/dashboard" class="btn btn-outline">View Dashboard</a>
          </div>
        </div>
      </section>

      <section class="featured-section">
        <div class="container">
          <h2 class="section-title">Featured Species</h2>
          <div class="loading" *ngIf="store.isLoading()">
            Loading species...
          </div>
          <div class="error" *ngIf="store.errorMessage()">
            {{ store.errorMessage() }}
          </div>
          <div class="grid grid-3" *ngIf="!store.isLoading() && !store.errorMessage()">
            <app-species-card
              *ngFor="let species of featuredSpecies"
              [species]="species"
            ></app-species-card>
          </div>
        </div>
      </section>

      <section class="stats-section">
        <div class="container">
          <h2 class="section-title">Conservation Overview</h2>
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-value">{{ stats.totalSpecies }}</div>
              <div class="stat-label">Total Species</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">{{ stats.statusDistribution['CR'] || 0 }}</div>
              <div class="stat-label">Critically Endangered</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">{{ stats.statusDistribution['EN'] || 0 }}</div>
              <div class="stat-label">Endangered</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">{{ stats.statusDistribution['VU'] || 0 }}</div>
              <div class="stat-label">Vulnerable</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .home-container {
      width: 100%;
    }

    .hero {
      background: linear-gradient(135deg, var(--primary-color) 0%, var(--secondary-color) 100%);
      color: white;
      padding: 4rem 1rem;
      text-align: center;
    }

    .hero-content {
      max-width: 800px;
      margin: 0 auto;
    }

    .hero-title {
      font-size: 3rem;
      font-weight: 700;
      margin-bottom: 1rem;
    }

    .hero-subtitle {
      font-size: 1.25rem;
      margin-bottom: 2rem;
      opacity: 0.9;
    }

    .hero-actions {
      display: flex;
      gap: 1rem;
      justify-content: center;
      flex-wrap: wrap;
    }

    .featured-section,
    .stats-section {
      padding: 4rem 0;
    }

    .section-title {
      font-size: 2rem;
      font-weight: 600;
      margin-bottom: 2rem;
      text-align: center;
      color: var(--text-primary);
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 2rem;
      max-width: 1000px;
      margin: 0 auto;
    }

    .stat-card {
      background: var(--card-bg);
      padding: 2rem;
      border-radius: 8px;
      text-align: center;
      box-shadow: var(--shadow);
    }

    .stat-value {
      font-size: 3rem;
      font-weight: 700;
      color: var(--primary-color);
      margin-bottom: 0.5rem;
    }

    .stat-label {
      font-size: 1rem;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    @media (max-width: 768px) {
      .hero-title {
        font-size: 2rem;
      }

      .hero-subtitle {
        font-size: 1rem;
      }

      .stats-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 1rem;
      }

      .stat-value {
        font-size: 2rem;
      }
    }
  `]
})
export class HomeComponent {
  constructor(public store: SpeciesStoreService) {}

  get featuredSpecies() {
    const all = this.store.speciesList();
    // Show first 6 species, prioritizing critical/endangered
    const critical = all.filter(s => s.conservationStatus === 'CR');
    const endangered = all.filter(s => s.conservationStatus === 'EN');
    const others = all.filter(s => s.conservationStatus !== 'CR' && s.conservationStatus !== 'EN');
    
    const featured = [...critical, ...endangered, ...others].slice(0, 6);
    return featured;
  }

  get stats() {
    return this.store.dashboardStats();
  }
}




