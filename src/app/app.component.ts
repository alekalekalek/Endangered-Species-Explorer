import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar.component';
import { SpeciesStoreService } from './services/species-store.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent],
  template: `
    <div class="app-container">
      <app-navbar></app-navbar>
      <main class="main-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    .app-container {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }

    .main-content {
      flex: 1;
      padding-top: 80px; /* Account for fixed navbar */
    }

    @media (max-width: 768px) {
      .main-content {
        padding-top: 60px;
      }
    }
  `]
})
export class AppComponent implements OnInit {
  constructor(private store: SpeciesStoreService) {}

  ngOnInit(): void {
    // Load species data on app initialization
    this.store.loadSpecies();
  }
}




