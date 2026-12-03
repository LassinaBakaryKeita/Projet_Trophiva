import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {
  LucideAngularModule,
  Salad,
  AlertTriangle,
  Eye,
  Calendar,
  Zap,
  Lightbulb,
  Package,
  Apple,
  Milk,
  Box,
  Utensils,
  Leaf
} from 'lucide-angular';
import { InventoryService } from '../../../core/services/inventory.service';
import { FoodMonitoringService } from '../../../core/services/food-monitoring.service';

@Component({
  selector: 'app-particulier-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
  template: `
    <div class="space-page">
      <!-- En-tête de page -->
      <div class="page-header">
        <div>
          <span class="section-label">Espace Particulier</span>
          <h1 class="page-title">Tableau de bord de vos aliments</h1>
          <p class="page-subtitle">Suivez vos stocks à la maison et consommez vos produits au moment optimal.</p>
        </div>
        <div class="page-actions">
          <a routerLink="/app/particulier/inventaire" class="btn btn-primary">
            + Ajouter un aliment
          </a>
        </div>
      </div>

      <!-- Métriques clés -->
      <div class="metrics-grid">
        <div class="trophiva-card metric-card">
          <div class="metric-icon">
            <lucide-icon [img]="Salad" [size]="26"></lucide-icon>
          </div>
          <div class="metric-value">{{ inventoryService.stats().totalItems }}</div>
          <div class="metric-label">Aliments enregistrés</div>
        </div>

        <div class="trophiva-card metric-card alert-danger-card">
          <div class="metric-icon text-danger">
            <lucide-icon [img]="AlertTriangle" [size]="26"></lucide-icon>
          </div>
          <div class="metric-value text-danger">{{ inventoryService.stats().priorityToConsume }}</div>
          <div class="metric-label">À consommer en priorité</div>
        </div>

        <div class="trophiva-card metric-card alert-warning-card">
          <div class="metric-icon text-warning">
            <lucide-icon [img]="Eye" [size]="26"></lucide-icon>
          </div>
          <div class="metric-value text-warning">{{ inventoryService.stats().toWatch }}</div>
          <div class="metric-label">Aliments à surveiller</div>
        </div>

        <div class="trophiva-card metric-card">
          <div class="metric-icon">
            <lucide-icon [img]="Calendar" [size]="26"></lucide-icon>
          </div>
          <div class="metric-value">{{ inventoryService.stats().closeExpiryCount }}</div>
          <div class="metric-label">Échéance proche (≤ 3 jours)</div>
        </div>
      </div>

      <!-- Section : Aliments prioritaires -->
      <div class="dashboard-section" *ngIf="urgentItems().length > 0">
        <div class="section-title-row">
          <h2 class="section-heading-with-icon">
            <lucide-icon [img]="Zap" [size]="22"></lucide-icon>
            <span>Priorités de consommation immédiate</span>
          </h2>
          <a routerLink="/app/particulier/suivi" class="link-action">Voir tous les rappels →</a>
        </div>

        <div class="urgent-grid">
          <div *ngFor="let item of urgentItems()" class="trophiva-card urgent-item-card">
            <div class="urgent-item-header">
              <span class="category-icon">
                <lucide-icon [img]="getCategoryIcon(item.category)" [size]="22"></lucide-icon>
              </span>
              <div>
                <h3 class="urgent-item-name">{{ item.name }}</h3>
                <span class="badge" [ngClass]="monitoringService.getPriorityBadgeClass(item.monitoringPriority)">
                  {{ monitoringService.getPriorityLabel(item.monitoringPriority) }}
                </span>
              </div>
            </div>
            
            <div class="urgent-item-details">
              <p><strong>Quantité :</strong> {{ item.quantity }} {{ item.unit }}</p>
              <p><strong>Conservation :</strong> {{ getConservationLabel(item.conservationMode) }}</p>
              <p *ngIf="item.reminderNote" class="urgent-note">
                <lucide-icon [img]="Lightbulb" [size]="15"></lucide-icon>
                <span>{{ item.reminderNote }}</span>
              </p>
            </div>

            <div class="urgent-item-footer">
              <a routerLink="/app/particulier/inventaire" class="btn btn-outline btn-sm" style="width: 100%;">
                Gérer cet aliment
              </a>
            </div>
          </div>
        </div>
      </div>

      <!-- Section : Aperçu de l'inventaire récent -->
      <div class="dashboard-section">
        <div class="section-title-row">
          <h2 class="section-heading-with-icon">
            <lucide-icon [img]="Package" [size]="22"></lucide-icon>
            <span>Récemment ajoutés dans l'inventaire</span>
          </h2>
          <a routerLink="/app/particulier/inventaire" class="link-action">Ouvrir tout l'inventaire →</a>
        </div>

        <div class="recent-table-container trophiva-card">
          <table class="trophiva-table">
            <thead>
              <tr>
                <th>Produit</th>
                <th>Catégorie</th>
                <th>Quantité</th>
                <th>Mode de conservation</th>
                <th>Priorité</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of recentItems()">
                <td>
                  <strong>{{ item.name }}</strong>
                </td>
                <td>{{ getCategoryLabel(item.category) }}</td>
                <td>{{ item.quantity }} {{ item.unit }}</td>
                <td>{{ getConservationLabel(item.conservationMode) }}</td>
                <td>
                  <span class="badge" [ngClass]="monitoringService.getPriorityBadgeClass(item.monitoringPriority)">
                    {{ monitoringService.getPriorityLabel(item.monitoringPriority) }}
                  </span>
                </td>
                <td>
                  <a routerLink="/app/particulier/inventaire" class="table-link">Détails</a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    lucide-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .space-page {
      display: flex;
      flex-direction: column;
      gap: 32px;
    }
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      flex-wrap: wrap;
      gap: 16px;
    }
    .page-title {
      font-size: 2.2rem;
      margin: 6px 0;
    }
    .page-subtitle {
      color: var(--color-dark-secondary);
      font-size: 1rem;
    }
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
    }
    .metric-card {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .metric-icon {
      display: inline-flex;
      align-items: center;
      color: var(--color-dark-primary);
      margin-bottom: 4px;
    }
    .metric-value {
      font-size: 2.4rem;
      font-weight: 800;
      font-family: var(--font-display);
      color: var(--color-dark-primary);
      line-height: 1;
    }
    .metric-label {
      font-size: 0.88rem;
      font-weight: 700;
      color: var(--color-dark-secondary);
    }
    .text-danger { color: var(--color-brand-coral); }
    .text-warning { color: #d97706; }
    .alert-danger-card { border-color: var(--color-brand-coral); background: #fff5f2; }
    .alert-warning-card { border-color: #f59e0b; background: #fffbeb; }

    .dashboard-section {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .section-title-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .section-title-row h2 {
      font-size: 1.4rem;
    }
    .section-heading-with-icon {
      display: inline-flex;
      align-items: center;
      gap: 10px;
    }
    .link-action {
      font-weight: 700;
      color: var(--color-brand-blue);
      font-size: 0.9rem;
    }

    .urgent-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
    }
    .urgent-item-card {
      display: flex;
      flex-direction: column;
      gap: 14px;
      border-color: var(--color-dark-primary);
    }
    .urgent-item-header {
      display: flex;
      align-items: flex-start;
      gap: 12px;
    }
    .category-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 42px;
      height: 42px;
      background: var(--color-warm-secondary);
      border: 1.5px solid var(--color-dark-primary);
      border-radius: var(--radius-sm);
      color: var(--color-dark-primary);
      flex-shrink: 0;
    }
    .urgent-item-name {
      font-size: 1.15rem;
      margin-bottom: 4px;
    }
    .urgent-item-details {
      font-size: 0.88rem;
      color: var(--color-dark-secondary);
      display: flex;
      flex-direction: column;
      gap: 4px;
      flex: 1;
    }
    .urgent-note {
      background: #fdf6e7;
      padding: 8px 10px;
      border-radius: var(--radius-xs);
      border: 1px solid #f1dfb8;
      color: #92400e;
      font-weight: 600;
      margin-top: 6px;
      font-size: 0.82rem;
      display: flex;
      align-items: flex-start;
      gap: 6px;
    }
    .urgent-item-footer {
      margin-top: auto;
    }

    .recent-table-container {
      padding: 0;
      overflow-x: auto;
    }
    .trophiva-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }
    .trophiva-table th {
      padding: 14px 20px;
      font-size: 0.8rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--color-dark-secondary);
      background: var(--color-warm-secondary);
      border-bottom: 2px solid var(--color-dark-primary);
    }
    .trophiva-table td {
      padding: 14px 20px;
      font-size: 0.9rem;
      border-bottom: 1px solid var(--color-warm-border);
      color: var(--color-dark-primary);
    }
    .trophiva-table tr:last-child td {
      border-bottom: none;
    }
    .table-link {
      font-weight: 700;
      color: var(--color-brand-blue);
    }

    @media (max-width: 1000px) {
      .metrics-grid {
        grid-template-columns: repeat(2, 1fr);
      }
      .urgent-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class ParticulierDashboardComponent {
  public inventoryService = inject(InventoryService);
  public monitoringService = inject(FoodMonitoringService);

  public readonly Salad = Salad;
  public readonly AlertTriangle = AlertTriangle;
  public readonly Eye = Eye;
  public readonly Calendar = Calendar;
  public readonly Zap = Zap;
  public readonly Lightbulb = Lightbulb;
  public readonly Package = Package;

  public urgentItems = () => {
    return this.inventoryService.items().filter(i => i.monitoringPriority === 'A_CONSOMMER' || i.monitoringPriority === 'A_SURVEILLER').slice(0, 3);
  };

  public recentItems = () => {
    return this.inventoryService.items().slice(0, 5);
  };

  public getCategoryIcon(category: string) {
    switch (category) {
      case 'FRUITS_LEGUMES': return Apple;
      case 'LIQUIDES': return Milk;
      case 'EMBALLES_DLC_DDM': return Box;
      case 'PLATS_PREPARES': return Utensils;
      default: return Leaf;
    }
  }

  public getCategoryLabel(category: string): string {
    switch (category) {
      case 'FRUITS_LEGUMES': return 'Fruits & Légumes';
      case 'LIQUIDES': return 'Liquides';
      case 'EMBALLES_DLC_DDM': return 'Emballés (DLC/DDM)';
      case 'PLATS_PREPARES': return 'Plats & Restes';
      default: return category;
    }
  }

  public getConservationLabel(mode: string): string {
    switch (mode) {
      case 'AMBIANTE': return 'Température ambiante';
      case 'REFRIGERATEUR': return 'Réfrigérateur';
      case 'CONGELATEUR': return 'Congélateur';
      case 'AUTRE': return 'Autre';
      default: return mode;
    }
  }
}