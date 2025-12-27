import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SpeciesCardComponent } from '../../components/species-card/species-card.component';
import { SpeciesStoreService } from '../../services/species-store.service';
import { Species } from '../../models';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [CommonModule, RouterModule, SpeciesCardComponent],
  template: `
    <div class="favorites-container">
      <div class="container">
        <div class="favorites-header">
          <h1 class="page-title">My Favorites & Adopted</h1>
          <p class="page-subtitle">Species you're tracking and supporting</p>
        </div>

        <div class="tabs">
          <button
            class="tab-btn"
            [class.active]="activeTab === 'favorites'"
            (click)="activeTab = 'favorites'"
          >
            Favorites ({{ favoritedSpecies.length }})
          </button>
          <button
            class="tab-btn"
            [class.active]="activeTab === 'adopted'"
            (click)="activeTab = 'adopted'"
          >
            Adopted ({{ adoptedSpecies.length }})
          </button>
        </div>

        <div class="content-section">
          <div *ngIf="activeTab === 'favorites'">
            <div *ngIf="favoritedSpecies.length === 0" class="empty-state">
              <div class="empty-icon">❤️</div>
              <h2>No Favorites Yet</h2>
              <p>Start exploring species and add them to your favorites!</p>
              <a routerLink="/explore" class="btn btn-primary">Explore Species</a>
            </div>
            <div class="grid grid-3" *ngIf="favoritedSpecies.length > 0">
              <app-species-card
                *ngFor="let species of favoritedSpecies"
                [species]="species"
              ></app-species-card>
            </div>
          </div>

          <div *ngIf="activeTab === 'adopted'">
            <div *ngIf="adoptedSpecies.length === 0" class="empty-state">
              <div class="empty-icon">🏠</div>
              <h2>No Adopted Species Yet</h2>
              <p>Adopt a species to show your support and track its conservation!</p>
              <a routerLink="/explore" class="btn btn-primary">Explore Species</a>
            </div>
            <div class="grid grid-3" *ngIf="adoptedSpecies.length > 0">
              <app-species-card
                *ngFor="let species of adoptedSpecies"
                [species]="species"
              ></app-species-card>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .favorites-container {
      padding: 2rem 0;
    }

    .favorites-header {
      text-align: center;
      margin-bottom: 3rem;
    }

    .page-title {
      font-size: 2.5rem;
      font-weight: 700;
      margin-bottom: 0.5rem;
      color: var(--text-primary);
    }

    .page-subtitle {
      font-size: 1.125rem;
      color: var(--text-secondary);
    }

    .tabs {
      display: flex;
      gap: 1rem;
      margin-bottom: 2rem;
      border-bottom: 2px solid var(--border-color);
    }

    .tab-btn {
      padding: 1rem 2rem;
      background: transparent;
      border: none;
      border-bottom: 3px solid transparent;
      font-size: 1rem;
      font-weight: 500;
      color: var(--text-secondary);
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .tab-btn:hover {
      color: var(--text-primary);
    }

    .tab-btn.active {
      color: var(--primary-color);
      border-bottom-color: var(--primary-color);
    }

    .content-section {
      min-height: 400px;
    }

    .empty-state {
      text-align: center;
      padding: 4rem 2rem;
      background: var(--card-bg);
      border-radius: 8px;
    }

    .empty-icon {
      font-size: 4rem;
      margin-bottom: 1rem;
    }

    .empty-state h2 {
      font-size: 1.5rem;
      margin-bottom: 0.5rem;
      color: var(--text-primary);
    }

    .empty-state p {
      color: var(--text-secondary);
      margin-bottom: 2rem;
    }

    @media (max-width: 768px) {
      .page-title {
        font-size: 2rem;
      }

      .tabs {
        flex-direction: column;
        border-bottom: none;
      }

      .tab-btn {
        border-bottom: none;
        border-left: 3px solid transparent;
        text-align: left;
      }

      .tab-btn.active {
        border-left-color: var(--primary-color);
        border-bottom-color: transparent;
      }
    }
  `]
})
export class FavoritesComponent implements OnInit {
  activeTab: 'favorites' | 'adopted' = 'favorites';
  favoritedSpecies: Species[] = [];
  adoptedSpecies: Species[] = [];

  constructor(private store: SpeciesStoreService) {}

  ngOnInit(): void {
    this.loadSpecies();
  }

  loadSpecies(): void {
    this.favoritedSpecies = this.store.getFavoritedSpecies();
    this.adoptedSpecies = this.store.getAdoptedSpecies();
  }
}




