import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {
  LucideAngularModule,
  ShoppingBasket,
  Utensils,
  Clock,
  Truck,
  Handshake,
  Package,
  MapPin
} from 'lucide-angular';
import { OfferService } from '../../../core/services/offer.service';
import { ReservationService } from '../../../core/services/reservation.service';

@Component({
  selector: 'app-association-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
  template: `
    <div class="space-page">
      <div class="page-header">
        <div>
          <span class="section-label">Espace Associatif</span>
          <h1 class="page-title">Redistribution solidaire</h1>
          <p class="page-subtitle">Identifiez les lots de surplus des partenaires et organisez vos collectes pour les bénéficiaires.</p>
        </div>
        <div class="page-actions">
          <a routerLink="/app/association/offres" class="btn btn-primary btn-with-icon">
            <lucide-icon [img]="ShoppingBasket" [size]="18"></lucide-icon>
            <span>Découvrir les surplus disponibles</span>
          </a>
        </div>
      </div>

      <!-- Métriques clés Association -->
      <div class="metrics-grid">
        <div class="trophiva-card metric-card">
          <div class="metric-icon">
            <lucide-icon [img]="Utensils" [size]="26"></lucide-icon>
          </div>
          <div class="metric-value">{{ offerService.activeOffers().length }}</div>
          <div class="metric-label">Surplus disponibles à la collecte</div>
        </div>

        <div class="trophiva-card metric-card alert-warning-card">
          <div class="metric-icon text-warning">
            <lucide-icon [img]="Clock" [size]="26"></lucide-icon>
          </div>
          <div class="metric-value text-warning">{{ pendingRequests().length }}</div>
          <div class="metric-label">Demandes en attente de confirmation</div>
        </div>

        <div class="trophiva-card metric-card alert-success-card">
          <div class="metric-icon text-success">
            <lucide-icon [img]="Truck" [size]="26"></lucide-icon>
          </div>
          <div class="metric-value text-success">{{ confirmedRequests().length }}</div>
          <div class="metric-label">Collectes confirmées à récupérer</div>
        </div>

        <div class="trophiva-card metric-card">
          <div class="metric-icon">
            <lucide-icon [img]="Handshake" [size]="26"></lucide-icon>
          </div>
          <div class="metric-value">0</div>
          <div class="metric-label">Repas distribués cette semaine</div>
        </div>
      </div>

      <!-- Demandes de collectes confirmées -->
      <div class="dashboard-section" *ngIf="confirmedRequests().length > 0">
        <div class="section-title-row">
          <h2 class="section-heading-with-icon">
            <lucide-icon [img]="Package" [size]="22"></lucide-icon>
            <span>Collectes à récupérer auprès des restaurants</span>
          </h2>
          <a routerLink="/app/association/demandes" class="link-action">Voir toutes les demandes →</a>
        </div>

        <div class="confirmed-list">
          <div *ngFor="let res of confirmedRequests()" class="trophiva-card confirmed-card">
            <div class="confirmed-header">
              <span class="badge badge-green">Collecte confirmée</span>
              <span class="time-tag">Créneau : {{ res.pickupWindowStart | date:'HH:mm' }} - {{ res.pickupWindowEnd | date:'HH:mm' }}</span>
            </div>
            <h3 class="offer-name">{{ res.offerTitle }}</h3>
            <p><strong>Lieu de collecte :</strong> {{ res.restaurantName }} ({{ res.restaurantAddress }})</p>
            <p><strong>Volume :</strong> {{ res.requestedQuantity }} {{ res.unit }}</p>
            <div *ngIf="res.pickupInstructions" class="instructions-pill">
              <lucide-icon [img]="MapPin" [size]="16"></lucide-icon>
              <span><strong>Consignes de retrait :</strong> {{ res.pickupInstructions }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Surplus récemment répertoriés -->
      <div class="dashboard-section">
        <div class="section-title-row">
          <h2 class="section-heading-with-icon">
            <lucide-icon [img]="Utensils" [size]="22"></lucide-icon>
            <span>Lots disponibles pour redistribution</span>
          </h2>
          <a routerLink="/app/association/offres" class="link-action">Explorer le catalogue →</a>
        </div>

        <div class="offers-grid">
          <div *ngFor="let offer of offerService.activeOffers().slice(0, 3)" class="trophiva-card offer-card">
            <div class="offer-top">
              <span class="badge badge-secondary">{{ offer.category }}</span>
              <span class="qty">{{ offer.availableQuantity }} {{ offer.unit }} dispo</span>
            </div>
            <h3 class="offer-title">{{ offer.title }}</h3>
            <p class="resto-name">
              <lucide-icon [img]="MapPin" [size]="15"></lucide-icon>
              <span>{{ offer.restaurantName }} • {{ offer.restaurantAddress }}</span>
            </p>
            <div class="action-row">
              <a routerLink="/app/association/offres" class="btn btn-outline btn-sm" style="width: 100%;">
                Formuler une demande de collecte
              </a>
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
    .btn-with-icon {
      display: inline-flex;
      align-items: center;
      gap: 8px;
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
    .text-success { color: var(--color-success); }
    .text-warning { color: #d97706; }
    .alert-success-card { border-color: #22c55e; background: #f0fdf4; }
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

    .confirmed-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .confirmed-card {
      display: flex;
      flex-direction: column;
      gap: 8px;
      border-color: #10b981;
      background: #f0fdf4;
    }
    .confirmed-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .time-tag {
      font-weight: 700;
      font-size: 0.85rem;
      color: var(--color-dark-secondary);
    }
    .instructions-pill {
      background: #dcfce7;
      padding: 6px 12px;
      border-radius: var(--radius-xs);
      font-size: 0.85rem;
      color: #065f46;
      font-weight: 600;
      margin-top: 4px;
      display: flex;
      align-items: flex-start;
      gap: 8px;
    }

    .offers-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
    }
    .offer-card {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .offer-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .qty {
      font-size: 0.82rem;
      font-weight: 700;
      color: var(--color-dark-secondary);
    }
    .offer-title {
      font-size: 1.2rem;
    }
    .resto-name {
      font-size: 0.85rem;
      color: var(--color-dark-secondary);
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .action-row {
      margin-top: auto;
      padding-top: 6px;
    }

    @media (max-width: 1000px) {
      .metrics-grid {
        grid-template-columns: repeat(2, 1fr);
      }
      .offers-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class AssociationDashboardComponent {
  public offerService = inject(OfferService);
  public reservationService = inject(ReservationService);

  public readonly ShoppingBasket = ShoppingBasket;
  public readonly Utensils = Utensils;
  public readonly Clock = Clock;
  public readonly Truck = Truck;
  public readonly Handshake = Handshake;
  public readonly Package = Package;
  public readonly MapPin = MapPin;

  public pendingRequests = () => {
    return this.reservationService.reservations().filter(r => r.requesterRole === 'ASSOCIATION' && r.status === 'EN_ATTENTE');
  };

  public confirmedRequests = () => {
    return this.reservationService.reservations().filter(r => r.requesterRole === 'ASSOCIATION' && r.status === 'CONFIRMEE');
  };
}