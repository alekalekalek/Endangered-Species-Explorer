# Image Resolution System - Usage Guide

## Overview

The image resolution system automatically fetches species images from Wikipedia/Wikimedia Commons with intelligent caching, verification, and attribution.

## Quick Start

### Basic Usage in Component Template

```typescript
import { SpeciesImageComponent } from './components/species-image/species-image.component';

@Component({
  template: `
    <app-species-image
      [commonName]="'Amur Leopard'"
      [scientificName]="'Panthera pardus orientalis'"
      [altText]="'Amur Leopard'"
      [showConfidence]="false"
    ></app-species-image>
  `,
  imports: [SpeciesImageComponent]
})
```

### Programmatic Usage in Component

```typescript
import { Component, OnInit } from '@angular/core';
import { SpeciesImageService, ImageAttribution } from './services/species-image.service';

@Component({
  selector: 'app-example',
  template: `
    <img [src]="imageUrl" [alt]="speciesName" *ngIf="imageUrl">
    <div *ngIf="attribution">
      <small>
        Image from <a [href]="attribution.pageUrl">{{ attribution.author }}</a>
        • {{ attribution.license }}
      </small>
    </div>
  `
})
export class ExampleComponent implements OnInit {
  imageUrl: string | null = null;
  attribution: ImageAttribution | null = null;
  speciesName = 'Amur Leopard';

  constructor(private imageService: SpeciesImageService) {}

  ngOnInit(): void {
    this.imageService.resolveImage(
      'Amur Leopard',
      'Panthera pardus orientalis'
    ).subscribe({
      next: (attribution) => {
        this.imageUrl = attribution.url;
        this.attribution = attribution;
        console.log('Confidence:', attribution.confidence);
      },
      error: (error) => {
        console.error('Failed to resolve image:', error);
      }
    });
  }
}
```

## Features

### 1. Two-Step Lookup

The service tries scientific name first, then falls back to common name:

```typescript
// Step 1: Try "Panthera pardus orientalis"
// Step 2: If fails, try "Amur Leopard"
this.imageService.resolveImage('Amur Leopard', 'Panthera pardus orientalis')
```

### 2. Automatic Caching

Images are cached in:
- **In-memory cache**: Instant access for current session
- **localStorage**: Persists across page refreshes (30 days expiry)

No need to manually cache - it's automatic!

### 3. Verification & Confidence Scoring

The system verifies that Wikipedia page titles match the species:

```typescript
interface ImageAttribution {
  url: string;
  author: string;
  license: string;
  pageUrl: string;
  confidence: number; // 0.0 to 1.0
}
```

- **High confidence (0.9)**: Page title contains scientific or common name
- **Medium confidence (0.5)**: Partial match
- **Low confidence (0.3)**: Title doesn't match
- **Very low (0.1)**: Fallback placeholder

### 4. Rate Limiting

Built-in rate limiting prevents API abuse:
- Minimum 200ms between requests (5 requests/second max)
- Automatic debouncing in components (300ms default)

### 5. Batch Preloading

Preload images for multiple species efficiently:

```typescript
const species = [
  { commonName: 'Amur Leopard', scientificName: 'Panthera pardus orientalis' },
  { commonName: 'Giant Panda', scientificName: 'Ailuropoda melanoleuca' },
  // ... more species
];

this.imageService.preloadImages(species).subscribe({
  next: (attributions) => {
    console.log(`Loaded ${attributions.length} images`);
    attributions.forEach(attr => {
      console.log(`${attr.url} - Confidence: ${attr.confidence}`);
    });
  }
});
```

## Component Options

### SpeciesImageComponent

```html
<app-species-image
  [commonName]="string"           <!-- Required: Common name -->
  [scientificName]="string"       <!-- Required: Scientific name -->
  [altText]="string"               <!-- Optional: Alt text for image -->
  [showConfidence]="boolean"       <!-- Optional: Show confidence badge (default: false) -->
  [debounceMs]="number"            <!-- Optional: Debounce delay (default: 300ms) -->
></app-species-image>
```

### ImageAttributionComponent

```html
<app-image-attribution
  [attribution]="ImageAttribution" <!-- Required: Attribution object -->
  [showConfidence]="boolean"        <!-- Optional: Show confidence (default: false) -->
></app-image-attribution>
```

## Rate Limiting & Debouncing

### Built-in Rate Limiting

The service automatically limits requests to 5 per second (200ms minimum interval).

### Component Debouncing

Components automatically debounce rapid changes:

```typescript
// If commonName or scientificName changes rapidly,
// the component waits 300ms before making a new request
<app-species-image
  [commonName]="dynamicName"
  [scientificName]="dynamicScientificName"
  [debounceMs]="500"  <!-- Custom debounce delay -->
></app-species-image>
```

### Manual Debouncing in Code

```typescript
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

private resolveSubject = new Subject<string>();

ngOnInit() {
  this.resolveSubject.pipe(
    debounceTime(500) // Wait 500ms after last change
  ).subscribe(query => {
    this.imageService.resolveImage(query, query).subscribe(/* ... */);
  });
}

onInputChange(value: string) {
  this.resolveSubject.next(value);
}
```

## Error Handling

### Automatic Fallback

If Wikipedia lookup fails, the service automatically returns a placeholder:

```typescript
{
  url: 'https://via.placeholder.com/800x400?text=Amur+Leopard',
  author: 'Placeholder',
  license: 'N/A',
  pageUrl: '',
  confidence: 0.1
}
```

### Manual Error Handling

```typescript
this.imageService.resolveImage(commonName, scientificName).subscribe({
  next: (attribution) => {
    if (attribution.confidence < 0.5) {
      console.warn('Low confidence image:', attribution);
      // Optionally retry or use custom fallback
    }
    this.imageUrl = attribution.url;
  },
  error: (error) => {
    // Handle error (fallback is already applied)
    console.error('Image resolution failed:', error);
  }
});
```

## Cache Management

### Clear Cache

```typescript
// Clear all cached images
this.imageService.clearCache();
```

### Cache Expiry

- Cache entries expire after 30 days
- Expired entries are automatically removed
- If localStorage is full, oldest 20% of entries are removed

## Attribution Display

### Required Attribution (License Compliance)

All Wikipedia/Wikimedia images require attribution:

```html
<app-image-attribution [attribution]="attribution"></app-image-attribution>
```

This displays:
- Wikipedia page link
- Author information
- License information (CC BY-SA or Public Domain)
- Optional confidence score

### Custom Attribution Display

```html
<div class="custom-attribution" *ngIf="attribution">
  <p>
    <a [href]="attribution.pageUrl" target="_blank">
      Image from Wikipedia
    </a>
    by {{ attribution.author }}
  </p>
  <p>License: {{ attribution.license }}</p>
  <p *ngIf="attribution.confidence < 0.5" class="warning">
    ⚠️ Low confidence match
  </p>
</div>
```

## Best Practices

1. **Always show attribution**: Required by Wikipedia/Wikimedia licenses
2. **Handle low confidence**: Check `confidence < 0.5` and consider retry
3. **Preload for lists**: Use `preloadImages()` for species lists
4. **Respect rate limits**: Don't bypass the built-in rate limiting
5. **Cache is automatic**: Don't manually cache - the service handles it

## Troubleshooting

### Images Not Loading

1. Check browser console for CORS errors
2. Verify Wikipedia API is accessible
3. Check network tab for failed requests
4. Verify species names are correct

### Low Confidence Scores

1. Verify scientific name spelling
2. Try alternative common names
3. Check Wikipedia page exists for the species
4. Consider manual image URL override

### Cache Issues

1. Clear cache: `this.imageService.clearCache()`
2. Check localStorage quota
3. Verify cache expiry settings

## API Reference

### SpeciesImageService

```typescript
class SpeciesImageService {
  resolveImage(commonName: string, scientificName: string): Observable<ImageAttribution>
  preloadImages(species: Array<{commonName: string, scientificName: string}>): Observable<ImageAttribution[]>
  getFallbackImage(commonName: string, scientificName: string): ImageAttribution
  clearCache(): void
}
```

### ImageAttribution Interface

```typescript
interface ImageAttribution {
  url: string;              // Image URL
  author: string;            // Author/attribution
  license: string;          // License information
  pageUrl: string;          // Wikipedia page URL
  confidence: number;       // 0.0 to 1.0
}
```

