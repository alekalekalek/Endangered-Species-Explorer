import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Species, ConservationStatus } from '../../models';
import { SpeciesImageComponent } from '../species-image/species-image.component';

@Component({
  selector: 'app-species-card',
  standalone: true,
  imports: [CommonModule, RouterModule, SpeciesImageComponent],
  template: `
    <div class="species-card card fade-in">
      <div class="card-image">
        <app-species-image
          [commonName]="species.name"
          [scientificName]="species.scientificName"
          [altText]="species.name"
        ></app-species-image>
        <span class="status-badge" [ngClass]="getStatusClass(species.conservationStatus)">
          {{ species.conservationStatus }}
        </span>
      </div>
      <div class="card-content">
        <h3 class="card-title">{{ species.name }}</h3>
        <p class="card-scientific">{{ species.scientificName }}</p>
        <p class="card-category">{{ species.category }}</p>
        <p class="card-description">{{ species.description | slice:0:150 }}...</p>
        <div class="card-footer">
          <a [routerLink]="['/species', species.id]" class="btn btn-primary">
            Learn More
          </a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .species-card {
      display: flex;
      flex-direction: column;
      height: 100%;
      overflow: hidden;
    }

    .card-image {
      position: relative;
      width: 100%;
      height: 200px;
      overflow: hidden;
      background-color: var(--bg-color);
    }

    .card-image app-species-image {
      display: block;
      width: 100%;
      height: 100%;
    }

    .card-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.3s ease;
    }

    .species-card:hover .card-image img {
      transform: scale(1.05);
    }

    .status-badge {
      position: absolute;
      top: 0.75rem;
      right: 0.75rem;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
    }

    .card-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      padding: 1.5rem;
    }

    .card-title {
      font-size: 1.25rem;
      font-weight: 600;
      margin-bottom: 0.5rem;
      color: var(--text-primary);
    }

    .card-scientific {
      font-style: italic;
      color: var(--text-secondary);
      font-size: 0.875rem;
      margin-bottom: 0.5rem;
    }

    .card-category {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      background-color: var(--bg-color);
      border-radius: 12px;
      font-size: 0.875rem;
      margin-bottom: 1rem;
      width: fit-content;
    }

    .card-description {
      color: var(--text-secondary);
      font-size: 0.875rem;
      line-height: 1.6;
      margin-bottom: 1.5rem;
      flex: 1;
    }

    .card-footer {
      margin-top: auto;
    }

    .card-footer .btn {
      width: 100%;
      justify-content: center;
    }
  `]
})
export class SpeciesCardComponent {
  @Input({ required: true }) species!: Species;

  getStatusClass(status: ConservationStatus): string {
    const statusMap: Record<ConservationStatus, string> = {
      [ConservationStatus.CRITICAL]: 'badge-critical',
      [ConservationStatus.ENDANGERED]: 'badge-endangered',
      [ConservationStatus.VULNERABLE]: 'badge-vulnerable',
      [ConservationStatus.NEAR_THREATENED]: 'badge-near-threatened',
      [ConservationStatus.LEAST_CONCERN]: 'badge-least-concern',
      [ConservationStatus.DATA_DEFICIENT]: 'badge-near-threatened'
    };
    return statusMap[status] || 'badge-near-threatened';
  }
}




