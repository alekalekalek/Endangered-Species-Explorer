import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SpeciesStoreService } from '../../services/species-store.service';

@Component({
  selector: 'app-tracking-buttons',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="tracking-buttons">
      <button
        class="btn btn-icon"
        [class.active]="tracking.favorited"
        (click)="toggleTracking('favorited')"
        [attr.aria-label]="tracking.favorited ? 'Remove from favorites' : 'Add to favorites'"
        title="{{ tracking.favorited ? 'Remove from favorites' : 'Add to favorites' }}"
      >
        {{ tracking.favorited ? '❤️' : '🤍' }}
        <span>Favorite</span>
      </button>

      <button
        class="btn btn-icon"
        [class.active]="tracking.adopted"
        (click)="toggleTracking('adopted')"
        [attr.aria-label]="tracking.adopted ? 'Unadopt' : 'Adopt'"
        title="{{ tracking.adopted ? 'Unadopt' : 'Adopt' }}"
      >
        {{ tracking.adopted ? '🏠' : '🏡' }}
        <span>Adopt</span>
      </button>

      <button
        class="btn btn-icon"
        [class.active]="tracking.followed"
        (click)="toggleTracking('followed')"
        [attr.aria-label]="tracking.followed ? 'Unfollow' : 'Follow'"
        title="{{ tracking.followed ? 'Unfollow' : 'Follow' }}"
      >
        {{ tracking.followed ? '👁️' : '👁️‍🗨️' }}
        <span>Follow</span>
      </button>

      <button
        class="btn btn-icon"
        [class.active]="tracking.learned"
        (click)="toggleTracking('learned')"
        [attr.aria-label]="tracking.learned ? 'Mark as not learned' : 'Mark as learned'"
        title="{{ tracking.learned ? 'Mark as not learned' : 'Mark as learned' }}"
      >
        {{ tracking.learned ? '✅' : '📚' }}
        <span>Learned</span>
      </button>
    </div>
  `,
  styles: [`
    .tracking-buttons {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .tracking-buttons .btn {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1rem;
      background-color: var(--bg-color);
      border: 2px solid var(--border-color);
      border-radius: 8px;
      font-size: 1rem;
      transition: all 0.3s ease;
    }

    .tracking-buttons .btn:hover {
      background-color: var(--primary-color);
      color: white;
      border-color: var(--primary-color);
    }

    .tracking-buttons .btn.active {
      background-color: var(--primary-color);
      color: white;
      border-color: var(--primary-color);
    }

    .tracking-buttons .btn span {
      font-size: 0.875rem;
    }

    @media (max-width: 768px) {
      .tracking-buttons {
        flex-direction: column;
      }

      .tracking-buttons .btn {
        width: 100%;
        justify-content: center;
      }
    }
  `]
})
export class TrackingButtonsComponent implements OnInit {
  @Input({ required: true }) speciesId!: string;
  tracking = {
    favorited: false,
    adopted: false,
    followed: false,
    learned: false
  };

  constructor(private store: SpeciesStoreService) {}

  ngOnInit(): void {
    this.tracking = this.store.getTracking(this.speciesId);
  }

  toggleTracking(type: 'favorited' | 'adopted' | 'followed' | 'learned'): void {
    this.store.toggleTracking(this.speciesId, type);
    this.tracking = this.store.getTracking(this.speciesId);
  }
}




