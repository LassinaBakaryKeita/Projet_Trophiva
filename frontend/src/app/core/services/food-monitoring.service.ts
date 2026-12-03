import { Injectable } from '@angular/core';
import { InventoryItem, DateType, MonitoringPriority } from '../models/food-item.model';

export interface ExpiryReminder {
  itemId: string;
  itemName: string;
  dateType: DateType;
  date: string;
  daysRemaining: number;
  stage: 'J-10' | 'J-3' | 'J-1' | 'EXPIRE';
  message: string;
  severity: 'warning' | 'danger' | 'info';
}

@Injectable({
  providedIn: 'root'
})
export class FoodMonitoringService {

  public getReminders(items: InventoryItem[]): ExpiryReminder[] {
    const reminders: ExpiryReminder[] = [];

    for (const item of items) {
      if (item.category === 'EMBALLES_DLC_DDM' && item.expirationDate && item.dateType) {
        const exp = new Date(item.expirationDate).getTime();
        const now = new Date().setHours(0, 0, 0, 0);
        const days = Math.ceil((exp - now) / (1000 * 60 * 60 * 24));

        if (days <= 0) {
          reminders.push({
            itemId: item.id,
            itemName: item.name,
            dateType: item.dateType,
            date: item.expirationDate,
            daysRemaining: days,
            stage: 'EXPIRE',
            message: item.dateType === 'DLC' 
              ? 'Date Limite de Consommation dépassée. Par sécurité, ne pas consommer.'
              : 'Date de Durabilité Minimale atteinte. Le produit peut encore être bon si l\'aspect et l\'odeur sont normaux.',
            severity: item.dateType === 'DLC' ? 'danger' : 'warning'
          });
        } else if (days === 1) {
          reminders.push({
            itemId: item.id,
            itemName: item.name,
            dateType: item.dateType,
            date: item.expirationDate,
            daysRemaining: 1,
            stage: 'J-1',
            message: item.dateType === 'DLC'
              ? 'Rappel J-1 : Date limite demain. À consommer impérativement dès aujourd\'hui !'
              : 'Rappel J-1 : La DDM arrive demain. À déguster prochainement.',
            severity: 'danger'
          });
        } else if (days <= 3) {
          reminders.push({
            itemId: item.id,
            itemName: item.name,
            dateType: item.dateType,
            date: item.expirationDate,
            daysRemaining: days,
            stage: 'J-3',
            message: `Rappel J-3 : Échéance dans ${days} jours. Prévoyez ce produit dans vos repas du week-end.`,
            severity: 'warning'
          });
        } else if (days <= 10) {
          reminders.push({
            itemId: item.id,
            itemName: item.name,
            dateType: item.dateType,
            date: item.expirationDate,
            daysRemaining: days,
            stage: 'J-10',
            message: `Rappel J-10 : Échéance dans ${days} jours. Pensez à l'intégrer dans vos prochains menus.`,
            severity: 'info'
          });
        }
      }
    }

    return reminders.sort((a, b) => a.daysRemaining - b.daysRemaining);
  }

  public getPriorityBadgeClass(priority: MonitoringPriority): string {
    switch (priority) {
      case 'A_CONSOMMER':
        return 'badge-coral';
      case 'A_SURVEILLER':
        return 'badge-amber';
      case 'NORMAL':
      default:
        return 'badge-green';
    }
  }

  public getPriorityLabel(priority: MonitoringPriority): string {
    switch (priority) {
      case 'A_CONSOMMER':
        return 'À consommer en priorité';
      case 'A_SURVEILLER':
        return 'À surveiller';
      case 'NORMAL':
      default:
        return 'Normal';
    }
  }
}
