import { Injectable, signal, computed, effect } from '@angular/core';
import { Species, UserTracking, ConservationAction, DashboardStats, ConservationStatus, SpeciesCategory, ActionStatus } from '../models';
import { SpeciesApiService } from './species-api.service';

/**
 * Species Store Service
 * Central state management using Angular Signals
 * Manages:
 * - Species list
 * - Filters (search, category, status)
 * - User tracking (favorites, adopted, followed, learned)
 * - Conservation actions
 * - Derived statistics
 */
@Injectable({
  providedIn: 'root'
})
export class SpeciesStoreService {
  // Core state
  private readonly species = signal<Species[]>([]);
  private readonly loading = signal<boolean>(false);
  private readonly error = signal<string | null>(null);

  // Filter state
  private readonly searchQuery = signal<string>('');
  private readonly selectedCategory = signal<SpeciesCategory | null>(null);
  private readonly selectedStatus = signal<ConservationStatus | null>(null);
  private readonly sortBy = signal<'name' | 'status' | 'category'>('name');

  // User tracking state
  private readonly userTracking = signal<Map<string, UserTracking>>(new Map());
  private readonly conservationActions = signal<ConservationAction[]>([]);

  // Computed signals
  readonly filteredSpecies = computed(() => {
    let result = this.species();

    // Apply search filter
    const query = this.searchQuery().toLowerCase();
    if (query) {
      result = result.filter(species =>
        species.name.toLowerCase().includes(query) ||
        species.scientificName.toLowerCase().includes(query) ||
        species.description.toLowerCase().includes(query)
      );
    }

    // Apply category filter
    const category = this.selectedCategory();
    if (category) {
      result = result.filter(species => species.category === category);
    }

    // Apply status filter
    const status = this.selectedStatus();
    if (status) {
      result = result.filter(species => species.conservationStatus === status);
    }

    // Apply sorting
    const sort = this.sortBy();
    result = [...result].sort((a, b) => {
      switch (sort) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'status':
          return a.conservationStatus.localeCompare(b.conservationStatus);
        case 'category':
          return a.category.localeCompare(b.category);
        default:
          return 0;
      }
    });

    return result;
  });

  readonly dashboardStats = computed((): DashboardStats => {
    const allSpecies = this.species();
    const tracking = this.userTracking();
    const actions = this.conservationActions();

    // Count tracking
    let favoritedCount = 0;
    let adoptedCount = 0;
    let followedCount = 0;
    let learnedCount = 0;

    tracking.forEach(track => {
      if (track.favorited) favoritedCount++;
      if (track.adopted) adoptedCount++;
      if (track.followed) followedCount++;
      if (track.learned) learnedCount++;
    });

    // Count actions
    const actionsCompleted = actions.filter(a => a.status === ActionStatus.COMPLETED).length;
    const actionsInProgress = actions.filter(a => a.status === ActionStatus.IN_PROGRESS).length;
    const actionsPending = actions.filter(a => a.status === ActionStatus.PENDING).length;

    // Status distribution
    const statusDistribution: Record<ConservationStatus, number> = {
      [ConservationStatus.CRITICAL]: 0,
      [ConservationStatus.ENDANGERED]: 0,
      [ConservationStatus.VULNERABLE]: 0,
      [ConservationStatus.NEAR_THREATENED]: 0,
      [ConservationStatus.LEAST_CONCERN]: 0,
      [ConservationStatus.DATA_DEFICIENT]: 0
    };

    // Category distribution
    const categoryDistribution: Record<SpeciesCategory, number> = {
      [SpeciesCategory.MAMMAL]: 0,
      [SpeciesCategory.BIRD]: 0,
      [SpeciesCategory.REPTILE]: 0,
      [SpeciesCategory.AMPHIBIAN]: 0,
      [SpeciesCategory.FISH]: 0,
      [SpeciesCategory.INVERTEBRATE]: 0,
      [SpeciesCategory.PLANT]: 0
    };

    allSpecies.forEach(species => {
      statusDistribution[species.conservationStatus]++;
      categoryDistribution[species.category]++;
    });

    return {
      totalSpecies: allSpecies.length,
      favoritedCount,
      adoptedCount,
      followedCount,
      learnedCount,
      actionsCompleted,
      actionsInProgress,
      actionsPending,
      statusDistribution,
      categoryDistribution
    };
  });

  // Public readonly accessors
  readonly speciesList = this.species.asReadonly();
  readonly isLoading = this.loading.asReadonly();
  readonly errorMessage = this.error.asReadonly();
  readonly currentSearchQuery = this.searchQuery.asReadonly();
  readonly currentCategory = this.selectedCategory.asReadonly();
  readonly currentStatus = this.selectedStatus.asReadonly();
  readonly currentSortBy = this.sortBy.asReadonly();
  readonly tracking = this.userTracking.asReadonly();
  readonly actions = this.conservationActions.asReadonly();

  constructor(private apiService: SpeciesApiService) {
    // Load user tracking and actions from localStorage on initialization
    this.loadUserDataFromStorage();

    // Persist user data to localStorage whenever it changes
    effect(() => {
      const tracking = this.userTracking();
      const actions = this.conservationActions();
      this.saveUserDataToStorage(tracking, actions);
    });
  }

  /**
   * Load species from API
   */
  loadSpecies(): void {
    this.loading.set(true);
    this.error.set(null);

    this.apiService.getAllSpecies().subscribe({
      next: (species) => {
        this.species.set(species);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.message || 'Failed to load species');
        this.loading.set(false);
      }
    });
  }

  /**
   * Get species by ID
   */
  getSpeciesById(id: string): Species | undefined {
    return this.species().find(s => s.id === id);
  }

  /**
   * Set search query
   */
  setSearchQuery(query: string): void {
    this.searchQuery.set(query);
  }

  /**
   * Set category filter
   */
  setCategoryFilter(category: SpeciesCategory | null): void {
    this.selectedCategory.set(category);
  }

  /**
   * Set status filter
   */
  setStatusFilter(status: ConservationStatus | null): void {
    this.selectedStatus.set(status);
  }

  /**
   * Set sort order
   */
  setSortBy(sort: 'name' | 'status' | 'category'): void {
    this.sortBy.set(sort);
  }

  /**
   * Clear all filters
   */
  clearFilters(): void {
    this.searchQuery.set('');
    this.selectedCategory.set(null);
    this.selectedStatus.set(null);
    this.sortBy.set('name');
  }

  /**
   * Toggle tracking status for a species
   */
  toggleTracking(speciesId: string, type: 'favorited' | 'adopted' | 'followed' | 'learned'): void {
    const tracking = new Map(this.userTracking());
    const current = tracking.get(speciesId) || {
      speciesId,
      favorited: false,
      adopted: false,
      followed: false,
      learned: false
    };

    current[type] = !current[type];
    tracking.set(speciesId, current);
    this.userTracking.set(tracking);
  }

  /**
   * Get tracking status for a species
   */
  getTracking(speciesId: string): UserTracking {
    return this.userTracking().get(speciesId) || {
      speciesId,
      favorited: false,
      adopted: false,
      followed: false,
      learned: false
    };
  }

  /**
   * Get all favorited species
   */
  getFavoritedSpecies(): Species[] {
    const tracking = this.userTracking();
    const favoritedIds = Array.from(tracking.values())
      .filter(t => t.favorited)
      .map(t => t.speciesId);
    return this.species().filter(s => favoritedIds.includes(s.id));
  }

  /**
   * Get all adopted species
   */
  getAdoptedSpecies(): Species[] {
    const tracking = this.userTracking();
    const adoptedIds = Array.from(tracking.values())
      .filter(t => t.adopted)
      .map(t => t.speciesId);
    return this.species().filter(s => adoptedIds.includes(s.id));
  }

  /**
   * Add a conservation action
   */
  addAction(action: Omit<ConservationAction, 'id' | 'createdAt' | 'updatedAt'>): void {
    const newAction: ConservationAction = {
      ...action,
      id: `action_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.conservationActions.update(actions => [...actions, newAction]);
  }

  /**
   * Update action status
   */
  updateActionStatus(actionId: string, status: ActionStatus): void {
    this.conservationActions.update(actions =>
      actions.map(action =>
        action.id === actionId
          ? { ...action, status, updatedAt: new Date().toISOString() }
          : action
      )
    );
  }

  /**
   * Delete an action
   */
  deleteAction(actionId: string): void {
    this.conservationActions.update(actions =>
      actions.filter(action => action.id !== actionId)
    );
  }

  /**
   * Get actions for a specific species
   */
  getActionsForSpecies(speciesId: string): ConservationAction[] {
    return this.conservationActions().filter(action => action.speciesId === speciesId);
  }

  /**
   * Save user data to localStorage
   */
  private saveUserDataToStorage(tracking: Map<string, UserTracking>, actions: ConservationAction[]): void {
    try {
      const trackingArray = Array.from(tracking.values());
      localStorage.setItem('user_tracking', JSON.stringify(trackingArray));
      localStorage.setItem('conservation_actions', JSON.stringify(actions));
    } catch (error) {
      console.error('Error saving user data to localStorage:', error);
    }
  }

  /**
   * Load user data from localStorage
   */
  private loadUserDataFromStorage(): void {
    try {
      const trackingStr = localStorage.getItem('user_tracking');
      const actionsStr = localStorage.getItem('conservation_actions');

      if (trackingStr) {
        const trackingArray: UserTracking[] = JSON.parse(trackingStr);
        const trackingMap = new Map<string, UserTracking>();
        trackingArray.forEach(t => trackingMap.set(t.speciesId, t));
        this.userTracking.set(trackingMap);
      }

      if (actionsStr) {
        const actions: ConservationAction[] = JSON.parse(actionsStr);
        this.conservationActions.set(actions);
      }
    } catch (error) {
      console.error('Error loading user data from localStorage:', error);
    }
  }
}




