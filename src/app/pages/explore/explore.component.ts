import { Component, OnInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SpeciesCardComponent } from '../../components/species-card/species-card.component';
import { FilterPanelComponent } from '../../components/filter-panel/filter-panel.component';
import { SpeciesStoreService } from '../../services/species-store.service';

@Component({
  selector: 'app-explore',
  standalone: true,
  imports: [CommonModule, SpeciesCardComponent, FilterPanelComponent],
  template: `
    <div class="explore-container">
      <div class="container">
        <div class="explore-header">
          <h1 class="page-title">Explore Species</h1>
          <p class="page-subtitle">
            Browse and search through our database of endangered species
          </p>
        </div>

        <div class="explore-content">
          <aside class="sidebar">
            <app-filter-panel></app-filter-panel>
          </aside>

          <main class="species-grid-container">
            <div class="loading" *ngIf="store.isLoading()">
              Loading species...
            </div>
            <div class="error" *ngIf="store.errorMessage()">
              {{ store.errorMessage() }}
            </div>

            <div *ngIf="!store.isLoading() && !store.errorMessage()">
              <div class="results-info">
                <p>
                  Showing {{ filteredSpecies.length }} of {{ store.speciesList().length }} species
                </p>
              </div>

              <div *ngIf="filteredSpecies.length === 0" class="no-results">
                <p>No species found matching your filters.</p>
                <button class="btn btn-primary" (click)="store.clearFilters()">
                  Clear Filters
                </button>
              </div>

              <div class="grid grid-3" *ngIf="filteredSpecies.length > 0">
                <app-species-card
                  *ngFor="let species of paginatedSpecies"
                  [species]="species"
                ></app-species-card>
              </div>

              <div class="pagination" *ngIf="totalPages > 1">
                <button
                  class="btn btn-outline"
                  [disabled]="currentPage === 1"
                  (click)="goToPage(currentPage - 1)"
                >
                  Previous
                </button>
                <span class="page-info">
                  Page {{ currentPage }} of {{ totalPages }}
                </span>
                <button
                  class="btn btn-outline"
                  [disabled]="currentPage === totalPages"
                  (click)="goToPage(currentPage + 1)"
                >
                  Next
                </button>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .explore-container {
      padding: 2rem 0;
    }

    .explore-header {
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

    .explore-content {
      display: grid;
      grid-template-columns: 300px 1fr;
      gap: 2rem;
      align-items: start;
    }

    .species-grid-container {
      min-height: 400px;
    }

    .results-info {
      margin-bottom: 1.5rem;
      color: var(--text-secondary);
      font-size: 0.875rem;
    }

    .no-results {
      text-align: center;
      padding: 4rem 2rem;
      background: var(--card-bg);
      border-radius: 8px;
    }

    .no-results p {
      margin-bottom: 1rem;
      color: var(--text-secondary);
    }

    .pagination {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 1rem;
      margin-top: 2rem;
    }

    .page-info {
      color: var(--text-secondary);
      font-weight: 500;
    }

    @media (max-width: 968px) {
      .explore-content {
        grid-template-columns: 1fr;
      }

      .sidebar {
        order: 2;
      }

      .species-grid-container {
        order: 1;
      }
    }

    @media (max-width: 768px) {
      .page-title {
        font-size: 2rem;
      }

      .pagination {
        flex-direction: column;
      }
    }
  `]
})
export class ExploreComponent implements OnInit {
  currentPage = 1;
  itemsPerPage = 12;

  constructor(public store: SpeciesStoreService) {}

  ngOnInit(): void {
    // Reset to first page when filters change using an effect on the signal
    effect(() => {
      // accessing the signal creates a reactive dependency
      this.store.filteredSpecies();
      this.currentPage = 1;
    });
  }

  get filteredSpecies() {
    return this.store.filteredSpecies();
  }

  get totalPages(): number {
    return Math.ceil(this.filteredSpecies.length / this.itemsPerPage);
  }

  get paginatedSpecies() {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return this.filteredSpecies.slice(start, end);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}




