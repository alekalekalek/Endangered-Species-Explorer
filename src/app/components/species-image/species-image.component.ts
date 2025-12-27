import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil, debounceTime } from 'rxjs/operators';
import { SpeciesImageService, ImageAttribution } from '../../services/species-image.service';
import { ImageAttributionComponent } from '../image-attribution/image-attribution.component';

/**
 * Species Image Component
 * Displays species image with automatic resolution from Wikipedia/Wikimedia
 * Includes loading states, error handling, and attribution
 */
@Component({
  selector: 'app-species-image',
  standalone: true,
  imports: [CommonModule, ImageAttributionComponent],
  template: `
    <div class="species-image-container">
      <div class="image-wrapper" [class.loading]="loading" [class.error]="hasError">
        <img
          *ngIf="imageUrl && !loading && !hasError"
          [src]="imageUrl"
          [alt]="altText"
          (error)="onImageError($event)"
          (load)="onImageLoad()"
          class="species-image"
        />
        <div *ngIf="loading" class="loading-placeholder">
          <div class="spinner"></div>
          <span>Loading image...</span>
        </div>
        <div *ngIf="hasError && !imageUrl" class="error-placeholder">
          <span class="error-icon">🖼️</span>
          <span>Image unavailable</span>
        </div>
      </div>
      <app-image-attribution
        *ngIf="attribution"
        [attribution]="attribution"
        [showConfidence]="showConfidence"
      ></app-image-attribution>
    </div>
  `,
  styles: [`
    .species-image-container {
      width: 100%;
    }

    .image-wrapper {
      position: relative;
      width: 100%;
      height: 100%;
      min-height: 200px;
      background-color: var(--bg-color);
      border-radius: 0;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    :host {
      display: block;
      width: 100%;
      height: 100%;
    }

    .species-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: opacity 0.3s ease;
    }

    .image-wrapper.loading .species-image {
      opacity: 0.5;
    }

    .loading-placeholder,
    .error-placeholder {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 1rem;
      padding: 2rem;
      color: var(--text-secondary);
      text-align: center;
    }

    .spinner {
      width: 40px;
      height: 40px;
      border: 4px solid var(--border-color);
      border-top-color: var(--primary-color);
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .error-icon {
      font-size: 3rem;
      opacity: 0.5;
    }

    .error-placeholder span:last-child {
      font-size: 0.875rem;
    }
  `]
})
export class SpeciesImageComponent implements OnInit, OnDestroy {
  @Input({ required: true }) commonName!: string;
  @Input({ required: true }) scientificName!: string;
  @Input() altText?: string;
  @Input() showConfidence = false;
  @Input() debounceMs = 300; // Debounce for rapid changes

  imageUrl: string | null = null;
  attribution: ImageAttribution | null = null;
  loading = false;
  hasError = false;

  private destroy$ = new Subject<void>();
  private resolveSubject = new Subject<{ commonName: string; scientificName: string }>();

  constructor(private imageService: SpeciesImageService) {}

  ngOnInit(): void {
    // Debounce image resolution requests
    this.resolveSubject.pipe(
      debounceTime(this.debounceMs),
      takeUntil(this.destroy$)
    ).subscribe(({ commonName, scientificName }) => {
      this.resolveImage(commonName, scientificName);
    });

    // Trigger initial resolution
    this.resolveSubject.next({
      commonName: this.commonName,
      scientificName: this.scientificName
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Resolve image from Wikipedia/Wikimedia
   */
  private resolveImage(commonName: string, scientificName: string): void {
    this.loading = true;
    this.hasError = false;
    this.imageUrl = null;
    this.attribution = null;

    this.imageService.resolveImage(commonName, scientificName).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (attribution) => {
        this.imageUrl = attribution.url;
        this.attribution = attribution;
        this.loading = false;
        this.hasError = attribution.confidence < 0.2;
      },
      error: (error) => {
        console.error('Error resolving image:', error);
        this.loading = false;
        this.hasError = true;
        // Set fallback
        const fallback = this.imageService.getFallbackImage(commonName, scientificName);
        this.imageUrl = fallback.url;
        this.attribution = fallback;
      }
    });
  }

  /**
   * Handle image load error
   */
  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    // If it's not already the fallback, try fallback
    if (!img.src.includes('placeholder')) {
      const fallback = this.imageService.getFallbackImage(this.commonName, this.scientificName);
      img.src = fallback.url;
      this.attribution = fallback;
      this.hasError = true;
    }
  }

  /**
   * Handle successful image load
   */
  onImageLoad(): void {
    this.hasError = false;
  }

  /**
   * Refresh image (useful for retry)
   */
  refresh(): void {
    this.resolveSubject.next({
      commonName: this.commonName,
      scientificName: this.scientificName
    });
  }
}

