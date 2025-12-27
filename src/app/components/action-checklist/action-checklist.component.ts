import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SpeciesStoreService } from '../../services/species-store.service';
import { ConservationAction, ActionStatus } from '../../models';

@Component({
  selector: 'app-action-checklist',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="action-checklist card">
      <h3 class="checklist-title">Conservation Actions</h3>

      <div class="add-action-form" *ngIf="showAddForm">
        <input
          type="text"
          [(ngModel)]="newActionTitle"
          placeholder="Action title..."
          class="action-input"
        />
        <textarea
          [(ngModel)]="newActionDescription"
          placeholder="Action description..."
          class="action-textarea"
          rows="3"
        ></textarea>
        <div class="form-actions">
          <button class="btn btn-primary" (click)="addAction()" [disabled]="!newActionTitle.trim()">
            Add Action
          </button>
          <button class="btn btn-outline" (click)="cancelAdd()">Cancel</button>
        </div>
      </div>

      <button
        *ngIf="!showAddForm"
        class="btn btn-secondary"
        (click)="showAddForm = true"
      >
        + Add New Action
      </button>

      <div class="actions-list" *ngIf="actions.length > 0; else noActions">
        <div
          *ngFor="let action of actions"
          class="action-item"
          [class.completed]="action.status === 'completed'"
          [class.in-progress]="action.status === 'in_progress'"
        >
          <div class="action-header">
            <h4 class="action-title">{{ action.title }}</h4>
            <select
              [(ngModel)]="action.status"
              (ngModelChange)="updateActionStatus(action.id, $event)"
              class="action-status-select"
            >
              <option [value]="'pending'">Pending</option>
              <option [value]="'in_progress'">In Progress</option>
              <option [value]="'completed'">Completed</option>
            </select>
          </div>
          <p class="action-description">{{ action.description }}</p>
          <button
            class="btn-icon delete-btn"
            (click)="deleteAction(action.id)"
            title="Delete action"
          >
            🗑️
          </button>
        </div>
      </div>

      <ng-template #noActions>
        <p class="no-actions">No actions yet. Add your first conservation action!</p>
      </ng-template>
    </div>
  `,
  styles: [`
    .action-checklist {
      margin-top: 2rem;
    }

    .checklist-title {
      font-size: 1.25rem;
      font-weight: 600;
      margin-bottom: 1.5rem;
      color: var(--text-primary);
    }

    .add-action-form {
      margin-bottom: 1.5rem;
      padding: 1rem;
      background-color: var(--bg-color);
      border-radius: 8px;
    }

    .action-input,
    .action-textarea {
      width: 100%;
      margin-bottom: 1rem;
    }

    .form-actions {
      display: flex;
      gap: 0.5rem;
    }

    .actions-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .action-item {
      position: relative;
      padding: 1rem;
      background-color: var(--bg-color);
      border-radius: 8px;
      border-left: 4px solid var(--border-color);
      transition: all 0.3s ease;
    }

    .action-item.in-progress {
      border-left-color: var(--warning-color);
    }

    .action-item.completed {
      border-left-color: var(--success-color);
      opacity: 0.8;
    }

    .action-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.5rem;
    }

    .action-title {
      font-size: 1rem;
      font-weight: 600;
      color: var(--text-primary);
    }

    .action-status-select {
      padding: 0.5rem;
      border: 1px solid var(--border-color);
      border-radius: 4px;
      font-size: 0.875rem;
    }

    .action-description {
      color: var(--text-secondary);
      font-size: 0.875rem;
      margin-bottom: 0.5rem;
    }

    .delete-btn {
      position: absolute;
      top: 1rem;
      right: 1rem;
    }

    .no-actions {
      text-align: center;
      color: var(--text-secondary);
      padding: 2rem;
    }
  `]
})
export class ActionChecklistComponent implements OnInit {
  @Input({ required: true }) speciesId!: string;
  actions: ConservationAction[] = [];
  showAddForm = false;
  newActionTitle = '';
  newActionDescription = '';

  constructor(private store: SpeciesStoreService) {}

  ngOnInit(): void {
    this.loadActions();
  }

  loadActions(): void {
    this.actions = this.store.getActionsForSpecies(this.speciesId);
  }

  addAction(): void {
    if (!this.newActionTitle.trim()) return;

    this.store.addAction({
      speciesId: this.speciesId,
      title: this.newActionTitle.trim(),
      description: this.newActionDescription.trim(),
      status: ActionStatus.PENDING
    });

    this.newActionTitle = '';
    this.newActionDescription = '';
    this.showAddForm = false;
    this.loadActions();
  }

  cancelAdd(): void {
    this.showAddForm = false;
    this.newActionTitle = '';
    this.newActionDescription = '';
  }

  updateActionStatus(actionId: string, status: string): void {
    this.store.updateActionStatus(actionId, status as ActionStatus);
    this.loadActions();
  }

  deleteAction(actionId: string): void {
    if (confirm('Are you sure you want to delete this action?')) {
      this.store.deleteAction(actionId);
      this.loadActions();
    }
  }
}




