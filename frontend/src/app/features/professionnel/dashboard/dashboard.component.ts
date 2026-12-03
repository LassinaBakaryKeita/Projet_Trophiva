import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {
  LucideAngularModule,
  Utensils,
  CircleCheck,
  Inbox,
  Handshake,
  AlertTriangle,
  Clock
} from 'lucide-angular';
import { OfferService } from '../../../core/services/offer.service';
import { ReservationService } from '../../../core/services/reservation.service';

@Component({
  selector: 'app-professionnel-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
  template: `
    <div class="space-page">
      <div class="page-header">
        <div>
          <span class="section-label">Espace Restaurateur</span>
          <h1 class="page-title">Tableau de bord des surplus</h1>
          <p class="page-subtitle">Valorisez vos préparations invendues et gérez vos retraits sur place.</p>
        </div>
        <div class="page-actions">
          <a routerLink="/app/professionnel/offres" class="btn btn-primary">
            + Publier une offre de surplus
          </a>
        </div>
      </div>

      <!-- Métriques clés Restaurant -->
      <div class="metrics-grid">
        <div class="trophiva-card metric-card">
          <div class="metric-icon">
            <lucide-icon [img]="Utensils" [size]="26"></lucide-icon>
          </div>
          <div class="metric-value">{{ offerService.restaurantStats().totalOffers }}</div>
          <div class="metric-label">Total des offres</div>
        </div>

        <div class="trophiva-card metric-card alert-success-card">
          <div class="metric-icon text-success">
            <lucide-icon [img]="CircleCheck" [size]="26"></lucide-icon>
          </div>
          <div class="metric-value text-success">{{ offerService.restaurantStats().activeOffers }}</div>
          <div class="metric-label">Offres actuellement en ligne</div>
        </div>

        <div class="trophiva-card metric-card alert-warning-card">
          <div class="metric-icon text-warning">
            <lucide-icon [img]="Inbox" [size]="26"></lucide-icon>
          </div>
          <div class="metric-value text-warning">{{ reservationService.pendingForRestaurant().length }}</div>
          <div class="metric-label">Réservations en attente</div>
        </div>

        <div class="trophiva-card metric-card">
          <div class="metric-icon">
            <lucide-icon [img]="Handshake" [size]="26"></lucide-icon>
          </div>
          <div class="metric-value">{{ offerService.restaurantStats().completedReservations }}</div>
          <div class="metric-label">Repas sauvés ce mois-ci</div>
        </div>
      </div>

      <!-- Demandes de réservation nécessitant une action -->
      <div class="dashboard-section" *ngIf="reservationService.pendingForRestaurant().length > 0">
        <div class="section-title-row">
          <h2 class="section-heading-with-icon">
            <lucide-icon [img]="AlertTriangle" [size]="22"></lucide-icon>
            <span>Demandes de réservation en attente de validation</span>
          </h2>
          <a routerLink="/app/professionnel/reservations" class="link-action">Traiter toutes les demandes →</a>
        </div>

        <div class="pending-requests-grid">
          <div *ngFor="let res of reservationService.pendingForRestaurant()" class="trophiva-card pending-card">
            <div class="pending-header">
              <span class="badge badge-amber">En attente de confirmation</span>
              <span class="pending-time">{{ res.createdAt | date:'shortTime' }}</span>
            </div>
            
            <h3 class="pending-offer-title">{{ res.offerTitle }}</h3>
            <div class="pending-details">
              <p><strong>Demandeur :</strong> {{ res.requesterName }} ({{ res.requesterRole }})</p>
              <p><strong>Quantité demandée :</strong> {{ res.requestedQuantity }} {{ res.unit }}</p>
              <p><strong>Montant à régler sur place :</strong> <span class="price-tag">{{ res.totalAmount }} MAD</span></p>
            </div>

            <div class="pending-actions">
              <a routerLink="/app/professionnel/reservations" class="btn btn-primary btn-sm" style="width: 100%;">
                Examiner et valider la demande
              </a>
            </div>
          </div>
        </div>
      </div>

      <!-- Offres actuellement disponibles -->
      <div class="dashboard-section">
        <div class="section-title-row">
          <h2 class="section-heading-with-icon">
            <lucide-icon [img]="Utensils" [size]="22"></lucide-icon>
            <span>Mes offres de surplus en cours</span>
          </h2>
          <a routerLink="/app/professionnel/offres" class="link-action">Gérer mes offres →</a>
        </div>

        <div class="offers-grid">
          <div *ngFor="let offer of offerService.activeOffers()" class="trophiva-card offer-card">
            <div class="offer-card-top">
              <span class="badge badge-green">Publiée</span>
              <span class="quantity-left">{{ offer.availableQuantity }} / {{ offer.initialQuantity }} {{ offer.unit }} restants</span>
            </div>

            <h3 class="offer-title">{{ offer.title }}</h3>
            <p class="offer-desc">{{ offer.description }}</p>

            <div class="price-row">
              <span class="old-price">{{ offer.initialPrice }} MAD</span>
              <span class="new-price">{{ offer.reducedPrice }} MAD</span>
            </div>

            <div class="availability-row">
              <lucide-icon [img]="Clock" [size]="15"></lucide-icon>
              <span>Retrait : {{ offer.startAvailability | date:'HH:mm' }} - {{ offer.endAvailability | date:'HH:mm' }}</span>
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

    .pending-requests-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 20px;
    }
    .pending-card {
      display: flex;
      flex-direction: column;
      gap: 12px;
      border-color: #f59e0b;
    }
    .pending-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .pending-time {
      font-size: 0.8rem;
      color: var(--color-dark-muted);
    }
    .pending-offer-title {
      font-size: 1.15rem;
    }
    .pending-details {
      font-size: 0.9rem;
      color: var(--color-dark-secondary);
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .price-tag {
      font-weight: 800;
      color: var(--color-dark-primary);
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
    .offer-card-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .quantity-left {
      font-size: 0.82rem;
      font-weight: 700;
      color: var(--color-dark-secondary);
    }
    .offer-title {
      font-size: 1.15rem;
    }
    .offer-desc {
      font-size: 0.88rem;
      color: var(--color-dark-secondary);
      line-height: 1.4;
      flex: 1;
    }
    .price-row {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .old-price {
      text-decoration: line-through;
      color: var(--color-dark-muted);
      font-size: 0.9rem;
    }
    .new-price {
      font-weight: 800;
      font-size: 1.25rem;
      color: var(--color-brand-blue);
    }
    .availability-row {
      font-size: 0.82rem;
      color: var(--color-dark-secondary);
      background: var(--color-warm-secondary);
      padding: 6px 10px;
      border-radius: var(--radius-xs);
      display: flex;
      align-items: center;
      gap: 6px;
    }

    @media (max-width: 1000px) {
      .metrics-grid {
        grid-template-columns: repeat(2, 1fr);
      }
      .pending-requests-grid, .offers-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class ProfessionnelDashboardComponent {
  public offerService = inject(OfferService);
  public reservationService = inject(ReservationService);

  public readonly Utensils = Utensils;
  public readonly CircleCheck = CircleCheck;
  public readonly Inbox = Inbox;
  public readonly Handshake = Handshake;
  public readonly AlertTriangle = AlertTriangle;
  public readonly Clock = Clock;
}