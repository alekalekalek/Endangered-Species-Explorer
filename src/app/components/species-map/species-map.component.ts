import { Component, Input, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Species, ConservationStatus } from '../../models';
import * as L from 'leaflet';

/**
 * Species Map Component
 * Interactive Leaflet map showing species habitat locations
 * This is the "interesting challenge" feature:
 * - Displays markers for species habitat locations
 * - Filters markers by conservation status
 * - Clicking a marker opens species details
 * - Reactive updates when filters change
 */
@Component({
  selector: 'app-species-map',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="map-container">
      <div class="map-controls">
        <label>
          <input
            type="checkbox"
            [(ngModel)]="showCritical"
            (change)="updateMap()"
          />
          Critical
        </label>
        <label>
          <input
            type="checkbox"
            [(ngModel)]="showEndangered"
            (change)="updateMap()"
          />
          Endangered
        </label>
        <label>
          <input
            type="checkbox"
            [(ngModel)]="showVulnerable"
            (change)="updateMap()"
          />
          Vulnerable
        </label>
        <label>
          <input
            type="checkbox"
            [(ngModel)]="showAll"
            (change)="toggleShowAll()"
          />
          Show All
        </label>
      </div>
      <div id="species-map" class="leaflet-container"></div>
    </div>
  `,
  styles: [`
    .map-container {
      position: relative;
      margin-top: 1rem;
    }

    .map-controls {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
      margin-bottom: 1rem;
      padding: 1rem;
      background-color: var(--bg-color);
      border-radius: 8px;
    }

    .map-controls label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
      font-size: 0.875rem;
    }

    .map-controls input[type="checkbox"] {
      width: auto;
      cursor: pointer;
    }

    #species-map {
      height: 400px;
      width: 100%;
      border-radius: 8px;
      z-index: 0;
    }

    @media (max-width: 768px) {
      .map-controls {
        flex-direction: column;
        gap: 0.5rem;
      }
    }
  `]
})
export class SpeciesMapComponent implements OnInit, AfterViewInit, OnDestroy {
  @Input() species: Species[] = [];
  @Input() selectedSpeciesId?: string;

  private map: L.Map | null = null;
  private markers: L.Marker[] = [];
  private markerLayer: L.LayerGroup | null = null;

  showCritical = true;
  showEndangered = true;
  showVulnerable = true;
  showAll = true;

  ngOnInit(): void {
    // Initialize checkboxes based on showAll
    if (this.showAll) {
      this.showCritical = true;
      this.showEndangered = true;
      this.showVulnerable = true;
    }
  }

  ngAfterViewInit(): void {
    this.initMap();
    this.updateMap();
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
  }

  private initMap(): void {
    // Initialize Leaflet map
    this.map = L.map('species-map', {
      center: [20, 0],
      zoom: 2,
      zoomControl: true
    });

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(this.map);

    // Create marker layer group
    this.markerLayer = L.layerGroup().addTo(this.map);
  }

  updateMap(): void {
    if (!this.map || !this.markerLayer) return;

    // Clear existing markers
    this.markerLayer.clearLayers();
    this.markers = [];

    // Filter species based on checkboxes
    const filteredSpecies = this.species.filter(species => {
      if (this.showAll) return true;
      
      const status = species.conservationStatus;
      return (
        (status === ConservationStatus.CRITICAL && this.showCritical) ||
        (status === ConservationStatus.ENDANGERED && this.showEndangered) ||
        (status === ConservationStatus.VULNERABLE && this.showVulnerable)
      );
    });

    // Add markers for each species location
    filteredSpecies.forEach(species => {
      species.habitatLocations.forEach(location => {
        const marker = this.createMarker(species, location);
        if (marker) {
          this.markerLayer!.addLayer(marker);
          this.markers.push(marker);
        }
      });
    });

    // Fit map to show all markers
    if (this.markers.length > 0) {
      const bounds = L.latLngBounds(this.markers.map(m => m.getLatLng()));
      this.map.fitBounds(bounds, { padding: [50, 50] });
    }
  }

  private createMarker(species: Species, location: { name: string; coordinates: { lat: number; lng: number } }): L.Marker | null {
    const { lat, lng } = location.coordinates;
    
    if (isNaN(lat) || isNaN(lng)) return null;

    // Choose icon color based on conservation status
    const iconColor = this.getStatusColor(species.conservationStatus);
    
    const icon = L.divIcon({
      className: 'custom-marker',
      html: `<div style="
        background-color: ${iconColor};
        width: 20px;
        height: 20px;
        border-radius: 50%;
        border: 2px solid white;
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
      "></div>`,
      iconSize: [20, 20],
      iconAnchor: [10, 10]
    });

    const marker = L.marker([lat, lng], { icon })
      .bindPopup(`
        <div style="text-align: center;">
          <strong>${species.name}</strong><br>
          <em>${species.scientificName}</em><br>
          <span style="color: ${iconColor}; font-weight: bold;">${species.conservationStatus}</span><br>
          <small>${location.name}</small><br>
          <a href="/species/${species.id}" style="color: ${iconColor};">View Details →</a>
        </div>
      `);

    // Add click handler to navigate to species details
    marker.on('click', () => {
      window.location.href = `/species/${species.id}`;
    });

    return marker;
  }

  private getStatusColor(status: ConservationStatus): string {
    const colorMap: Record<ConservationStatus, string> = {
      [ConservationStatus.CRITICAL]: '#d32f2f',
      [ConservationStatus.ENDANGERED]: '#f57c00',
      [ConservationStatus.VULNERABLE]: '#fbc02d',
      [ConservationStatus.NEAR_THREATENED]: '#1976d2',
      [ConservationStatus.LEAST_CONCERN]: '#388e3c',
      [ConservationStatus.DATA_DEFICIENT]: '#757575'
    };
    return colorMap[status] || '#757575';
  }

  toggleShowAll(): void {
    if (this.showAll) {
      this.showCritical = true;
      this.showEndangered = true;
      this.showVulnerable = true;
    }
    this.updateMap();
  }
}

