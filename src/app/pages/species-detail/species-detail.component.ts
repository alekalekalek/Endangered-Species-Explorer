import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { SpeciesStoreService } from '../../services/species-store.service';
import { Species } from '../../models';
import { StatusBadgeComponent } from '../../components/status-badge/status-badge.component';
import { TrackingButtonsComponent } from '../../components/tracking-buttons/tracking-buttons.component';
import { ActionChecklistComponent } from '../../components/action-checklist/action-checklist.component';
import { SpeciesMapComponent } from '../../components/species-map/species-map.component';
import { SpeciesImageComponent } from '../../components/species-image/species-image.component';

@Component({
  selector: 'app-species-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    StatusBadgeComponent,
    TrackingButtonsComponent,
    ActionChecklistComponent,
    SpeciesMapComponent,
    SpeciesImageComponent
  ],
  template: `
    <div class="species-detail-container">
      <div class="container">
        <div class="loading" *ngIf="store.isLoading()">
          Loading species details...
        </div>
        <div class="error" *ngIf="store.errorMessage()">
          {{ store.errorMessage() }}
        </div>

        <div *ngIf="species && !store.isLoading() && !store.errorMessage()" class="species-detail">
          <button class="btn btn-outline back-btn" routerLink="/explore">
            ← Back to Explore
          </button>

          <div class="species-header">
            <div class="species-image">
              <app-species-image
                [commonName]="species.name"
                [scientificName]="species.scientificName"
                [altText]="species.name"
                [showConfidence]="true"
              ></app-species-image>
            </div>
            <div class="species-info">
              <h1 class="species-name">{{ species.name }}</h1>
              <p class="species-scientific">{{ species.scientificName }}</p>
              <div class="species-meta">
                <app-status-badge [status]="species.conservationStatus"></app-status-badge>
                <span class="species-category">{{ species.category }}</span>
              </div>
              <div class="species-population">
                <strong>Population:</strong> {{ species.population }}
              </div>
            </div>
          </div>

          <div class="tracking-section">
            <h2>Track This Species</h2>
            <app-tracking-buttons [speciesId]="species.id"></app-tracking-buttons>
          </div>

          <div class="species-content">
            <div class="content-section">
              <h2>Description</h2>
              <p>{{ species.description }}</p>
            </div>

            <div class="content-section">
              <h2>Habitat</h2>
              <p>{{ species.habitat }}</p>
            </div>

            <div class="content-section" *ngIf="species.threats.length > 0">
              <h2>Threats</h2>
              <ul class="threats-list">
                <li *ngFor="let threat of species.threats">{{ threat }}</li>
              </ul>
            </div>

            <div class="content-section" *ngIf="species.habitatLocations.length > 0">
              <h2>Habitat Locations</h2>
              <app-species-map [species]="[species]"></app-species-map>
            </div>
          </div>

          <app-action-checklist [speciesId]="species.id"></app-action-checklist>
        </div>

        <div *ngIf="!species && !store.isLoading() && !store.errorMessage()" class="not-found">
          <h2>Species not found</h2>
          <p>The species you're looking for doesn't exist.</p>
          <a routerLink="/explore" class="btn btn-primary">Browse All Species</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .species-detail-container {
      padding: 2rem 0;
    }

    .back-btn {
      margin-bottom: 2rem;
    }

    .species-detail {
      max-width: 1000px;
      margin: 0 auto;
    }

    .species-header {
      display: grid;
      grid-template-columns: 400px 1fr;
      gap: 2rem;
      margin-bottom: 3rem;
    }

    .species-image {
      width: 100%;
      height: 400px;
      border-radius: 8px;
      overflow: hidden;
      background-color: var(--bg-color);
    }

    .species-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .species-info {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .species-name {
      font-size: 2.5rem;
      font-weight: 700;
      color: var(--text-primary);
    }

    .species-scientific {
      font-style: italic;
      font-size: 1.25rem;
      color: var(--text-secondary);
    }

    .species-meta {
      display: flex;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .species-category {
      padding: 0.5rem 1rem;
      background-color: var(--bg-color);
      border-radius: 12px;
      font-size: 0.875rem;
    }

    .species-population {
      font-size: 1.125rem;
      color: var(--text-primary);
    }

    .tracking-section {
      margin-bottom: 3rem;
      padding: 2rem;
      background-color: var(--card-bg);
      border-radius: 8px;
    }

    .tracking-section h2 {
      font-size: 1.5rem;
      margin-bottom: 1rem;
      color: var(--text-primary);
    }

    .species-content {
      display: flex;
      flex-direction: column;
      gap: 2rem;
      margin-bottom: 3rem;
    }

    .content-section h2 {
      font-size: 1.5rem;
      font-weight: 600;
      margin-bottom: 1rem;
      color: var(--text-primary);
    }

    .content-section p {
      line-height: 1.8;
      color: var(--text-secondary);
    }

    .threats-list {
      list-style: none;
      padding: 0;
    }

    .threats-list li {
      padding: 0.75rem;
      margin-bottom: 0.5rem;
      background-color: var(--bg-color);
      border-left: 4px solid var(--danger-color);
      border-radius: 4px;
    }

    .not-found {
      text-align: center;
      padding: 4rem 2rem;
    }

    .not-found h2 {
      font-size: 2rem;
      margin-bottom: 1rem;
    }

    @media (max-width: 968px) {
      .species-header {
        grid-template-columns: 1fr;
      }

      .species-image {
        height: 300px;
      }
    }

    @media (max-width: 768px) {
      .species-name {
        font-size: 2rem;
      }

      .species-scientific {
        font-size: 1rem;
      }
    }
  `]
})
export class SpeciesDetailComponent implements OnInit {
  species: Species | undefined;

  constructor(
    private route: ActivatedRoute,
    public store: SpeciesStoreService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.species = this.store.getSpeciesById(id);
      
      // If species not found in store, try loading from API
      if (!this.species && !this.store.isLoading()) {
        this.store.loadSpecies();
      }
    }
  }

}




