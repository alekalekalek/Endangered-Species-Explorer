/**
 * Conservation Status Enum
 * Represents the IUCN Red List categories
 */
export enum ConservationStatus {
  CRITICAL = 'CR',
  ENDANGERED = 'EN',
  VULNERABLE = 'VU',
  NEAR_THREATENED = 'NT',
  LEAST_CONCERN = 'LC',
  DATA_DEFICIENT = 'DD'
}

/**
 * Species Category Enum
 */
export enum SpeciesCategory {
  MAMMAL = 'Mammal',
  BIRD = 'Bird',
  REPTILE = 'Reptile',
  AMPHIBIAN = 'Amphibian',
  FISH = 'Fish',
  INVERTEBRATE = 'Invertebrate',
  PLANT = 'Plant'
}

/**
 * Tracking Status Enum
 * Represents user engagement with species
 */
export enum TrackingStatus {
  FAVORITED = 'favorited',
  ADOPTED = 'adopted',
  FOLLOWED = 'followed',
  LEARNED = 'learned'
}

/**
 * Action Status Enum
 * Represents the status of conservation actions
 */
export enum ActionStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed'
}

/**
 * Geographic coordinates for species habitat
 */
export interface Coordinates {
  lat: number;
  lng: number;
}

/**
 * Species habitat location
 */
export interface HabitatLocation {
  name: string;
  coordinates: Coordinates;
  region: string;
}

/**
 * Conservation Action
 * User-created actions related to species conservation
 */
export interface ConservationAction {
  id: string;
  speciesId: string;
  title: string;
  description: string;
  status: ActionStatus;
  createdAt: string;
  updatedAt: string;
}

/**
 * Species Model
 * Main data model for endangered species
 */
export interface Species {
  id: string;
  name: string;
  scientificName: string;
  category: SpeciesCategory;
  conservationStatus: ConservationStatus;
  population: string;
  habitat: string;
  description: string;
  threats: string[];
  imageUrl: string;
  habitatLocations: HabitatLocation[];
  yearAssessed?: number;
}

/**
 * User Tracking Data
 * Tracks user engagement with species
 */
export interface UserTracking {
  speciesId: string;
  favorited: boolean;
  adopted: boolean;
  followed: boolean;
  learned: boolean;
}

/**
 * Dashboard Statistics
 * Derived stats for the dashboard view
 */
export interface DashboardStats {
  totalSpecies: number;
  favoritedCount: number;
  adoptedCount: number;
  followedCount: number;
  learnedCount: number;
  actionsCompleted: number;
  actionsInProgress: number;
  actionsPending: number;
  statusDistribution: Record<ConservationStatus, number>;
  categoryDistribution: Record<SpeciesCategory, number>;
}




