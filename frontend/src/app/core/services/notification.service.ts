import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { AppNotification } from '../models/notification.model';
import { INITIAL_NOTIFICATIONS } from './mock-data';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationsSignal = signal<AppNotification[]>([]);
  public notifications = this.notificationsSignal.asReadonly();

  public unreadCount = computed(() => {
    return this.notificationsSignal().filter(n => !n.isRead).length;
  });

  constructor(private http: HttpClient) {
    this.loadInitialNotifications();
  }

  private loadInitialNotifications(): void {
    if (environment.useMockData) {
      this.notificationsSignal.set(INITIAL_NOTIFICATIONS);
    } else {
      this.fetchNotifications().subscribe();
    }
  }

  public fetchNotifications(): Observable<AppNotification[]> {
    if (environment.useMockData) {
      return of(this.notificationsSignal());
    }
    return this.http.get<AppNotification[]>(`${environment.apiUrl}/notifications`).pipe(
      tap(n => this.notificationsSignal.set(n))
    );
  }

  public markAsRead(id: string): void {
    this.notificationsSignal.update(list => list.map(n => n.id === id ? { ...n, isRead: true } : n));
  }

  public markAllAsRead(): void {
    this.notificationsSignal.update(list => list.map(n => ({ ...n, isRead: true })));
  }

  public addNotification(notification: Omit<AppNotification, 'id' | 'createdAt' | 'isRead'>): void {
    const newNotif: AppNotification = {
      ...notification,
      id: `notif_${Date.now()}`,
      isRead: false,
      createdAt: new Date().toISOString()
    };
    this.notificationsSignal.update(list => [newNotif, ...list]);
  }
}
