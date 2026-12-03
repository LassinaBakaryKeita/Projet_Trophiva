import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {
  LucideAngularModule,
  Search,
  Utensils,
  Package,
  CheckCircle2,
  Sprout,
  Flame,
  MapPin,
  Clock,
  ShoppingBag
} from 'lucide-angular';
import { OfferService } from '../../../core/services/offer.service';
import { ReservationService } from '../../../core/services/reservation.service';

@Component({
  selector: 'app-acheteur-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
  template: `
    <div class="space-page">
      <div class="page-header">
        <div>
          <span class="section-label">Espace Acheteur Solidaire</span>
          <h1 class="page-title">Découvrez les surplus à prix réduits</h1>
          <p class="page-subtitle">Profitez de bons petits plats tout en luttant contre le gaspillage alimentaire.</p>
        </div>
        <div class="page-actions">
          <a routerLink="/app/acheteur/offres" class="btn btn-primary inline-icon-row">
            <lucide-icon [img]="icons.Search" [size]="17"></lucide-icon>
            <span>Explorer toutes les offres</span>
          </a>
        </div>
      </div>

      <!-- Métriques clés Acheteur -->
      <div class="metrics-grid">
        <div class="trophiva-card metric-card">
          <div class="metric-icon">
            <lucide-icon [img]="icons.Utensils" [size]="24"></lucide-icon>
          </div>
          <div class="metric-value">{{ offerService.activeOffers().length }}</div>
          <div class="metric-label">Offres disponibles aujourd'hui</div>
        </div>

        <div class="trophiva-card metric-card alert-warning-card">
          <div class="metric-icon text-warning">
            <lucide-icon [img]="icons.Package" [size]="24"></lucide-icon>
          </div>
          <div class="metric-value text-warning">{{ pendingReservations().length }}</div>
          <div class="metric-label">Réservations en attente</div>
        </div>

        <div class="trophiva-card metric-card alert-success-card">
          <div class="metric-icon text-success">
            <lucide-icon [img]="icons.CheckCircle2" [size]="24"></lucide-icon>
          </div>
          <div class="metric-value text-success">{{ confirmedReservations().length }}</div>
          <div class="metric-label">Prêtes à être retirées</div>
        </div>

        <div class="trophiva-card metric-card">
          <div class="metric-icon">
            <lucide-icon [img]="icons.Sprout" [size]="24"></lucide-icon>
          </div>
          <div class="metric-value">0</div>
          <div class="metric-label">Paniers sauvés ce mois-ci</div>
        </div>
      </div>

      <!-- Offres du jour à la une -->
      <div class="dashboard-section">
        <div class="section-title-row">
          <h2 class="inline-icon-row">
            <lucide-icon [img]="icons.Flame" [size]="20"></lucide-icon>
            <span>Derniers surplus publiés par les restaurants</span>
          </h2>
          <a routerLink="/app/acheteur/offres" class="link-action">Voir toutes les offres →</a>
        </div>

        <div class="offers-grid">
          <div *ngFor="let offer of offerService.activeOffers().slice(0, 3)" class="trophiva-card offer-card">
            <div class="offer-top">
              <span class="badge badge-green">{{ offer.category }}</span>
              <span class="qty-badge">{{ offer.availableQuantity }} disponible(s)</span>
            </div>

            <h3 class="offer-title">{{ offer.title }}</h3>
            <p class="restaurant-name inline-icon-row">
              <lucide-icon [img]="icons.MapPin" [size]="14"></lucide-icon>
              <span>{{ offer.restaurantName }}</span>
            </p>
            <p class="restaurant-address">{{ offer.restaurantAddress }}</p>

            <div class="pricing-row">
              <span class="old-price">{{ offer.initialPrice }} MAD</span>
              <span class="new-price">{{ offer.reducedPrice }} MAD</span>
              <span class="discount-pill">-{{ getDiscountPercent(offer) }}%</span>
            </div>

            <div class="pickup-time inline-icon-row">
              <lucide-icon [img]="icons.Clock" [size]="14"></lucide-icon>
              <span>Retrait aujourd'hui : {{ offer.startAvailability | date:'HH:mm' }} - {{ offer.endAvailability | date:'HH:mm' }}</span>
            </div>

            <div class="offer-actions">
              <a routerLink="/app/acheteur/offres" class="btn btn-primary btn-sm" style="width: 100%;">
                Demander une réservation
              </a>
            </div>
          </div>
        </div>
      </div>

      <!-- Réservations confirmées prêtes pour le retrait -->
      <div class="dashboard-section" *ngIf="confirmedReservations().length > 0">
        <div class="section-title-row">
          <h2 class="inline-icon-row">
            <lucide-icon [img]="icons.CheckCircle2" [size]="20"></lucide-icon>
            <span>Commandes confirmées à récupérer</span>
          </h2>
          <a routerLink="/app/acheteur/reservations" class="link-action">Voir mes réservations →</a>
        </div>

        <div class="confirmed-reservations-list">
          <div *ngFor="let res of confirmedReservations()" class="trophiva-card confirmed-res-card">
            <div class="confirmed-left">
              <span class="confirmed-icon text-success">
                <lucide-icon [img]="icons.ShoppingBag" [size]="28"></lucide-icon>
              </span>
              <div>
                <h3>{{ res.offerTitle }}</h3>
                <p>Restaurant : <strong>{{ res.restaurantName }}</strong> ({{ res.restaurantAddress }})</p>
                <p>Quantité : <strong>{{ res.requestedQuantity }} {{ res.unit }}</strong> • Total : <strong>{{ res.totalAmount }} MAD</strong> (à régler sur place)</p>
                <div *ngIf="res.pickupInstructions" class="instructions-bubble inline-icon-row">
                  <lucide-icon [img]="icons.MapPin" [size]="14"></lucide-icon>
                  <span>{{ res.pickupInstructions }}</span>
                </div>
              </div>
            </div>
            <div class="confirmed-time-box">
              <span>Plage de retrait :</span>
              <strong>{{ res.pickupWindowStart | date:'HH:mm' }} - {{ res.pickupWindowEnd | date:'HH:mm' }}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .inline-icon-row {
      display: inline-flex;
      align-items: center;
      gap: 8px;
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
    }
    .section-title-row h2 {
      font-size: 1.4rem;
    }
    .link-action {
      font-weight: 700;
      color: var(--color-brand-blue);
      font-size: 0.9rem;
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
    .qty-badge {
      font-size: 0.8rem;
      font-weight: 700;
      color: var(--color-dark-secondary);
    }
    .offer-title {
      font-size: 1.2rem;
    }
    .restaurant-name {
      font-weight: 700;
      font-size: 0.9rem;
      color: var(--color-dark-primary);
    }
    .restaurant-address {
      font-size: 0.82rem;
      color: var(--color-dark-secondary);
    }
    .pricing-row {
      display: flex;
      align-items: baseline;
      gap: 10px;
      margin: 4px 0;
    }
    .old-price {
      text-decoration: line-through;
      color: var(--color-dark-muted);
      font-size: 0.9rem;
    }
    .new-price {
      font-size: 1.4rem;
      font-weight: 800;
      color: var(--color-brand-blue);
    }
    .discount-pill {
      background: var(--color-brand-coral);
      color: white;
      font-size: 0.72rem;
      font-weight: 800;
      padding: 2px 6px;
      border-radius: var(--radius-xs);
    }
    .pickup-time {
      font-size: 0.82rem;
      color: var(--color-dark-secondary);
      background: var(--color-warm-secondary);
      padding: 6px 10px;
      border-radius: var(--radius-xs);
    }
    .offer-actions {
      margin-top: auto;
      padding-top: 8px;
    }

    .confirmed-reservations-list {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .confirmed-res-card {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 18px 24px;
      border-color: #10b981;
      background: #f0fdf4;
      flex-wrap: wrap;
      gap: 16px;
    }
    .confirmed-left {
      display: flex;
      align-items: flex-start;
      gap: 16px;
    }
    .confirmed-icon {
      display: inline-flex;
      align-items: center;
    }
    .confirmed-left h3 {
      font-size: 1.15rem;
      margin-bottom: 2px;
    }
    .confirmed-left p {
      font-size: 0.88rem;
    }
    .instructions-bubble {
      background: #dcfce7;
      padding: 6px 10px;
      border-radius: var(--radius-xs);
      font-size: 0.82rem;
      font-weight: 600;
      color: #065f46;
      margin-top: 6px;
    }
    .confirmed-time-box {
      background: var(--color-pure-white);
      border: 1.5px solid #10b981;
      padding: 10px 16px;
      border-radius: var(--radius-sm);
      text-align: right;
      display: flex;
      flex-direction: column;
      font-size: 0.85rem;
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
export class AcheteurDashboardComponent {
  public offerService = inject(OfferService);
  public reservationService = inject(ReservationService);

  public readonly icons = {
    Search,
    Utensils,
    Package,
    CheckCircle2,
    Sprout,
    Flame,
    MapPin,
    Clock,
    ShoppingBag
  };

  public pendingReservations = () => {
    return this.reservationService.reservations().filter(r => r.requesterRole === 'ACHETEUR' && r.status === 'EN_ATTENTE');
  };

  public confirmedReservations = () => {
    return this.reservationService.reservations().filter(r => r.requesterRole === 'ACHETEUR' && r.status === 'CONFIRMEE');
  };

  public getDiscountPercent(offer: any): number {
    if (!offer.initialPrice || !offer.reducedPrice) return 0;
    return Math.round(((offer.initialPrice - offer.reducedPrice) / offer.initialPrice) * 100);
  }
}