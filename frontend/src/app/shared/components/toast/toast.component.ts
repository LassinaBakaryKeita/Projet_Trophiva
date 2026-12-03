import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container" *ngIf="toastService.toasts().length > 0">
      <div 
        *ngFor="let toast of toastService.toasts()" 
        class="toast"
        [ngClass]="'toast-' + toast.type"
      >
        <div style="display: flex; align-items: center; gap: 8px;">
          <span *ngIf="toast.type === 'success'">✓</span>
          <span *ngIf="toast.type === 'error'">✕</span>
          <span *ngIf="toast.type === 'info'">ℹ</span>
          <span>{{ toast.message }}</span>
        </div>
        <button 
          (click)="toastService.dismiss(toast.id)" 
          style="background: none; border: none; cursor: pointer; font-size: 16px; font-weight: bold; color: inherit; padding: 0 4px;"
          aria-label="Fermer la notification"
        >×</button>
      </div>
    </div>
  `
})
export class ToastComponent {
  public toastService = inject(ToastService);
}
