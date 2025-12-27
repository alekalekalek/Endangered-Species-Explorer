import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SpeciesCardComponent } from './species-card.component';
import { Species, ConservationStatus, SpeciesCategory } from '../../models';

describe('SpeciesCardComponent', () => {
  let component: SpeciesCardComponent;
  let fixture: ComponentFixture<SpeciesCardComponent>;

  const mockSpecies: Species = {
    id: '1',
    name: 'Test Species',
    scientificName: 'Testus species',
    category: SpeciesCategory.MAMMAL,
    conservationStatus: ConservationStatus.CRITICAL,
    population: '100',
    habitat: 'Forest',
    description: 'Test description that is long enough to test the slice pipe',
    threats: ['Habitat loss'],
    imageUrl: 'test.jpg',
    habitatLocations: []
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SpeciesCardComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(SpeciesCardComponent);
    component = fixture.componentInstance;
    component.species = mockSpecies;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display species name', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Test Species');
  });

  it('should display scientific name', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Testus species');
  });

  it('should get correct status class', () => {
    const statusClass = component.getStatusClass(ConservationStatus.CRITICAL);
    expect(statusClass).toBe('badge-critical');
  });

  it('should handle image error', () => {
    const event = {
      target: {
        src: 'test.jpg'
      }
    } as any;

    component.onImageError(event);
    expect(event.target.src).toContain('placeholder');
  });
});




