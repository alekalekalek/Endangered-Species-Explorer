import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SpeciesStoreService } from '../../services/species-store.service';
import { SpeciesCategory, ConservationStatus } from '../../models';

@Component({
  selector: 'app-filter-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="filter-panel card">
      <h3 class="filter-title">Filters</h3>
      
      <div class="filter-group">
        <label for="search">Search</label>
        <input
          id="search"
          type="search"
          [(ngModel)]="searchQuery"
          (ngModelChange)="onSearchChange()"
          placeholder="Search species..."
        />
      </div>

      <div class="filter-group">
        <label for="category">Category</label>
        <select
          id="category"
          [(ngModel)]="selectedCategory"
          (ngModelChange)="onCategoryChange()"
        >
          <option [ngValue]="null">All Categories</option>
          <option *ngFor="let cat of categories" [ngValue]="cat">{{ cat }}</option>
        </select>
      </div>

      <div class="filter-group">
        <label for="status">Conservation Status</label>
        <select
          id="status"
          [(ngModel)]="selectedStatus"
          (ngModelChange)="onStatusChange()"
        >
          <option [ngValue]="null">All Statuses</option>
          <option *ngFor="let stat of statuses" [ngValue]="stat">{{ stat }}</option>
        </select>
      </div>

      <div class="filter-group">
        <label for="sort">Sort By</label>
        <select
          id="sort"
          [(ngModel)]="sortBy"
          (ngModelChange)="onSortChange()"
        >
          <option value="name">Name</option>
          <option value="status">Status</option>
          <option value="category">Category</option>
        </select>
      </div>

      <button class="btn btn-outline" (click)="clearFilters()">
        Clear Filters
      </button>
    </div>
  `,
  styles: [`
    .filter-panel {
      position: sticky;
      top: 90px;
    }

    .filter-title {
      font-size: 1.25rem;
      font-weight: 600;
      margin-bottom: 1.5rem;
      color: var(--text-primary);
    }

    .filter-group {
      margin-bottom: 1.5rem;
    }

    .filter-group label {
      display: block;
      margin-bottom: 0.5rem;
      font-weight: 500;
      color: var(--text-primary);
    }

    .filter-group input,
    .filter-group select {
      width: 100%;
    }

    @media (max-width: 768px) {
      .filter-panel {
        position: static;
        margin-bottom: 1.5rem;
      }
    }
  `]
})
export class FilterPanelComponent implements OnInit {
  searchQuery = '';
  selectedCategory: SpeciesCategory | null = null;
  selectedStatus: ConservationStatus | null = null;
  sortBy: 'name' | 'status' | 'category' = 'name';

  categories = Object.values(SpeciesCategory);
  statuses = Object.values(ConservationStatus);

  constructor(private store: SpeciesStoreService) {}

  ngOnInit(): void {
    // Initialize from store
    this.searchQuery = this.store.currentSearchQuery();
    this.selectedCategory = this.store.currentCategory();
    this.selectedStatus = this.store.currentStatus();
    this.sortBy = this.store.currentSortBy();
  }

  onSearchChange(): void {
    this.store.setSearchQuery(this.searchQuery);
  }

  onCategoryChange(): void {
    this.store.setCategoryFilter(this.selectedCategory);
  }

  onStatusChange(): void {
    this.store.setStatusFilter(this.selectedStatus);
  }

  onSortChange(): void {
    this.store.setSortBy(this.sortBy);
  }

  clearFilters(): void {
    this.searchQuery = '';
    this.selectedCategory = null;
    this.selectedStatus = null;
    this.sortBy = 'name';
    this.store.clearFilters();
  }
}




