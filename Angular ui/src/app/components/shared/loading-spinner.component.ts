import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="spinner-wrap" *ngIf="isLoading">
      <div class="spinner"></div>
      <span>{{ label }}</span>
    </div>
  `,
  styles: [
    `
      .spinner-wrap { display:flex; align-items:center; gap:10px; color:#475569; font-size:14px; }
      .spinner { width:18px; height:18px; border:3px solid #cbd5e1; border-top-color:#4f46e5; border-radius:50%; animation: spin 0.8s linear infinite; }
      @keyframes spin { to { transform: rotate(360deg); } }
    `,
  ],
})
export class LoadingSpinnerComponent {
  @Input() isLoading = false;
  @Input() label = 'Loading...';
}
