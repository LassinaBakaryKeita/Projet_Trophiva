import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {
  LucideAngularModule,
  Bell,
  PartyPopper,
  Salad,
  Lightbulb
} from 'lucide-angular';
import { InventoryService } from '../../../core/services/inventory.service';
import { FoodMonitoringService } from '../../../core/services/food-monitoring.service';

@Component({
  selector: 'app-particulier-monitoring',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
  template: `
    <div class="monitoring-page">
      <div class="page-header">
        <div>
          <span class="section-label">Suivi & Surveillance</span>
          <h1 class="page-title">Rappels de dates et priorités</h1>
          <p class="page-subtitle">Comprenez les alertes et consommez vos aliments sans gaspillage.</p>
        </div>
      </div>

      <!-- Fiche explicative : DLC vs DDM -->
      <div class="dlc-ddm-banner trophiva-card">
        <div class="banner-col">
          <div class="banner-badge badge-coral">DLC — Date Limite de Consommation</div>
          <p class="banner-text">
            <strong>« À consommer jusqu'au... » :</strong> Date sanitaire impérative pour les denrées très périssables (viandes, poissons, produits laitiers frais). Au-delà, le produit peut présenter un risque microbien.
          </p>
        </div>
        <div class="banner-divider"></div>
        <div class="banner-col">
          <div class="banner-badge badge-blue">DDM — Date de Durabilité Minimale</div>
          <p class="banner-text">
            <strong>« À consommer de préférence avant... » :</strong> Date indicative pour les produits secs, conserves, surgelés. Au-delà, l'aliment peut perdre en arôme ou texture, mais <strong>ne devient pas automatiquement dangereux</strong>.
          </p>
        </div>
      </div>

      <!-- Rappels planifiés (J-10, J-3, J-1) -->
      <div class="monitoring-section">
        <h2 class="section-heading-with-icon">
          <lucide-icon [img]="Bell" [size]="22"></lucide-icon>
          <span>Rappels d'échéance (J-10, J-3, J-1)</span>
        </h2>
        
        <div class="reminders-list" *ngIf="reminders().length > 0">
          <div 
            *ngFor="let reminder of reminders()" 
            class="trophiva-card reminder-card"
            [ngClass]="'reminder-' + reminder.stage"
          >
            <div class="reminder-stage-tag">{{ reminder.stage }}</div>
            <div class="reminder-body">
              <div class="reminder-top-row">
                <h3 class="reminder-item-name">{{ reminder.itemName }}</h3>
                <span class="badge" [ngClass]="reminder.dateType === 'DLC' ? 'badge-coral' : 'badge-blue'">
                  {{ reminder.dateType }} : {{ reminder.date }}
                </span>
              </div>
              <p class="reminder-message">{{ reminder.message }}</p>
            </div>
            <div class="reminder-action">
              <a routerLink="/app/particulier/inventaire" class="btn btn-outline btn-sm">
                Voir l'aliment
              </a>
            </div>
          </div>
        </div>

        <div class="empty-state" *ngIf="reminders().length === 0">
          <div class="empty-state-icon">
            <lucide-icon [img]="PartyPopper" [size]="40"></lucide-icon>
          </div>
          <h3 class="empty-state-title">Aucun rappel d'échéance proche</h3>
          <p class="empty-state-desc">Tous vos produits emballés ont des dates confortables.</p>
        </div>
      </div>

      <!-- Suivi des produits frais et faits maison (priorités indicatives) -->
      <div class="monitoring-section">
        <h2 class="section-heading-with-icon">
          <lucide-icon [img]="Salad" [size]="22"></lucide-icon>
          <span>Surveillance des produits frais et faits maison</span>
        </h2>
        <p class="section-subtext">
          Pour les fruits, légumes et plats maison sans date imprimée, la priorité est évaluée selon le niveau de maturité, l'état visible et la date de préparation.
        </p>

        <div class="fresh-grid">
          <div *ngFor="let item of freshItems()" class="trophiva-card fresh-card">
            <div class="fresh-card-header">
              <h3>{{ item.name }}</h3>
              <span class="badge" [ngClass]="monitoringService.getPriorityBadgeClass(item.monitoringPriority)">
                {{ monitoringService.getPriorityLabel(item.monitoringPriority) }}
              </span>
            </div>
            <div class="fresh-card-info">
              <p><strong>Conservation :</strong> {{ item.conservationMode }}</p>
              <p *ngIf="item.maturityLevel"><strong>Maturité :</strong> {{ item.maturityLevel }}</p>
              <p *ngIf="item.conditionState"><strong>État :</strong> {{ item.conditionState }}</p>
              <p *ngIf="item.reminderNote" class="fresh-advice">
                <lucide-icon [img]="Lightbulb" [size]="15"></lucide-icon>
                <span>{{ item.reminderNote }}</span>
              </p>
            </div>
          </div>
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
    .monitoring-page {
      display: flex;
      flex-direction: column;
      gap: 32px;
    }
    .page-title {
      font-size: 2.2rem;
      margin: 6px 0;
    }
    .page-subtitle {
      color: var(--color-dark-secondary);
      font-size: 1rem;
    }

    .dlc-ddm-banner {
      display: flex;
      gap: 24px;
      background: var(--color-warm-white);
      border: 2px solid var(--color-dark-primary);
      padding: 24px;
    }
    .banner-col {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .banner-divider {
      width: 2px;
      background: var(--color-warm-border);
    }
    .banner-badge {
      display: inline-block;
      font-size: 0.8rem;
      font-weight: 800;
      padding: 4px 10px;
      border-radius: var(--radius-full);
      width: fit-content;
    }
    .banner-text {
      font-size: 0.88rem;
      color: var(--color-dark-secondary);
      line-height: 1.5;
    }

    .monitoring-section {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .monitoring-section h2 {
      font-size: 1.4rem;
    }
    .section-heading-with-icon {
      display: inline-flex;
      align-items: center;
      gap: 10px;
    }
    .section-subtext {
      font-size: 0.9rem;
      color: var(--color-dark-secondary);
      margin-top: -8px;
    }

    .reminders-list {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .reminder-card {
      display: flex;
      align-items: center;
      gap: 20px;
      padding: 18px 24px;
    }
    .reminder-stage-tag {
      font-family: var(--font-display);
      font-size: 1.4rem;
      font-weight: 800;
      color: var(--color-dark-primary);
      background: var(--color-warm-secondary);
      border: 2px solid var(--color-dark-primary);
      border-radius: var(--radius-sm);
      padding: 8px 14px;
      min-width: 80px;
      text-align: center;
    }
    .reminder-J-1 {
      border-color: var(--color-brand-coral);
      background: #fff5f2;
    }
    .reminder-J-1 .reminder-stage-tag {
      background: var(--color-brand-coral);
      color: white;
      border-color: var(--color-dark-primary);
    }
    .reminder-J-3 {
      border-color: #f59e0b;
      background: #fffbeb;
    }
    .reminder-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .reminder-top-row {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .reminder-item-name {
      font-size: 1.15rem;
    }
    .reminder-message {
      font-size: 0.88rem;
      color: var(--color-dark-secondary);
    }
    .empty-state-icon {
      display: flex;
      justify-content: center;
      color: var(--color-dark-secondary);
      margin-bottom: 12px;
    }

    .fresh-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
    }
    .fresh-card {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .fresh-card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }
    .fresh-card-header h3 {
      font-size: 1.15rem;
    }
    .fresh-card-info {
      font-size: 0.88rem;
      color: var(--color-dark-secondary);
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .fresh-advice {
      background: #fdf6e7;
      border: 1px solid #f1dfb8;
      color: #92400e;
      padding: 6px 10px;
      border-radius: var(--radius-xs);
      font-size: 0.82rem;
      font-weight: 600;
      margin-top: 6px;
      display: flex;
      align-items: flex-start;
      gap: 6px;
    }

    @media (max-width: 900px) {
      .dlc-ddm-banner {
        flex-direction: column;
      }
      .banner-divider {
        width: 100%;
        height: 1px;
      }
      .reminder-card {
        flex-direction: column;
        align-items: flex-start;
      }
      .fresh-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class ParticulierMonitoringComponent {
  private inventoryService = inject(InventoryService);
  public monitoringService = inject(FoodMonitoringService);

  public readonly Bell = Bell;
  public readonly PartyPopper = PartyPopper;
  public readonly Salad = Salad;
  public readonly Lightbulb = Lightbulb;

  public reminders = computed(() => {
    return this.monitoringService.getReminders(this.inventoryService.items());
  });

  public freshItems = computed(() => {
    return this.inventoryService.items().filter(i => i.category === 'FRUITS_LEGUMES' || i.category === 'PLATS_PREPARES');
  });
}