import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ImageAttribution } from '../../services/species-image.service';

/**
 * Image Attribution Component
 * Displays image attribution information as required by licenses
 */
@Component({
  selector: 'app-image-attribution',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="attribution" *ngIf="attribution && attribution.confidence > 0.1">
      <div class="attribution-content">
        <small class="attribution-text">
          <span *ngIf="attribution.pageUrl">
            Image from 
            <a [href]="attribution.pageUrl" target="_blank" rel="noopener noreferrer">Wikipedia</a>
          </span>
          <span *ngIf="!attribution.pageUrl && attribution.author !== 'Placeholder'">
            Image by {{ attribution.author }}
          </span>
          <span *ngIf="attribution.license && attribution.license !== 'N/A'">
            • {{ attribution.license }}
          </span>
          <span *ngIf="showConfidence" class="confidence-badge" [class.low-confidence]="attribution.confidence < 0.5">
            Confidence: {{ (attribution.confidence * 100) | number:'1.0-0' }}%
          </span>
        </small>
      </div>
    </div>
  `,
  styles: [`
    .attribution {
      margin-top: 0.5rem;
      padding: 0.5rem;
      background-color: rgba(0, 0, 0, 0.05);
      border-radius: 4px;
      font-size: 0.75rem;
    }

    .attribution-content {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.25rem;
    }

    .attribution-text {
      color: var(--text-secondary);
      line-height: 1.4;
    }

    .attribution-text a {
      color: var(--primary-color);
      text-decoration: none;
    }

    .attribution-text a:hover {
      text-decoration: underline;
    }

    .confidence-badge {
      display: inline-block;
      padding: 0.125rem 0.5rem;
      background-color: var(--success-color);
      color: white;
      border-radius: 12px;
      font-size: 0.7rem;
      font-weight: 500;
    }

    .confidence-badge.low-confidence {
      background-color: var(--warning-color);
    }
  `]
})
export class ImageAttributionComponent {
  @Input() attribution: ImageAttribution | null = null;
  @Input() showConfidence = false;
}

