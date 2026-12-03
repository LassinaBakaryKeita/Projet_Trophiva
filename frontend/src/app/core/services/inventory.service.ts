import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { InventoryItem, InventoryStats, FoodCategory, MonitoringPriority } from '../models/food-item.model';
import { INITIAL_INVENTORY_ITEMS } from './mock-data';

@Injectable({
  providedIn: 'root'
})
export class InventoryService {
  private itemsSignal = signal<InventoryItem[]>([]);
  public items = this.itemsSignal.asReadonly();

  public stats = computed<InventoryStats>(() => {
    const list = this.itemsSignal();
    return {
      totalItems: list.length,
      priorityToConsume: list.filter(i => i.monitoringPriority === 'A_CONSOMMER').length,
      toWatch: list.filter(i => i.monitoringPriority === 'A_SURVEILLER').length,
      normal: list.filter(i => i.monitoringPriority === 'NORMAL').length,
      closeExpiryCount: list.filter(i => (i.daysRemaining !== undefined && i.daysRemaining <= 3)).length
    };
  });

  constructor(private http: HttpClient) {
    this.loadInitialItems();
  }

  private loadInitialItems(): void {
    if (environment.useMockData) {
      this.itemsSignal.set(INITIAL_INVENTORY_ITEMS);
    } else {
      this.fetchItems().subscribe();
    }
  }

  public fetchItems(): Observable<InventoryItem[]> {
    if (environment.useMockData) {
      return of(this.itemsSignal());
    }
    return this.http.get<InventoryItem[]>(`${environment.apiUrl}/inventory`).pipe(
      tap(items => this.itemsSignal.set(items))
    );
  }

  public getItemById(id: string): InventoryItem | undefined {
    return this.itemsSignal().find(item => item.id === id);
  }

  public addItem(itemData: Partial<InventoryItem>): Observable<InventoryItem> {
    if (environment.useMockData) {
      const newItem: InventoryItem = {
        id: `inv_${Date.now()}`,
        userId: 'usr_part_01',
        name: itemData.name || 'Aliment sans nom',
        category: itemData.category || 'FRUITS_LEGUMES',
        quantity: itemData.quantity || 1,
        unit: itemData.unit || 'pièce',
        conservationMode: itemData.conservationMode || 'AMBIANTE',
        maturityLevel: itemData.maturityLevel,
        conditionState: itemData.conditionState || 'BON',
        containerState: itemData.containerState,
        dateType: itemData.dateType,
        expirationDate: itemData.expirationDate,
        limitDate: itemData.limitDate,
        preparationDate: itemData.preparationDate,
        monitoringPriority: this.evaluatePriority(itemData),
        daysRemaining: itemData.daysRemaining ?? this.estimateDaysRemaining(itemData),
        reminderNote: this.generateReminderNote(itemData),
        createdAt: new Date().toISOString()
      };

      this.itemsSignal.update(items => [newItem, ...items]);
      return of(newItem);
    }

    return this.http.post<InventoryItem>(`${environment.apiUrl}/inventory`, itemData).pipe(
      tap(created => this.itemsSignal.update(items => [created, ...items]))
    );
  }

  public updateItem(id: string, updates: Partial<InventoryItem>): Observable<InventoryItem> {
    if (environment.useMockData) {
      let updatedItem: InventoryItem | undefined;
      this.itemsSignal.update(items => {
        return items.map(item => {
          if (item.id === id) {
            updatedItem = {
              ...item,
              ...updates,
              monitoringPriority: this.evaluatePriority({ ...item, ...updates }),
              updatedAt: new Date().toISOString()
            };
            return updatedItem;
          }
          return item;
        });
      });
      return of(updatedItem!);
    }

    return this.http.put<InventoryItem>(`${environment.apiUrl}/inventory/${id}`, updates).pipe(
      tap(updated => {
        this.itemsSignal.update(items => items.map(i => i.id === id ? updated : i));
      })
    );
  }

  public deleteItem(id: string): Observable<boolean> {
    if (environment.useMockData) {
      this.itemsSignal.update(items => items.filter(item => item.id !== id));
      return of(true);
    }

    return this.http.delete<boolean>(`${environment.apiUrl}/inventory/${id}`).pipe(
      tap(() => this.itemsSignal.update(items => items.filter(i => i.id !== id)))
    );
  }

  private evaluatePriority(data: Partial<InventoryItem>): MonitoringPriority {
    if (data.maturityLevel === 'TRES_MUR' || data.conditionState === 'ABIME') {
      return 'A_CONSOMMER';
    }
    if (data.category === 'EMBALLES_DLC_DDM' && data.expirationDate) {
      const exp = new Date(data.expirationDate).getTime();
      const now = new Date().getTime();
      const diffDays = Math.ceil((exp - now) / (1000 * 60 * 60 * 24));
      if (diffDays <= 1) return 'A_CONSOMMER';
      if (diffDays <= 3) return 'A_SURVEILLER';
    }
    if (data.containerState === 'OUVERT') {
      return 'A_SURVEILLER';
    }
    return data.monitoringPriority || 'NORMAL';
  }

  private estimateDaysRemaining(data: Partial<InventoryItem>): number {
    if (data.expirationDate) {
      const exp = new Date(data.expirationDate).getTime();
      const now = new Date().getTime();
      const diff = Math.ceil((exp - now) / (1000 * 60 * 60 * 24));
      return diff > 0 ? diff : 0;
    }
    if (data.maturityLevel === 'TRES_MUR') return 1;
    if (data.maturityLevel === 'MUR') return 4;
    return 7;
  }

  private generateReminderNote(data: Partial<InventoryItem>): string {
    if (data.dateType === 'DLC') {
      return 'DLC : Ne pas consommer au-delà de la date limite impérative.';
    }
    if (data.dateType === 'DDM') {
      return 'DDM : Le produit conserve ses qualités gustatives au-delà.';
    }
    if (data.category === 'PLATS_PREPARES') {
      return 'Plat cuisiné : À consommer dans les 48h au réfrigérateur.';
    }
    return 'Conserver selon les recommandations pour préserver la fraîcheur.';
  }
}
