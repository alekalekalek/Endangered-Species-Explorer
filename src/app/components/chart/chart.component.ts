import { Component, Input, OnInit, OnChanges, SimpleChanges, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart, ChartConfiguration, registerables } from 'chart.js';

Chart.register(...registerables);

/**
 * Reusable Chart Component
 * Wraps Chart.js for data visualization
 */
@Component({
  selector: 'app-chart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="chart-wrapper">
      <h3 *ngIf="title" class="chart-title">{{ title }}</h3>
      <canvas #chartCanvas></canvas>
    </div>
  `,
  styles: [`
    .chart-wrapper {
      position: relative;
      height: 300px;
      width: 100%;
    }

    .chart-title {
      font-size: 1.25rem;
      font-weight: 600;
      margin-bottom: 1rem;
      color: var(--text-primary);
    }

    canvas {
      max-height: 300px;
    }
  `]
})
export class ChartComponent implements OnInit, AfterViewInit, OnChanges {
  @Input() type: 'bar' | 'line' | 'pie' | 'doughnut' = 'bar';
  @Input() data: any;
  @Input() options: any = {};
  @Input() title?: string;

  @ViewChild('chartCanvas', { static: false }) chartCanvas!: ElementRef<HTMLCanvasElement>;
  private chart: Chart | null = null;

  ngOnInit(): void {
    // Default options
    if (!this.options.responsive) {
      this.options.responsive = true;
    }
    if (!this.options.maintainAspectRatio) {
      this.options.maintainAspectRatio = false;
    }
  }

  ngAfterViewInit(): void {
    this.createChart();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.chart && (changes['data'] || changes['type'])) {
      this.updateChart();
    }
  }

  private createChart(): void {
    if (!this.chartCanvas) return;

    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    const config: ChartConfiguration = {
      type: this.type,
      data: this.data || { labels: [], datasets: [] },
      options: this.options
    };

    this.chart = new Chart(ctx, config);
  }

  private updateChart(): void {
    if (!this.chart) return;

    this.chart.data = this.data || { labels: [], datasets: [] };
    // update chart type via config to satisfy Chart.js typings
    (this.chart.config as any).type = this.type;
    this.chart.update();
  }
}




