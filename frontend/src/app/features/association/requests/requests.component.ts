import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  LucideAngularModule,
  CircleCheck,
  Clock,
  FileText
} from 'lucide-angular';
import { ReservationService } from '../../../core/services/reservation.service';
import { ToastService } from '../../../core/services/toast.service';
import { Reservation, ReservationStatus } from '../../../core/models/reservation.model';

@Component({
  selector: 'app-association-requests',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="requests-page">
      <div class="page-header">
        <div>
          <span class="section-label">Suivi Associatif</span>
          <h1 class="page-title">Mes demandes de collecte</h1>
          <p class="page-subtitle">Suivez l'état des demandes formulées auprès des restaurants partenaires.</p>
        </div>
      </div>

      <div class="requests-list" *ngIf="myRequests().length > 0">
        <div *ngFor="let req of myRequests()" class="trophiva-card req-card">
          <div class="req-top">
            <span class="badge" [ngClass]="getStatusBadgeClass(req.status)">
              {{ getStatusLabel(req.status) }}
            </span>
            <span class="req-date">{{ req.createdAt | date:'short' }}</span>
          </div>

          <h3 class="req-title">{{ req.offerTitle }}</h3>
          <p class="resto-line">
            Restaurant partenaire : <strong>{{ req.restaurantName }}</strong> ({{ req.restaurantAddress }})
          </p>

          <div class="req-info-grid">
            <div>
              <span class="info-label">Volume demandé :</span>
              <strong>{{ req.requestedQuantity }} {{ req.unit }}</strong>
            </div>
            <div>
              <span class="info-label">Créneau d'enlèvement :</span>
              <strong>{{ req.pickupWindowStart | date:'HH:mm' }} - {{ req.pickupWindowEnd | date:'HH:mm' }}</strong>
            </div>
          </div>

          <div *ngIf="req.status === 'CONFIRMEE'" class="pickup-box confirmed-box">
            <h4>
              <lucide-icon [img]="CircleCheck" [size]="18"></lucide-icon>
              <span>Collecte validée par le restaurant</span>
            </h4>
            <p *ngIf="req.pickupInstructions">{{ req.pickupInstructions }}</p>
            <p *ngIf="!req.pickupInstructions">Présentez-vous sur place muni de vos caisses ou bacs de transport.</p>
          </div>

          <div *ngIf="req.status === 'EN_ATTENTE'" class="pickup-box pending-box">
            <lucide-icon [img]="Clock" [size]="16"></lucide-icon>
            <span>Demande en attente de réponse du restaurant.</span>
          </div>

          <div class="req-footer" *ngIf="req.status === 'EN_ATTENTE'">
            <button class="btn btn-outline btn-sm delete-btn" (click)="cancelRequest(req)">
              Annuler cette demande
            </button>
          </div>
        </div>
      </div>

      <div class="empty-state" *ngIf="myRequests().length === 0">
        <div class="empty-state-icon">
          <lucide-icon [img]="FileText" [size]="40"></lucide-icon>
        </div>
        <h3 class="empty-state-title">Aucune demande de collecte en cours</h3>
        <p class="empty-state-desc">Consultez les surplus disponibles pour formuler une demande de collecte solidaire.</p>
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
    .requests-page {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    .page-title {
      font-size: 2.2rem;
      margin: 6px 0;
    }
    .page-subtitle {
      color: var(--color-dark-secondary);
      font-size: 1rem;
    }

    .requests-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .req-card {
      display: flex;
      flex-direction: column;
      gap: 12px;
      border-color: var(--color-dark-primary);
    }
    .req-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 8px;
      border-bottom: 1px solid var(--color-warm-border);
    }
    .req-date {
      font-size: 0.8rem;
      color: var(--color-dark-muted);
    }
    .req-title {
      font-size: 1.3rem;
    }
    .resto-line {
      font-size: 0.9rem;
      color: var(--color-dark-secondary);
    }
    .req-info-grid {
      background: var(--color-warm-white);
      border: 1px solid var(--color-warm-border);
      padding: 12px 16px;
      border-radius: var(--radius-sm);
      display: flex;
      gap: 32px;
    }
    .info-label {
      font-size: 0.78rem;
      color: var(--color-dark-muted);
      text-transform: uppercase;
      display: block;
      margin-bottom: 2px;
    }
    .pickup-box {
      padding: 12px 16px;
      border-radius: var(--radius-sm);
      font-size: 0.88rem;
      line-height: 1.4;
    }
    .confirmed-box {
      background: #ecfdf5;
      border: 1.5px solid #10b981;
      color: #065f46;
    }
    .confirmed-box h4 {
      color: #065f46;
      margin-bottom: 4px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .pending-box {
      background: #fffbeb;
      border: 1.5px solid #f59e0b;
      color: #92400e;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .req-footer {
      display: flex;
      justify-content: flex-end;
      padding-top: 10px;
      border-top: 1px dashed var(--color-warm-border);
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
export class AssociationRequestsComponent {
  private reservationService = inject(ReservationService);
  private toastService = inject(ToastService);

  public readonly CircleCheck = CircleCheck;
  public readonly Clock = Clock;
  public readonly FileText = FileText;

  public myRequests = computed(() => {
    return this.reservationService.reservations().filter(r => r.requesterRole === 'ASSOCIATION');
  });

  public cancelRequest(req: Reservation): void {
    if (confirm('Souhaitez-vous annuler cette demande de collecte ?')) {
      this.reservationService.cancelReservation(req.id).subscribe(() => {
        this.toastService.info('Demande de collecte annulée.');
      });
    }
  }

  public getStatusLabel(status: ReservationStatus): string {
    switch (status) {
      case 'EN_ATTENTE': return 'En attente de validation';
      case 'CONFIRMEE': return 'Confirmée • Prête à collecter';
      case 'REFUSEE': return 'Refusée';
      case 'ANNULEE': return 'Annulée';
      case 'TERMINEE': return 'Collectée avec succès';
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