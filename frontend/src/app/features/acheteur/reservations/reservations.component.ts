import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {
  LucideAngularModule,
  Clock,
  MapPin,
  CircleX,
  X,
  ShoppingBag,
  Store,
  Info
} from 'lucide-angular';
import { ReservationService } from '../../../core/services/reservation.service';
import { OfferService } from '../../../core/services/offer.service';
import { ToastService } from '../../../core/services/toast.service';
import { Reservation, ReservationStatus } from '../../../core/models/reservation.model';

@Component({
  selector: 'app-acheteur-reservations',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
  template: `
    <div class="reservations-page">
      <div class="page-header">
        <div>
          <span class="section-label">Espace Acheteur</span>
          <h1 class="page-title">Mes réservations</h1>
          <p class="page-subtitle">Suivez l'état de vos paniers réservés et consultez les consignes de retrait sur place.</p>
        </div>
        <a routerLink="/app/acheteur" class="btn btn-primary">
          Explorer les offres
        </a>
      </div>

      <!-- Filtres -->
      <div class="filter-tabs">
        <button 
          type="button"
          class="tab-btn" 
          [class.active]="activeFilter() === 'ALL'"
          (click)="setFilter('ALL')"
        >
          Toutes ({{ reservationService.reservations().length }})
        </button>
        <button 
          type="button"
          class="tab-btn" 
          [class.active]="activeFilter() === 'EN_ATTENTE'"
          (click)="setFilter('EN_ATTENTE')"
        >
          En attente ({{ getCount('EN_ATTENTE') }})
        </button>
        <button 
          type="button"
          class="tab-btn" 
          [class.active]="activeFilter() === 'CONFIRMEE'"
          (click)="setFilter('CONFIRMEE')"
        >
          Confirmées ({{ getCount('CONFIRMEE') }})
        </button>
        <button 
          type="button"
          class="tab-btn" 
          [class.active]="activeFilter() === 'TERMINEE'"
          (click)="setFilter('TERMINEE')"
        >
          Récupérées ({{ getCount('TERMINEE') }})
        </button>
      </div>

      <!-- Liste des réservations -->
      <div class="reservations-list" *ngIf="filteredList().length > 0">
        <div *ngFor="let res of filteredList()" class="trophiva-card res-card">
          <div class="res-card-header">
            <div class="res-meta">
              <span class="res-id">#{{ res.id }}</span>
              <span class="badge" [ngClass]="getStatusBadgeClass(res.status)">
                {{ getStatusLabel(res.status) }}
              </span>
            </div>
            <div class="res-date">{{ res.createdAt | date:'short' }}</div>
          </div>

          <div class="res-content">
            <div class="res-main-col">
              <h3 class="res-offer-title">{{ res.offerTitle }}</h3>

              <p class="res-restaurant" *ngIf="getRestaurantName(res)">
                <lucide-icon [img]="Store" [size]="15"></lucide-icon>
                <span>Établissement : <strong>{{ getRestaurantName(res) }}</strong></span>
              </p>

              <p class="res-pickup-time">
                <lucide-icon [img]="Clock" [size]="15"></lucide-icon>
                <span>Créneau de retrait : {{ res.pickupWindowStart | date:'HH:mm' }} - {{ res.pickupWindowEnd | date:'HH:mm' }}</span>
              </p>

              <div *ngIf="res.status === 'EN_ATTENTE'" class="res-pending-box">
                <lucide-icon [img]="Info" [size]="16"></lucide-icon>
                <span>Votre demande est en cours de validation par le restaurateur.</span>
              </div>

              <div *ngIf="res.pickupInstructions" class="res-instructions-box">
                <lucide-icon [img]="MapPin" [size]="16"></lucide-icon>
                <span><strong>Consignes de retrait :</strong> {{ res.pickupInstructions }}</span>
              </div>

              <div *ngIf="res.rejectionReason" class="res-rejection-box">
                <lucide-icon [img]="CircleX" [size]="16"></lucide-icon>
                <span><strong>Motif du refus :</strong> {{ res.rejectionReason }}</span>
              </div>
            </div>

            <div class="res-qty-col">
              <div class="res-qty-badge">
                <span class="qty-num">{{ res.requestedQuantity }}</span>
                <span class="qty-unit">{{ res.unit }}</span>
              </div>
              <div class="res-amount-due">
                <span>À régler sur place :</span>
                <strong>{{ res.totalAmount }} MAD</strong>
              </div>
            </div>
          </div>

          <!-- Action d'annulation tant que la commande n'est pas retirée/terminée -->
          <div class="res-actions-bar" *ngIf="res.status === 'EN_ATTENTE' || res.status === 'CONFIRMEE'">
            <button type="button" class="btn btn-outline btn-sm delete-btn btn-with-icon" (click)="cancelReservation(res)">
              <lucide-icon [img]="X" [size]="15"></lucide-icon>
              <span>Annuler ma réservation</span>
            </button>
          </div>
        </div>
      </div>

      <!-- État vide -->
      <div class="empty-state" *ngIf="filteredList().length === 0">
        <div class="empty-state-icon">
          <lucide-icon [img]="ShoppingBag" [size]="40"></lucide-icon>
        </div>
        <h3 class="empty-state-title">Aucune réservation trouvée</h3>
        <p class="empty-state-desc">
          Parcourez les offres de surplus disponibles près de chez vous pour sauver des repas à prix réduit.
        </p>
        <a routerLink="/app/acheteur" class="btn btn-primary">
          Découvrir les offres
        </a>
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
    .reservations-page {
      display: flex;
      flex-direction: column;
      gap: 24px;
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

    .filter-tabs {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }
    .tab-btn {
      background: var(--color-pure-white);
      border: 1.5px solid var(--color-dark-primary);
      padding: 8px 16px;
      border-radius: var(--radius-full);
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--color-dark-primary);
      cursor: pointer;
      transition: all var(--transition-fast);
    }
    .tab-btn:hover {
      background: var(--color-warm-secondary);
    }
    .tab-btn.active {
      background: var(--color-dark-primary);
      color: var(--color-warm-white);
    }

    .reservations-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .res-card {
      display: flex;
      flex-direction: column;
      gap: 16px;
      border-color: var(--color-dark-primary);
    }
    .res-card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--color-warm-border);
    }
    .res-meta {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .res-id {
      font-family: monospace;
      font-weight: 700;
      color: var(--color-dark-secondary);
    }
    .res-date {
      font-size: 0.82rem;
      color: var(--color-dark-muted);
    }

    .res-content {
      display: flex;
      justify-content: space-between;
      gap: 20px;
      flex-wrap: wrap;
    }
    .res-main-col {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .res-offer-title {
      font-size: 1.3rem;
      margin-bottom: 4px;
    }
    .res-restaurant,
    .res-pickup-time {
      font-size: 0.9rem;
      color: var(--color-dark-secondary);
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .res-pending-box {
      background: #fffbeb;
      border: 1px solid #f59e0b;
      padding: 8px 12px;
      border-radius: var(--radius-xs);
      font-size: 0.85rem;
      color: #92400e;
      margin-top: 6px;
      display: flex;
      align-items: flex-start;
      gap: 8px;
    }
    .res-instructions-box {
      background: #ecfdf5;
      border: 1px solid #10b981;
      padding: 8px 12px;
      border-radius: var(--radius-xs);
      font-size: 0.85rem;
      color: #065f46;
      margin-top: 6px;
      display: flex;
      align-items: flex-start;
      gap: 8px;
    }
    .res-rejection-box {
      background: #fef2f2;
      border: 1px solid #ef4444;
      padding: 8px 12px;
      border-radius: var(--radius-xs);
      font-size: 0.85rem;
      color: #991b1b;
      margin-top: 6px;
      display: flex;
      align-items: flex-start;
      gap: 8px;
    }

    .res-qty-col {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 10px;
      text-align: right;
    }
    .res-qty-badge {
      background: var(--color-warm-secondary);
      border: 1.5px solid var(--color-dark-primary);
      padding: 6px 14px;
      border-radius: var(--radius-sm);
      display: flex;
      align-items: baseline;
      gap: 6px;
    }
    .qty-num {
      font-size: 1.4rem;
      font-weight: 800;
      font-family: var(--font-display);
    }
    .qty-unit {
      font-size: 0.85rem;
      font-weight: 700;
    }
    .res-amount-due {
      font-size: 0.85rem;
      color: var(--color-dark-secondary);
      display: flex;
      flex-direction: column;
    }
    .res-amount-due strong {
      font-size: 1.2rem;
      color: var(--color-brand-blue);
    }

    .res-actions-bar {
      display: flex;
      gap: 12px;
      padding-top: 14px;
      border-top: 1px dashed var(--color-warm-border);
    }
    .btn-with-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
    }
    .delete-btn:hover {
      background: #fee2e2;
      border-color: #ef4444;
      color: #b91c1c;
    }
    .empty-state-icon {
      display: flex;
      justify-content: center;
      color: var(--color-dark-secondary);
      margin-bottom: 12px;
    }
  `]
})
export class AcheteurReservationsComponent {
  public reservationService = inject(ReservationService);
  private offerService = inject(OfferService);
  private toastService = inject(ToastService);

  public readonly Clock = Clock;
  public readonly MapPin = MapPin;
  public readonly CircleX = CircleX;
  public readonly X = X;
  public readonly ShoppingBag = ShoppingBag;
  public readonly Store = Store;
  public readonly Info = Info;

  public activeFilter = signal<string>('ALL');

  public filteredList = computed(() => {
    const list = this.reservationService.reservations();
    if (this.activeFilter() === 'ALL') return list;
    return list.filter(r => r.status === this.activeFilter());
  });

  public setFilter(filter: string): void {
    this.activeFilter.set(filter);
  }

  public getCount(status: ReservationStatus): number {
    return this.reservationService.reservations().filter(r => r.status === status).length;
  }

  public getRestaurantName(res: Reservation): string {
    const directName = (res as unknown as { restaurantName?: string }).restaurantName;
    if (directName) return directName;
    const offer = this.offerService.getOfferById(res.offerId) as unknown as { restaurantName?: string } | undefined;
    return offer?.restaurantName || '';
  }

  public cancelReservation(res: Reservation): void {
    if (confirm(`Confirmez-vous l'annulation de votre réservation pour "${res.offerTitle}" ?`)) {
      this.reservationService.cancelReservation(res.id).subscribe({
        next: () => {
          this.toastService.info(`Réservation #${res.id} annulée.`);
        },
        error: () => {
          this.toastService.error("Impossible d'annuler cette réservation.");
        }
      });
    }
  }

  public getStatusLabel(status: ReservationStatus): string {
    switch (status) {
      case 'EN_ATTENTE': return 'En attente';
      case 'CONFIRMEE': return 'Confirmée';
      case 'REFUSEE': return 'Refusée';
      case 'ANNULEE': return 'Annulée';
      case 'TERMINEE': return 'Terminée';
    }
  }

  public getStatusBadgeClass(status: ReservationStatus): string {
    switch (status) {
      case 'EN_ATTENTE': return 'badge-amber';
      case 'CONFIRMEE': return 'badge-green';
      case 'REFUSEE': return 'badge-coral';
      case 'ANNULEE': return 'badge-dark';
      case 'TERMINEE': return 'badge-blue';
    }
  }
}