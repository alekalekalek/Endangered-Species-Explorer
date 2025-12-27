import { TestBed } from '@angular/core/testing';
import { SpeciesStoreService } from './species-store.service';
import { SpeciesApiService } from './species-api.service';
import { of, throwError } from 'rxjs';
import { Species, ConservationStatus, SpeciesCategory, ActionStatus } from '../models';

describe('SpeciesStoreService', () => {
  let service: SpeciesStoreService;
  let apiService: jasmine.SpyObj<SpeciesApiService>;

  const mockSpecies: Species[] = [
    {
      id: '1',
      name: 'Test Species',
      scientificName: 'Testus species',
      category: SpeciesCategory.MAMMAL,
      conservationStatus: ConservationStatus.CRITICAL,
      population: '100',
      habitat: 'Forest',
      description: 'Test description',
      threats: ['Habitat loss'],
      imageUrl: 'test.jpg',
      habitatLocations: []
    }
  ];

  beforeEach(() => {
    const apiSpy = jasmine.createSpyObj('SpeciesApiService', ['getAllSpecies']);

    TestBed.configureTestingModule({
      providers: [
        SpeciesStoreService,
        { provide: SpeciesApiService, useValue: apiSpy }
      ]
    });

    service = TestBed.inject(SpeciesStoreService);
    apiService = TestBed.inject(SpeciesApiService) as jasmine.SpyObj<SpeciesApiService>;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should load species from API', () => {
    apiService.getAllSpecies.and.returnValue(of(mockSpecies));

    service.loadSpecies();

    expect(apiService.getAllSpecies).toHaveBeenCalled();
    expect(service.speciesList().length).toBeGreaterThan(0);
  });

  it('should handle API errors', () => {
    apiService.getAllSpecies.and.returnValue(throwError(() => new Error('API Error')));

    service.loadSpecies();

    expect(service.errorMessage()).toBeTruthy();
  });

  it('should filter species by search query', () => {
    apiService.getAllSpecies.and.returnValue(of(mockSpecies));
    service.loadSpecies();

    service.setSearchQuery('Test');
    const filtered = service.filteredSpecies();

    expect(filtered.length).toBeGreaterThan(0);
    expect(filtered[0].name).toContain('Test');
  });

  it('should filter species by category', () => {
    apiService.getAllSpecies.and.returnValue(of(mockSpecies));
    service.loadSpecies();

    service.setCategoryFilter(SpeciesCategory.MAMMAL);
    const filtered = service.filteredSpecies();

    expect(filtered.every(s => s.category === SpeciesCategory.MAMMAL)).toBeTrue();
  });

  it('should toggle tracking status', () => {
    const speciesId = '1';
    
    service.toggleTracking(speciesId, 'favorited');
    const tracking = service.getTracking(speciesId);

    expect(tracking.favorited).toBeTrue();

    service.toggleTracking(speciesId, 'favorited');
    const trackingAfter = service.getTracking(speciesId);

    expect(trackingAfter.favorited).toBeFalse();
  });

  it('should add conservation action', () => {
    const action = {
      speciesId: '1',
      title: 'Test Action',
      description: 'Test Description',
      status: ActionStatus.PENDING
    };

    service.addAction(action);
    const actions = service.getActionsForSpecies('1');

    expect(actions.length).toBe(1);
    expect(actions[0].title).toBe('Test Action');
  });

  it('should update action status', () => {
    const action = {
      speciesId: '1',
      title: 'Test Action',
      description: 'Test Description',
      status: ActionStatus.PENDING
    };

    service.addAction(action);
    const actions = service.getActionsForSpecies('1');
    const actionId = actions[0].id;

    service.updateActionStatus(actionId, ActionStatus.COMPLETED);
    const updatedActions = service.getActionsForSpecies('1');

    expect(updatedActions[0].status).toBe(ActionStatus.COMPLETED);
  });

  it('should calculate dashboard stats', () => {
    apiService.getAllSpecies.and.returnValue(of(mockSpecies));
    service.loadSpecies();

    service.toggleTracking('1', 'favorited');
    const stats = service.dashboardStats();

    expect(stats.totalSpecies).toBeGreaterThan(0);
    expect(stats.favoritedCount).toBe(1);
  });
});




