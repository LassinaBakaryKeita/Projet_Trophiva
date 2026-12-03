import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private toastsSignal = signal<Toast[]>([]);
  public toasts = this.toastsSignal.asReadonly();

  public show(message: string, type: 'success' | 'error' | 'info' = 'info', durationMs: number = 3500): void {
    const id = Math.random().toString(36).substring(2, 9);
    const newToast: Toast = { id, message, type };
    
    this.toastsSignal.update(toasts => [...toasts, newToast]);

    setTimeout(() => {
      this.dismiss(id);
    }, durationMs);
  }

  public success(message: string): void {
    this.show(message, 'success');
  }

  public error(message: string): void {
    this.show(message, 'error', 4500);
  }

  public info(message: string): void {
    this.show(message, 'info');
  }

  public dismiss(id: string): void {
    this.toastsSignal.update(toasts => toasts.filter(t => t.id !== id));
  }
}
