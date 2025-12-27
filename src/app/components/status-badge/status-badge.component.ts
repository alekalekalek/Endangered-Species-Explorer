import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConservationStatus } from '../../models';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="badge" [ngClass]="getStatusClass(status)">
      {{ status }}
    </span>
  `,
  styles: [`
    .badge {
      display: inline-block;
      padding: 0.375rem 0.875rem;
      border-radius: 12px;
      font-size: 0.875rem;
      font-weight: 600;
      text-transform: uppercase;
    }
  `]
})
export class StatusBadgeComponent {
  @Input({ required: true }) status!: ConservationStatus;

  getStatusClass(status: ConservationStatus): string {
    const statusMap: Record<ConservationStatus, string> = {
      [ConservationStatus.CRITICAL]: 'badge-critical',
      [ConservationStatus.ENDANGERED]: 'badge-endangered',
      [ConservationStatus.VULNERABLE]: 'badge-vulnerable',
      [ConservationStatus.NEAR_THREATENED]: 'badge-near-threatened',
      [ConservationStatus.LEAST_CONCERN]: 'badge-least-concern',
      [ConservationStatus.DATA_DEFICIENT]: 'badge-near-threatened'
    };
    return statusMap[status] || 'badge-near-threatened';
  }
}




