import { Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SpeciesStoreService } from '../../services/species-store.service';
import { ChartComponent } from '../../components/chart/chart.component';
import { ConservationStatus, SpeciesCategory } from '../../models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, ChartComponent],
  template: `
    <div class="dashboard-container">
      <div class="container">
        <div class="dashboard-header">
          <h1 class="page-title">Dashboard</h1>
          <p class="page-subtitle">Track your conservation journey</p>
        </div>

        <div class="stats-overview">
          <div class="stat-card">
            <div class="stat-icon">❤️</div>
            <div class="stat-value">{{ stats.favoritedCount }}</div>
            <div class="stat-label">Favorited</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">🏠</div>
            <div class="stat-value">{{ stats.adoptedCount }}</div>
            <div class="stat-label">Adopted</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">👁️</div>
            <div class="stat-value">{{ stats.followedCount }}</div>
            <div class="stat-label">Following</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">📚</div>
            <div class="stat-value">{{ stats.learnedCount }}</div>
            <div class="stat-label">Learned</div>
          </div>
        </div>

        <div class="progress-section">
          <h2 class="section-title">Progress</h2>
          <div class="progress-cards">
            <div class="progress-card card">
              <h3>Tracking Progress</h3>
              <div class="progress-item">
                <div class="progress-label">
                  <span>Favorited</span>
                  <span>{{ favoritedPercentage }}%</span>
                </div>
                <div class="progress-bar">
                  <div class="progress-fill" [style.width.%]="favoritedPercentage"></div>
                </div>
              </div>
              <div class="progress-item">
                <div class="progress-label">
                  <span>Adopted</span>
                  <span>{{ adoptedPercentage }}%</span>
                </div>
                <div class="progress-bar">
                  <div class="progress-fill" [style.width.%]="adoptedPercentage"></div>
                </div>
              </div>
              <div class="progress-item">
                <div class="progress-label">
                  <span>Followed</span>
                  <span>{{ followedPercentage }}%</span>
                </div>
                <div class="progress-bar">
                  <div class="progress-fill" [style.width.%]="followedPercentage"></div>
                </div>
              </div>
              <div class="progress-item">
                <div class="progress-label">
                  <span>Learned</span>
                  <span>{{ learnedPercentage }}%</span>
                </div>
                <div class="progress-bar">
                  <div class="progress-fill" [style.width.%]="learnedPercentage"></div>
                </div>
              </div>
            </div>

            <div class="progress-card card">
              <h3>Action Progress</h3>
              <div class="progress-item">
                <div class="progress-label">
                  <span>Completed</span>
                  <span>{{ actionsCompletedPercentage }}%</span>
                </div>
                <div class="progress-bar">
                  <div class="progress-fill completed" [style.width.%]="actionsCompletedPercentage"></div>
                </div>
              </div>
              <div class="progress-item">
                <div class="progress-label">
                  <span>In Progress</span>
                  <span>{{ actionsInProgressPercentage }}%</span>
                </div>
                <div class="progress-bar">
                  <div class="progress-fill in-progress" [style.width.%]="actionsInProgressPercentage"></div>
                </div>
              </div>
              <div class="progress-item">
                <div class="progress-label">
                  <span>Pending</span>
                  <span>{{ actionsPendingPercentage }}%</span>
                </div>
                <div class="progress-bar">
                  <div class="progress-fill pending" [style.width.%]="actionsPendingPercentage"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="charts-section">
          <h2 class="section-title">Data Visualization</h2>
          <div class="charts-grid">
            <div class="chart-card card">
              <app-chart
                [type]="'doughnut'"
                [data]="statusChartData"
                [title]="'Conservation Status Distribution'"
              ></app-chart>
            </div>

            <div class="chart-card card">
              <app-chart
                [type]="'bar'"
                [data]="categoryChartData"
                [title]="'Species by Category'"
              ></app-chart>
            </div>

            <div class="chart-card card">
              <app-chart
                [type]="'bar'"
                [data]="trackingChartData"
                [title]="'Your Tracking Overview'"
              ></app-chart>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 2rem 0;
    }

    .dashboard-header {
      text-align: center;
      margin-bottom: 3rem;
    }

    .page-title {
      font-size: 2.5rem;
      font-weight: 700;
      margin-bottom: 0.5rem;
      color: var(--text-primary);
    }

    .page-subtitle {
      font-size: 1.125rem;
      color: var(--text-secondary);
    }

    .stats-overview {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1.5rem;
      margin-bottom: 3rem;
    }

    .stat-card {
      background: var(--card-bg);
      padding: 2rem;
      border-radius: 8px;
      text-align: center;
      box-shadow: var(--shadow);
    }

    .stat-icon {
      font-size: 2.5rem;
      margin-bottom: 0.5rem;
    }

    .stat-value {
      font-size: 2.5rem;
      font-weight: 700;
      color: var(--primary-color);
      margin-bottom: 0.5rem;
    }

    .stat-label {
      font-size: 1rem;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    .progress-section {
      margin-bottom: 3rem;
    }

    .section-title {
      font-size: 2rem;
      font-weight: 600;
      margin-bottom: 2rem;
      color: var(--text-primary);
    }

    .progress-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 2rem;
    }

    .progress-card h3 {
      font-size: 1.25rem;
      font-weight: 600;
      margin-bottom: 1.5rem;
      color: var(--text-primary);
    }

    .progress-item {
      margin-bottom: 1.5rem;
    }

    .progress-label {
      display: flex;
      justify-content: space-between;
      margin-bottom: 0.5rem;
      font-size: 0.875rem;
      color: var(--text-secondary);
    }

    .progress-bar {
      height: 8px;
      background-color: var(--bg-color);
      border-radius: 4px;
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      background-color: var(--primary-color);
      transition: width 0.3s ease;
    }

    .progress-fill.completed {
      background-color: var(--success-color);
    }

    .progress-fill.in-progress {
      background-color: var(--warning-color);
    }

    .progress-fill.pending {
      background-color: var(--text-secondary);
    }

    .charts-section {
      margin-bottom: 3rem;
    }

    .charts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
      gap: 2rem;
    }

    .chart-card {
      padding: 1.5rem;
    }

    @media (max-width: 768px) {
      .page-title {
        font-size: 2rem;
      }

      .stats-overview {
        grid-template-columns: repeat(2, 1fr);
      }

      .progress-cards {
        grid-template-columns: 1fr;
      }

      .charts-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class DashboardComponent {
  constructor(public store: SpeciesStoreService) {}

  get stats() {
    return this.store.dashboardStats();
  }

  get favoritedPercentage(): number {
    const total = this.stats.totalSpecies;
    return total > 0 ? Math.round((this.stats.favoritedCount / total) * 100) : 0;
  }

  get adoptedPercentage(): number {
    const total = this.stats.totalSpecies;
    return total > 0 ? Math.round((this.stats.adoptedCount / total) * 100) : 0;
  }

  get followedPercentage(): number {
    const total = this.stats.totalSpecies;
    return total > 0 ? Math.round((this.stats.followedCount / total) * 100) : 0;
  }

  get learnedPercentage(): number {
    const total = this.stats.totalSpecies;
    return total > 0 ? Math.round((this.stats.learnedCount / total) * 100) : 0;
  }

  get actionsCompletedPercentage(): number {
    const total = this.stats.actionsCompleted + this.stats.actionsInProgress + this.stats.actionsPending;
    return total > 0 ? Math.round((this.stats.actionsCompleted / total) * 100) : 0;
  }

  get actionsInProgressPercentage(): number {
    const total = this.stats.actionsCompleted + this.stats.actionsInProgress + this.stats.actionsPending;
    return total > 0 ? Math.round((this.stats.actionsInProgress / total) * 100) : 0;
  }

  get actionsPendingPercentage(): number {
    const total = this.stats.actionsCompleted + this.stats.actionsInProgress + this.stats.actionsPending;
    return total > 0 ? Math.round((this.stats.actionsPending / total) * 100) : 0;
  }

  get statusChartData() {
    const statusLabels = Object.keys(this.stats.statusDistribution).filter(
      key => this.stats.statusDistribution[key as ConservationStatus] > 0
    );
    const statusValues = statusLabels.map(key => 
      this.stats.statusDistribution[key as ConservationStatus]
    );

    return {
      labels: statusLabels,
      datasets: [{
        data: statusValues,
        backgroundColor: [
          '#d32f2f', // Critical
          '#f57c00', // Endangered
          '#fbc02d', // Vulnerable
          '#1976d2', // Near Threatened
          '#388e3c', // Least Concern
          '#757575'  // Data Deficient
        ]
      }]
    };
  }

  get categoryChartData() {
    const categoryLabels = Object.keys(this.stats.categoryDistribution).filter(
      key => this.stats.categoryDistribution[key as SpeciesCategory] > 0
    );
    const categoryValues = categoryLabels.map(key => 
      this.stats.categoryDistribution[key as SpeciesCategory]
    );

    return {
      labels: categoryLabels,
      datasets: [{
        label: 'Species Count',
        data: categoryValues,
        backgroundColor: '#4a8c6a'
      }]
    };
  }

  get trackingChartData() {
    return {
      labels: ['Favorited', 'Adopted', 'Followed', 'Learned'],
      datasets: [{
        label: 'Your Tracking',
        data: [
          this.stats.favoritedCount,
          this.stats.adoptedCount,
          this.stats.followedCount,
          this.stats.learnedCount
        ],
        backgroundColor: '#2c5f41'
      }]
    };
  }
}




