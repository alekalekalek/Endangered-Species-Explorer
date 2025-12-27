import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { Species } from '../models';

/**
 * Species API Service
 * Handles all HTTP requests for species data
 * Implements in-memory caching and localStorage persistence
 */
@Injectable({
  providedIn: 'root'
})
export class SpeciesApiService {
  private readonly apiUrl = 'http://localhost:3000/species';
  private readonly cacheKey = 'species_cache';
  private readonly cacheExpiryKey = 'species_cache_expiry';
  private readonly cacheDuration = 5 * 60 * 1000; // 5 minutes

  // In-memory cache
  private memoryCache: Species[] | null = null;
  private memoryCacheTime: number = 0;

  constructor(private http: HttpClient) {
    this.loadCacheFromStorage();
  }

  /**
   * Get all species from API
   * Uses stale-while-revalidate pattern:
   * - Returns cached data immediately if available
   * - Fetches fresh data in background
   * - Updates cache when fresh data arrives
   */
  getAllSpecies(): Observable<Species[]> {
    // Check in-memory cache first
    if (this.memoryCache && this.isCacheValid(this.memoryCacheTime)) {
      // Return cached data immediately, but also fetch fresh data
      this.fetchAndUpdateCache();
      return of(this.memoryCache);
    }

    // Check localStorage cache
    const cached = this.getCachedData();
    if (cached && this.isCacheValid(cached.timestamp)) {
      this.memoryCache = cached.data;
      this.memoryCacheTime = cached.timestamp;
      // Return cached data, fetch fresh in background
      this.fetchAndUpdateCache();
      return of(cached.data);
    }

    // No valid cache, fetch from API
    return this.fetchAndUpdateCache();
  }

  /**
   * Get a single species by ID
   */
  getSpeciesById(id: string): Observable<Species | null> {
    return this.getAllSpecies().pipe(
      map(species => species.find(s => s.id === id) || null)
    );
  }

  /**
   * Fetch species from API and update cache
   */
  private fetchAndUpdateCache(): Observable<Species[]> {
    return this.http.get<Species[]>(this.apiUrl).pipe(
      tap(data => {
        // Update in-memory cache
        this.memoryCache = data;
        this.memoryCacheTime = Date.now();

        // Update localStorage cache
        this.saveCacheToStorage(data);
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('API Error:', error);
        
        // If we have cached data, return it even if stale
        const cached = this.getCachedData();
        if (cached) {
          console.warn('Using stale cache due to API error');
          return of(cached.data);
        }

        // No cache available, return error
        return throwError(() => new Error('Failed to fetch species data and no cache available'));
      })
    );
  }

  /**
   * Check if cache is still valid
   */
  private isCacheValid(timestamp: number): boolean {
    return Date.now() - timestamp < this.cacheDuration;
  }

  /**
   * Get cached data from localStorage
   */
  private getCachedData(): { data: Species[]; timestamp: number } | null {
    try {
      const dataStr = localStorage.getItem(this.cacheKey);
      const expiryStr = localStorage.getItem(this.cacheExpiryKey);
      
      if (dataStr && expiryStr) {
        return {
          data: JSON.parse(dataStr),
          timestamp: parseInt(expiryStr, 10)
        };
      }
    } catch (error) {
      console.error('Error reading cache from localStorage:', error);
    }
    return null;
  }

  /**
   * Save data to localStorage cache
   */
  private saveCacheToStorage(data: Species[]): void {
    try {
      const timestamp = Date.now();
      localStorage.setItem(this.cacheKey, JSON.stringify(data));
      localStorage.setItem(this.cacheExpiryKey, timestamp.toString());
    } catch (error) {
      console.error('Error saving cache to localStorage:', error);
    }
  }

  /**
   * Load cache from localStorage into memory on service initialization
   */
  private loadCacheFromStorage(): void {
    const cached = this.getCachedData();
    if (cached) {
      this.memoryCache = cached.data;
      this.memoryCacheTime = cached.timestamp;
    }
  }

  /**
   * Clear all caches (useful for testing or forced refresh)
   */
  clearCache(): void {
    this.memoryCache = null;
    this.memoryCacheTime = 0;
    localStorage.removeItem(this.cacheKey);
    localStorage.removeItem(this.cacheExpiryKey);
  }
}




