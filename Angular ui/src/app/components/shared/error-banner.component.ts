import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-error-banner',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="message" class="error-banner">
      <strong>Something failed:</strong>
      <span>{{ message }}</span>
    </div>
  `,
  styles: [
    `
      .error-banner {
        background:#fef2f2;
        border:1px solid #fecaca;
        color:#991b1b;
        border-radius:12px;
        padding:12px 14px;
        margin-bottom:16px;
        display:flex;
        gap:8px;
        align-items:flex-start;
      }
    `,
  ],
})
export class ErrorBannerComponent {
  @Input() message: string | null = null;
}
