import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  LucideAngularModule,
  Handshake,
  ShoppingCart,
  Clock,
  MapPin,
  CircleX,
  Check,
  X,
  CircleCheck,
  ClipboardList
} from 'lucide-angular';
import { ReservationService } from '../../../core/services/reservation.service';
import { OfferService } from '../../../core/services/offer.service';
import { ToastService } from '../../../core/services/toast.service';
import { Reservation, ReservationStatus } from '../../../core/models/reservation.model';

@Component({
  selector: 'app-professionnel-reservations',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <div class="reservations-page">
      <div class="page-header">
        <div>
          <span class="section-label">Retraits & Commandes</span>
          <h1 class="page-title">Demandes de réservation</h1>
          <p class="page-subtitle">Validez les demandes des bénéficiaires et préparez les sacs pour le retrait sur place.</p>
        </div>
      </div>

      <!-- Filtres -->
      <div class="filter-tabs">
        <button 
          class="tab-btn" 
          [class.active]="activeFilter() === 'ALL'"
          (click)="setFilter('ALL')"
        >
          Toutes ({{ reservationService.reservations().length }})
        </button>
        <button 
          class="tab-btn" 
          [class.active]="activeFilter() === 'EN_ATTENTE'"
          (click)="setFilter('EN_ATTENTE')"
        >
          En attente ({{ getCount('EN_ATTENTE') }})
        </button>
        <button 
          class="tab-btn" 
          [class.active]="activeFilter() === 'CONFIRMEE'"
          (click)="setFilter('CONFIRMEE')"
        >
          Confirmées ({{ getCount('CONFIRMEE') }})
        </button>
        <button 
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
              <p class="res-requester">
                <span>Demandé par : <strong>{{ res.requesterName }}</strong></span>
                <span class="role-inline-badge" *ngIf="res.requesterRole === 'ASSOCIATION'">
                  (<lucide-icon [img]="Handshake" [size]="14"></lucide-icon><span>Association</span>)
                </span>
                <span class="role-inline-badge" *ngIf="res.requesterRole !== 'ASSOCIATION'">
                  (<lucide-icon [img]="ShoppingCart" [size]="14"></lucide-icon><span>Acheteur</span>)
                </span>
              </p>
              <p class="res-pickup-time">
                <lucide-icon [img]="Clock" [size]="15"></lucide-icon>
                <span>Créneau de retrait prévu : {{ res.pickupWindowStart | date:'HH:mm' }} - {{ res.pickupWindowEnd | date:'HH:mm' }}</span>
              </p>
              <div *ngIf="res.pickupInstructions" class="res-instructions-box">
                <lucide-icon [img]="MapPin" [size]="15"></lucide-icon>
                <span><strong>Consignes de retrait transmises :</strong> {{ res.pickupInstructions }}</span>
              </div>
              <div *ngIf="res.rejectionReason" class="res-rejection-box">
                <lucide-icon [img]="CircleX" [size]="15"></lucide-icon>
                <span><strong>Motif de refus :</strong> {{ res.rejectionReason }}</span>
              </div>
            </div>

            <div class="res-qty-col">
              <div class="res-qty-badge">
                <span class="qty-num">{{ res.requestedQuantity }}</span>
                <span class="qty-unit">{{ res.unit }}</span>
              </div>
              <div class="res-amount-due">
                <span>À encaisser sur place :</span>
                <strong>{{ res.totalAmount }} MAD</strong>
              </div>
            </div>
          </div>

          <!-- Actions de validation -->
          <div class="res-actions-bar" *ngIf="res.status === 'EN_ATTENTE'">
            <button class="btn btn-primary btn-with-icon" (click)="openConfirmModal(res)">
              <lucide-icon [img]="Check" [size]="16"></lucide-icon>
              <span>Accepter la réservation</span>
            </button>
            <button class="btn btn-outline delete-btn btn-with-icon" (click)="openRejectModal(res)">
              <lucide-icon [img]="X" [size]="16"></lucide-icon>
              <span>Refuser la demande</span>
            </button>
          </div>

          <div class="res-actions-bar" *ngIf="res.status === 'CONFIRMEE'">
            <button class="btn btn-secondary btn-sm btn-with-icon" (click)="markCollected(res)">
              <lucide-icon [img]="CircleCheck" [size]="15"></lucide-icon>
              <span>Marquer comme retiré sur place</span>
            </button>
          </div>
        </div>
      </div>

      <div class="empty-state" *ngIf="filteredList().length === 0">
        <div class="empty-state-icon">
          <lucide-icon [img]="ClipboardList" [size]="40"></lucide-icon>
        </div>
        <h3 class="empty-state-title">Aucune demande de réservation</h3>
        <p class="empty-state-desc">Les demandes des acheteurs et des associations apparaîtront ici.</p>
      </div>

      <!-- MODALE ACCEPTATION AVEC CONSIGNES DE RETRAIT -->
      <div class="modal-overlay" *ngIf="showConfirmModal()" (click)="closeModals()">
        <div class="modal-card trophiva-card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>Confirmer la réservation</h2>
            <button class="modal-close" (click)="closeModals()" aria-label="Fermer la boîte de dialogue">
              <lucide-icon [img]="X" [size]="16"></lucide-icon>
            </button>
          </div>
          <div class="modal-body" *ngIf="selectedReservation">
            <p style="margin-bottom: 14px;">
              Vous vous apprêtez à réserver <strong>{{ selectedReservation.requestedQuantity }} {{ selectedReservation.unit }}</strong> pour <strong>{{ selectedReservation.requesterName }}</strong>.
            </p>
            <div class="form-group">
              <label class="form-label">Consignes de retrait pour le bénéficiaire</label>
              <textarea 
                rows="3" 
                class="form-control" 
                [(ngModel)]="confirmInstructions"
                placeholder="ex. Présentez-vous au comptoir de retrait côté cour avec le numéro de commande..."
              ></textarea>
              <small class="form-helper">Ces instructions lui seront affichées dès la confirmation.</small>
            </div>
          </div>
          <div class="modal-actions">
            <button class="btn btn-secondary" (click)="closeModals()">Annuler</button>
            <button class="btn btn-primary" (click)="submitConfirm()">Confirmer et réserver</button>
          </div>
        </div>
      </div>

      <!-- MODALE REFUS AVEC MOTIF -->
      <div class="modal-overlay" *ngIf="showRejectModal()" (click)="closeModals()">
        <div class="modal-card trophiva-card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>Refuser la demande de réservation</h2>
            <button class="modal-close" (click)="closeModals()" aria-label="Fermer la boîte de dialogue">
              <lucide-icon [img]="X" [size]="16"></lucide-icon>
            </button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label">Motif du refus</label>
              <select class="form-select" [(ngModel)]="rejectReason">
                <option value="Quantité indisponible (rupture de stock imprévue)">Quantité indisponible (rupture de stock imprévue)</option>
                <option value="Créneau horaire de retrait saturé">Créneau horaire de retrait saturé</option>
                <option value="Fermeture exceptionnelle de l'établissement">Fermeture exceptionnelle de l'établissement</option>
                <option value="Autre raison">Autre raison</option>
              </select>
            </div>
          </div>
          <div class="modal-actions">
            <button class="btn btn-secondary" (click)="closeModals()">Annuler</button>
            <button class="btn btn-primary btn-coral" (click)="submitReject()">Confirmer le refus</button>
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
    .res-requester {
      font-size: 0.9rem;
      color: var(--color-dark-secondary);
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .role-inline-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .res-pickup-time {
      font-size: 0.9rem;
      color: var(--color-dark-secondary);
      display: flex;
      align-items: center;
      gap: 6px;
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

    /* Modale */
    .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(23, 22, 34, 0.6);
      backdrop-filter: blur(4px);
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .modal-card {
      width: 100%;
      max-width: 520px;
      padding: 28px;
      background: var(--color-pure-white);
      box-shadow: var(--shadow-lg);
    }
    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }
    .modal-close {
      background: none;
      border: 2px solid var(--color-dark-primary);
      border-radius: 50%;
      width: 30px;
      height: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      font-weight: 800;
    }
    .modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      margin-top: 20px;
    }
  `]
})
export class ProfessionnelReservationsComponent {
  public reservationService = inject(ReservationService);
  private offerService = inject(OfferService);
  private toastService = inject(ToastService);

  public readonly Handshake = Handshake;
  public readonly ShoppingCart = ShoppingCart;
  public readonly Clock = Clock;
  public readonly MapPin = MapPin;
  public readonly CircleX = CircleX;
  public readonly Check = Check;
  public readonly X = X;
  public readonly CircleCheck = CircleCheck;
  public readonly ClipboardList = ClipboardList;

  public activeFilter = signal<string>('ALL');
  public showConfirmModal = signal<boolean>(false);
  public showRejectModal = signal<boolean>(false);

  public selectedReservation: Reservation | null = null;
  public confirmInstructions = 'Présentez-vous au comptoir de retrait côté cour avec le numéro de commande.';
  public rejectReason = 'Quantité indisponible (rupture de stock imprévue)';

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

  public openConfirmModal(res: Reservation): void {
    // Vérifier si la quantité est toujours disponible dans l'offre
    const offer = this.offerService.getOfferById(res.offerId);
    if (offer && offer.availableQuantity < res.requestedQuantity) {
      this.toastService.error(`Impossible de confirmer : quantité disponible insuffisante (${offer.availableQuantity} restante(s)).`);
      return;
    }

    this.selectedReservation = res;
    this.showConfirmModal.set(true);
  }

  public submitConfirm(): void {
    if (!this.selectedReservation) return;

    this.reservationService.confirmReservation(this.selectedReservation.id, this.confirmInstructions).subscribe(() => {
      this.toastService.success(`Réservation #${this.selectedReservation?.id} confirmée.`);
      this.closeModals();
    });
  }

  public openRejectModal(res: Reservation): void {
    this.selectedReservation = res;
    this.showRejectModal.set(true);
  }

  public submitReject(): void {
    if (!this.selectedReservation) return;

    this.reservationService.rejectReservation(this.selectedReservation.id, this.rejectReason).subscribe(() => {
      this.toastService.info(`Réservation refusée.`);
      this.closeModals();
    });
  }

  public markCollected(res: Reservation): void {
    this.reservationService.completeReservation(res.id).subscribe(() => {
      this.toastService.success(`Commande #${res.id} marquée comme récupérée.`);
    });
  }

  public closeModals(): void {
    this.showConfirmModal.set(false);
    this.showRejectModal.set(false);
    this.selectedReservation = null;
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