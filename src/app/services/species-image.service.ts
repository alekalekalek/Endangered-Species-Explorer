import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { map, catchError, shareReplay } from 'rxjs/operators';

/**
 * Image Attribution Information
 */
export interface ImageAttribution {
  url: string;
  author: string;
  license: string;
  pageUrl: string;
  confidence: number;
}

/**
 * Wikipedia API Response Types
 */
interface WikipediaPage {
  pageid: number;
  title: string;
  missing?: boolean;
  thumbnail?: {
    source: string;
    width: number;
    height: number;
  };
  original?: {
    source: string;
    width: number;
    height: number;
  };
}

interface WikipediaQueryResponse {
  query: {
    pages: Record<string, WikipediaPage>;
  };
}

/**
 * Species Image Resolution Service
 * 
 * Fetches images from Wikipedia/Wikimedia Commons with:
 * - Two-step lookup (scientific name → common name)
 * - Caching (localStorage + in-memory)
 * - Verification to reduce mismatches
 * - Attribution tracking
 * - Fallback to placeholder
 */
@Injectable({
  providedIn: 'root'
})
export class SpeciesImageService {
  private readonly WIKIPEDIA_API = 'https://en.wikipedia.org/api/rest_v1/page/summary';
  private readonly WIKIMEDIA_API = 'https://en.wikipedia.org/w/api.php';
  private readonly CACHE_KEY_PREFIX = 'species_image_';
  private readonly CACHE_EXPIRY_DAYS = 30;
  
  // In-memory cache
  private memoryCache = new Map<string, ImageAttribution>();
  
  // Rate limiting: track last request time
  private lastRequestTime = 0;
  private readonly MIN_REQUEST_INTERVAL = 200; // 200ms between requests (5 req/sec max)

  constructor(private http: HttpClient) {
    this.loadCacheFromStorage();
  }

  /**
   * Resolve image URL for a species
   * @param commonName Common name of the species
   * @param scientificName Scientific name of the species
   * @returns Observable with image attribution
   */
  resolveImage(commonName: string, scientificName: string): Observable<ImageAttribution> {
    const cacheKey = this.getCacheKey(commonName, scientificName);
    
    // Check in-memory cache first
    const cached = this.memoryCache.get(cacheKey);
    if (cached) {
      return of(cached);
    }

    // Check localStorage cache
    const stored = this.getCachedFromStorage(cacheKey);
    if (stored && this.isCacheValid(stored)) {
      this.memoryCache.set(cacheKey, stored.data);
      return of(stored.data);
    }

    // Fetch from Wikipedia
    return this.fetchFromWikipedia(commonName, scientificName).pipe(
      map(attribution => {
        // Cache the result
        this.memoryCache.set(cacheKey, attribution);
        this.saveCacheToStorage(cacheKey, attribution);
        return attribution;
      }),
      catchError(error => {
        console.warn(`Failed to fetch image for ${commonName}:`, error);
        // Return fallback
        return of(this.getFallbackImage(commonName, scientificName));
      }),
      shareReplay(1)
    );
  }

  /**
   * Fetch image from Wikipedia using two-step lookup
   */
  private fetchFromWikipedia(commonName: string, scientificName: string): Observable<ImageAttribution> {
    // Step 1: Try scientific name first
    return this.fetchWikipediaPage(scientificName).pipe(
      map(page => this.verifyAndExtractImage(page, commonName, scientificName, true)),
      catchError(() => {
        // Step 2: Fallback to common name
        return this.fetchWikipediaPage(commonName).pipe(
          map(page => this.verifyAndExtractImage(page, commonName, scientificName, false))
        );
      })
    );
  }

  /**
   * Fetch Wikipedia page summary
   */
  private fetchWikipediaPage(query: string): Observable<WikipediaPage> {
    // Rate limiting: ensure minimum interval between requests
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;
    if (timeSinceLastRequest < this.MIN_REQUEST_INTERVAL) {
      // Wait before making request
      return new Observable(observer => {
        setTimeout(() => {
          this.makeWikipediaRequest(query).subscribe(observer);
        }, this.MIN_REQUEST_INTERVAL - timeSinceLastRequest);
      });
    }

    return this.makeWikipediaRequest(query);
  }

  /**
   * Make actual Wikipedia API request
   */
  private makeWikipediaRequest(query: string): Observable<WikipediaPage> {
    this.lastRequestTime = Date.now();
    
    const url = `${this.WIKIPEDIA_API}/${encodeURIComponent(query)}`;
    
    return this.http.get<any>(url, {
      headers: {
        'Accept': 'application/json'
      }
    }).pipe(
      map(response => {
        if (response.thumbnail || response.original) {
          return {
            pageid: response.pageid,
            title: response.title,
            thumbnail: response.thumbnail,
            original: response.original
          } as WikipediaPage;
        }
        throw new Error('No image found');
      }),
      catchError(error => {
        // Try alternative API endpoint for better image quality
        return this.fetchFromWikimediaAPI(query);
      })
    );
  }

  /**
   * Fetch from Wikimedia API (alternative method with better image quality)
   */
  private fetchFromWikimediaAPI(query: string): Observable<WikipediaPage> {
    const params = new URLSearchParams({
      action: 'query',
      format: 'json',
      titles: query,
      prop: 'pageimages|pageprops',
      pithumbsize: '800',
      piprop: 'thumbnail|original',
      origin: '*'
    });

    return this.http.get<WikipediaQueryResponse>(
      `${this.WIKIMEDIA_API}?${params.toString()}`,
      { headers: { 'Accept': 'application/json' } }
    ).pipe(
      map(response => {
        const pages = response.query?.pages;
        if (!pages) {
          throw new Error('No pages found');
        }

        const page = Object.values(pages)[0];
        if (!page || page.missing) {
          throw new Error('Page not found');
        }

        if (!page.thumbnail && !page.original) {
          throw new Error('No image found');
        }

        return {
          pageid: page.pageid,
          title: page.title,
          thumbnail: page.thumbnail,
          original: page.original
        } as WikipediaPage;
      })
    );
  }

  /**
   * Verify page matches species and extract image
   */
  private verifyAndExtractImage(
    page: WikipediaPage,
    commonName: string,
    scientificName: string,
    usedScientificName: boolean
  ): ImageAttribution {
    // Normalize names for comparison
    const normalizedCommon = this.normalizeName(commonName);
    const normalizedScientific = this.normalizeName(scientificName);
    const normalizedTitle = this.normalizeName(page.title);

    // Verify the page title contains at least one of the names
    const containsCommon = normalizedTitle.includes(normalizedCommon);
    const containsScientific = normalizedTitle.includes(normalizedScientific);
    
    let confidence = 0.9; // High confidence if verification passes
    
    if (!containsCommon && !containsScientific) {
      // Low confidence if title doesn't match
      confidence = 0.3;
    } else if (usedScientificName && !containsScientific) {
      // Lower confidence if we used scientific name but title doesn't contain it
      confidence = 0.5;
    }

    // Prefer original over thumbnail for better quality
    const imageUrl = page.original?.source || page.thumbnail?.source;
    
    if (!imageUrl) {
      throw new Error('No image URL found');
    }

    // Construct Wikipedia page URL
    const pageUrl = `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title)}`;

    return {
      url: imageUrl,
      author: 'Wikimedia Commons',
      license: 'CC BY-SA or Public Domain',
      pageUrl: pageUrl,
      confidence: confidence
    };
  }

  /**
   * Normalize name for comparison (remove special chars, lowercase)
   */
  private normalizeName(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Get fallback image when Wikipedia lookup fails
   */
  getFallbackImage(commonName: string, scientificName: string): ImageAttribution {
    return {
      url: `https://via.placeholder.com/800x400?text=${encodeURIComponent(commonName)}`,
      author: 'Placeholder',
      license: 'N/A',
      pageUrl: '',
      confidence: 0.1
    };
  }

  /**
   * Get cache key for species
   */
  private getCacheKey(commonName: string, scientificName: string): string {
    return `${this.CACHE_KEY_PREFIX}${this.normalizeName(scientificName)}_${this.normalizeName(commonName)}`;
  }

  /**
   * Check if cached data is still valid
   */
  private isCacheValid(cached: { data: ImageAttribution; timestamp: number }): boolean {
    const age = Date.now() - cached.timestamp;
    const maxAge = this.CACHE_EXPIRY_DAYS * 24 * 60 * 60 * 1000;
    return age < maxAge;
  }

  /**
   * Get cached data from localStorage
   */
  private getCachedFromStorage(key: string): { data: ImageAttribution; timestamp: number } | null {
    try {
      const stored = localStorage.getItem(key);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error reading cache from localStorage:', error);
    }
    return null;
  }

  /**
   * Save data to localStorage cache
   */
  private saveCacheToStorage(key: string, data: ImageAttribution): void {
    try {
      const cacheEntry = {
        data: data,
        timestamp: Date.now()
      };
      localStorage.setItem(key, JSON.stringify(cacheEntry));
    } catch (error) {
      console.error('Error saving cache to localStorage:', error);
      // If storage is full, clear old entries
      this.clearOldCacheEntries();
    }
  }

  /**
   * Load cache from localStorage into memory
   */
  private loadCacheFromStorage(): void {
    try {
      const keys = Object.keys(localStorage);
      const cacheKeys = keys.filter(key => key.startsWith(this.CACHE_KEY_PREFIX));
      
      cacheKeys.forEach(key => {
        const cached = this.getCachedFromStorage(key);
        if (cached && this.isCacheValid(cached)) {
          this.memoryCache.set(key, cached.data);
        } else if (cached) {
          // Remove expired cache
          localStorage.removeItem(key);
        }
      });
    } catch (error) {
      console.error('Error loading cache from localStorage:', error);
    }
  }

  /**
   * Clear old cache entries if storage is full
   */
  private clearOldCacheEntries(): void {
    try {
      const keys = Object.keys(localStorage);
      const cacheKeys = keys.filter(key => key.startsWith(this.CACHE_KEY_PREFIX));
      
      // Sort by timestamp (oldest first) and remove oldest 20%
      const entries = cacheKeys.map(key => ({
        key,
        timestamp: this.getCachedFromStorage(key)?.timestamp || 0
      })).sort((a, b) => a.timestamp - b.timestamp);
      
      const toRemove = Math.floor(entries.length * 0.2);
      entries.slice(0, toRemove).forEach(entry => {
        localStorage.removeItem(entry.key);
      });
    } catch (error) {
      console.error('Error clearing old cache:', error);
    }
  }

  /**
   * Clear all cached images (useful for testing or forced refresh)
   */
  clearCache(): void {
    this.memoryCache.clear();
    const keys = Object.keys(localStorage);
    keys.filter(key => key.startsWith(this.CACHE_KEY_PREFIX))
        .forEach(key => localStorage.removeItem(key));
  }

  /**
   * Preload images for multiple species (useful for batch operations)
   */
  preloadImages(species: Array<{ commonName: string; scientificName: string }>): Observable<ImageAttribution[]> {
    const requests = species.map(s => 
      this.resolveImage(s.commonName, s.scientificName).pipe(
        catchError(() => of(this.getFallbackImage(s.commonName, s.scientificName)))
      )
    );

    // Process with delay to respect rate limits
    return new Observable(observer => {
      const results: ImageAttribution[] = [];
      let index = 0;

      const processNext = () => {
        if (index >= requests.length) {
          observer.next(results);
          observer.complete();
          return;
        }

        requests[index].subscribe({
          next: (attribution) => {
            results.push(attribution);
            index++;
            // Add delay between requests
            setTimeout(processNext, this.MIN_REQUEST_INTERVAL);
          },
          error: (error) => {
            results.push(this.getFallbackImage(species[index].commonName, species[index].scientificName));
            index++;
            setTimeout(processNext, this.MIN_REQUEST_INTERVAL);
          }
        });
      };

      processNext();
    });
  }
}

