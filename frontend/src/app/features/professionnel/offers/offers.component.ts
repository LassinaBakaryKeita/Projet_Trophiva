import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  LucideAngularModule,
  Lightbulb,
  Clock,
  Utensils,
  X
} from 'lucide-angular';
import { OfferService } from '../../../core/services/offer.service';
import { ToastService } from '../../../core/services/toast.service';
import { SurplusOffer, OfferStatus } from '../../../core/models/offer.model';

@Component({
  selector: 'app-professionnel-offers',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <div class="offers-page">
      <div class="page-header">
        <div>
          <span class="section-label">Gestion des surplus</span>
          <h1 class="page-title">Mes offres publiées</h1>
          <p class="page-subtitle">Renseignez vos surplus du jour, ajustez les prix et fixez vos créneaux de retrait.</p>
        </div>
        <button class="btn btn-primary" (click)="openCreateModal()">
          + Créer une offre de surplus
        </button>
      </div>

      <!-- Filtres par statut -->
      <div class="status-filters">
        <button 
          type="button" 
          class="status-filter-btn" 
          [class.active]="selectedStatus() === 'ALL'"
          (click)="setStatusFilter('ALL')"
        >
          Toutes ({{ offerService.offers().length }})
        </button>
        <button 
          type="button" 
          class="status-filter-btn" 
          [class.active]="selectedStatus() === 'PUBLIEE'"
          (click)="setStatusFilter('PUBLIEE')"
        >
          En ligne ({{ getStatusCount('PUBLIEE') }})
        </button>
        <button 
          type="button" 
          class="status-filter-btn" 
          [class.active]="selectedStatus() === 'BROUILLON'"
          (click)="setStatusFilter('BROUILLON')"
        >
          Brouillons ({{ getStatusCount('BROUILLON') }})
        </button>
        <button 
          type="button" 
          class="status-filter-btn" 
          [class.active]="selectedStatus() === 'EPUISEE'"
          (click)="setStatusFilter('EPUISEE')"
        >
          Épuisées ({{ getStatusCount('EPUISEE') }})
        </button>
      </div>

      <!-- Liste des offres -->
      <div class="offers-grid" *ngIf="filteredOffers().length > 0">
        <div *ngFor="let offer of filteredOffers()" class="trophiva-card offer-card">
          <div class="offer-card-top">
            <span class="badge" [ngClass]="getStatusBadgeClass(offer.status)">
              {{ getStatusLabel(offer.status) }}
            </span>
            <span class="quantity-tag">
              {{ offer.availableQuantity }} / {{ offer.initialQuantity }} {{ offer.unit }} restants
            </span>
          </div>

          <h3 class="offer-title">{{ offer.title }}</h3>
          <p class="offer-description">{{ offer.description }}</p>

          <div class="pricing-box">
            <div class="price-comparison">
              <span class="initial-price">{{ offer.initialPrice }} MAD</span>
              <span class="reduced-price">{{ offer.reducedPrice }} MAD</span>
            </div>
            <div *ngIf="offer.suggestedPriceMin && offer.suggestedPriceMax" class="suggested-range-pill">
              <lucide-icon [img]="Lightbulb" [size]="14"></lucide-icon>
              <span>Fourchette conseillée : {{ offer.suggestedPriceMin }} - {{ offer.suggestedPriceMax }} MAD</span>
            </div>
          </div>

          <div class="availability-box">
            <span class="avail-icon">
              <lucide-icon [img]="Clock" [size]="18"></lucide-icon>
            </span>
            <div class="avail-text">
              <span>Retrait : <strong>{{ offer.startAvailability | date:'HH:mm' }} - {{ offer.endAvailability | date:'HH:mm' }}</strong></span>
              <small>{{ offer.startAvailability | date:'mediumDate' }}</small>
            </div>
          </div>

          <!-- Actions de gestion -->
          <div class="offer-card-actions">
            <button class="btn btn-outline btn-sm" (click)="openEditModal(offer)">
              Modifier
            </button>
            <button 
              *ngIf="offer.status === 'PUBLIEE'" 
              class="btn btn-secondary btn-sm" 
              (click)="updateStatus(offer, 'EPUISEE')"
            >
              Marquer épuisée
            </button>
            <button 
              *ngIf="offer.status === 'EPUISEE' || offer.status === 'BROUILLON'" 
              class="btn btn-primary btn-sm" 
              (click)="updateStatus(offer, 'PUBLIEE')"
            >
              Publier
            </button>
            <button class="btn btn-outline btn-sm delete-btn" (click)="deleteOffer(offer)">
              Supprimer
            </button>
          </div>
        </div>
      </div>

      <div class="empty-state" *ngIf="filteredOffers().length === 0">
        <div class="empty-state-icon">
          <lucide-icon [img]="Utensils" [size]="40"></lucide-icon>
        </div>
        <h3 class="empty-state-title">Aucune offre pour ce filtre</h3>
        <p class="empty-state-desc">Publiez les surplus de votre cuisine pour en faire profiter vos voisins.</p>
        <button class="btn btn-primary" (click)="openCreateModal()">
          + Créer une première offre
        </button>
      </div>

      <!-- MODALE CRÉATION / ÉDITION D'OFFRE SURPLUS -->
      <div class="modal-overlay" *ngIf="showModal()" (click)="closeModal()">
        <div class="modal-card trophiva-card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>{{ isEditing() ? "Modifier l'offre de surplus" : "Nouvelle offre de surplus" }}</h2>
            <button class="modal-close" (click)="closeModal()" aria-label="Fermer la boîte de dialogue">
              <lucide-icon [img]="X" [size]="16"></lucide-icon>
            </button>
          </div>

          <form (ngSubmit)="saveOffer()" class="modal-form">
            <div class="form-group">
              <label class="form-label">Titre du plat ou du lot *</label>
              <input 
                type="text" 
                class="form-control" 
                [(ngModel)]="currentOffer.title" 
                name="title" 
                placeholder="ex. Paniers déjeuners : Salades fraîches & Quiches"
                required
              />
            </div>

            <div class="form-group">
              <label class="form-label">Description détaillée</label>
              <textarea 
                rows="3" 
                class="form-control" 
                [(ngModel)]="currentOffer.description" 
                name="description" 
                placeholder="Précisez la composition, les allergènes éventuels ou les conseils de réchauffage..."
              ></textarea>
            </div>

            <div class="form-row-3">
              <div class="form-group">
                <label class="form-label">Catégorie</label>
                <select class="form-select" [(ngModel)]="currentOffer.category" name="category">
                  <option value="PLATS_CUISINES">Plats cuisinés</option>
                  <option value="PLATS_PREPARES">Plats préparés</option>
                  <option value="PAIN_VIENNOISERIES">Boulangerie & Pâtisserie</option>
                  <option value="FRUITS_LEGUMES">Salades, Fruits & Légumes</option>
                  <option value="PRODUITS_LAITIERS">Produits laitiers & Desserts</option>
                  <option value="VIANDES_POISSONS">Viandes & Poissons</option>
                  <option value="BOISSONS">Boissons</option>
                  <option value="AUTRES">Autres</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Quantité disponible *</label>
                <input 
                  type="number" 
                  min="1" 
                  class="form-control" 
                  [(ngModel)]="currentOffer.availableQuantity" 
                  name="availableQuantity" 
                  required
                />
              </div>

              <div class="form-group">
                <label class="form-label">Unité</label>
                <select class="form-select" [(ngModel)]="currentOffer.unit" name="unit">
                  <option value="portion">portion(s)</option>
                  <option value="panier">panier(s)</option>
                  <option value="lot">lot(s)</option>
                  <option value="kg">kg</option>
                  <option value="bouteille 75cl">bouteille 75cl</option>
                </select>
              </div>
            </div>

            <div class="form-row-2">
              <div class="form-group">
                <label class="form-label">Prix initial habituel (MAD) *</label>
                <input 
                  type="number" 
                  class="form-control" 
                  [(ngModel)]="currentOffer.initialPrice" 
                  name="initialPrice" 
                  placeholder="ex. 80"
                  required
                />
              </div>

              <div class="form-group">
                <label class="form-label">Prix réduit proposé (MAD) *</label>
                <input 
                  type="number" 
                  class="form-control" 
                  [(ngModel)]="currentOffer.reducedPrice" 
                  name="reducedPrice" 
                  placeholder="ex. 35"
                  required
                />
              </div>
            </div>

            <!-- Fourchette indicative préparée pour l'API Spring Boot (Section 12.4 du brief) -->
            <div class="suggested-range-banner">
              <strong class="suggested-banner-title">
                <lucide-icon [img]="Lightbulb" [size]="15"></lucide-icon>
                <span>Fourchette de prix indicative :</span>
              </strong>
              <span>
                {{ currentOffer.suggestedPriceMin && currentOffer.suggestedPriceMax 
                  ? currentOffer.suggestedPriceMin + ' MAD à ' + currentOffer.suggestedPriceMax + ' MAD (fournie par la plateforme)'
                  : 'Sera calculée ou affinée selon les critères de valorisation du backend.' }}
              </span>
            </div>

            <div class="form-row-2">
              <div class="form-group">
                <label class="form-label">Heure de début du retrait *</label>
                <input 
                  type="time" 
                  class="form-control" 
                  [(ngModel)]="startTime" 
                  name="startTime" 
                  required
                />
              </div>

              <div class="form-group">
                <label class="form-label">Heure de fin du retrait *</label>
                <input 
                  type="time" 
                  class="form-control" 
                  [(ngModel)]="endTime" 
                  name="endTime" 
                  required
                />
              </div>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn btn-secondary" (click)="closeModal()">Annuler</button>
              <button type="submit" class="btn btn-primary" [disabled]="isSubmitting()">
                {{ isEditing() ? 'Enregistrer les modifications' : 'Publier immédiatement' }}
              </button>
            </div>
          </form>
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
    .offers-page {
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

    .status-filters {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }
    .status-filter-btn {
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
    .status-filter-btn:hover {
      background: var(--color-warm-secondary);
    }
    .status-filter-btn.active {
      background: var(--color-dark-primary);
      color: var(--color-warm-white);
    }

    .offers-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
    }
    .offer-card {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .offer-card-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .quantity-tag {
      font-size: 0.82rem;
      font-weight: 800;
      color: var(--color-dark-secondary);
    }
    .offer-title {
      font-size: 1.25rem;
    }
    .offer-description {
      font-size: 0.88rem;
      color: var(--color-dark-secondary);
      line-height: 1.4;
      flex: 1;
    }
    .pricing-box {
      background: var(--color-warm-white);
      border: 1px solid var(--color-warm-border);
      padding: 10px 14px;
      border-radius: var(--radius-sm);
    }
    .price-comparison {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .initial-price {
      text-decoration: line-through;
      color: var(--color-dark-muted);
      font-size: 0.9rem;
    }
    .reduced-price {
      font-size: 1.35rem;
      font-weight: 800;
      color: var(--color-brand-blue);
    }
    .suggested-range-pill {
      font-size: 0.78rem;
      color: #92400e;
      font-weight: 600;
      margin-top: 4px;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .availability-box {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 12px;
      background: var(--color-warm-secondary);
      border-radius: var(--radius-xs);
    }
    .avail-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: var(--color-dark-secondary);
    }
    .avail-text {
      display: flex;
      flex-direction: column;
      font-size: 0.85rem;
    }
    .avail-text small {
      color: var(--color-dark-secondary);
    }

    .offer-card-actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      margin-top: auto;
      padding-top: 10px;
    }
    .offer-card-actions button {
      flex: 1;
      min-width: 80px;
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
      max-width: 650px;
      max-height: 90vh;
      overflow-y: auto;
      padding: 32px;
      background: var(--color-pure-white);
      box-shadow: var(--shadow-lg);
    }
    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }
    .modal-close {
      background: none;
      border: 2px solid var(--color-dark-primary);
      border-radius: 50%;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      font-weight: 800;
    }
    .form-row-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    .form-row-3 {
      display: grid;
      grid-template-columns: 1.5fr 1fr 1fr;
      gap: 12px;
    }
    .suggested-range-banner {
      background: #fdf6e7;
      border: 1.5px solid #f59e0b;
      padding: 10px 14px;
      border-radius: var(--radius-sm);
      font-size: 0.85rem;
      color: #92400e;
      margin-bottom: 16px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .suggested-banner-title {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      margin-top: 24px;
    }

    @media (max-width: 1000px) {
      .offers-grid {
        grid-template-columns: 1fr;
      }
      .form-row-3 {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class ProfessionnelOffersComponent {
  public offerService = inject(OfferService);
  private toastService = inject(ToastService);

  public readonly Lightbulb = Lightbulb;
  public readonly Clock = Clock;
  public readonly Utensils = Utensils;
  public readonly X = X;

  public selectedStatus = signal<string>('ALL');
  public showModal = signal<boolean>(false);
  public isEditing = signal<boolean>(false);
  public isSubmitting = signal<boolean>(false);

  public startTime = '18:00';
  public endTime = '21:30';

  public currentOffer: Partial<SurplusOffer> = {
    title: '',
    description: '',
    category: 'PLATS_CUISINES',
    availableQuantity: 4,
    initialQuantity: 4,
    unit: 'portion',
    initialPrice: 70,
    reducedPrice: 35,
    suggestedPriceMin: 30,
    suggestedPriceMax: 45,
    status: 'PUBLIEE'
  };

  public filteredOffers = computed(() => {
    const list = this.offerService.offers();
    if (this.selectedStatus() === 'ALL') {
      return list;
    }
    return list.filter(o => o.status === this.selectedStatus());
  });

  public setStatusFilter(status: string): void {
    this.selectedStatus.set(status);
  }

  public getStatusCount(status: OfferStatus): number {
    return this.offerService.offers().filter(o => o.status === status).length;
  }

  public openCreateModal(): void {
    this.isEditing.set(false);
    this.startTime = '18:00';
    this.endTime = '21:30';
    this.currentOffer = {
      title: '',
      description: '',
      category: 'PLATS_CUISINES',
      availableQuantity: 4,
      initialQuantity: 4,
      unit: 'portion',
      initialPrice: 70,
      reducedPrice: 35,
      suggestedPriceMin: 30,
      suggestedPriceMax: 45,
      status: 'PUBLIEE'
    };
    this.showModal.set(true);
  }

  public openEditModal(offer: SurplusOffer): void {
    this.isEditing.set(true);
    this.currentOffer = { ...offer };
    if (offer.startAvailability?.includes('T')) {
      this.startTime = offer.startAvailability.split('T')[1].substring(0, 5);
    }
    if (offer.endAvailability?.includes('T')) {
      this.endTime = offer.endAvailability.split('T')[1].substring(0, 5);
    }
    this.showModal.set(true);
  }

  public closeModal(): void {
    this.showModal.set(false);
    this.isSubmitting.set(false);
  }

  public saveOffer(): void {
    if (!this.currentOffer.title || this.isSubmitting()) return;

    this.isSubmitting.set(true);
    const offerTitle = this.currentOffer.title;
    const todayStr = new Date().toISOString().split('T')[0];
    this.currentOffer.startAvailability = `${todayStr}T${this.startTime}:00`;
    this.currentOffer.endAvailability = `${todayStr}T${this.endTime}:00`;

    if (this.isEditing() && this.currentOffer.id) {
      this.offerService.updateOffer(this.currentOffer.id, this.currentOffer).subscribe({
        next: () => {
          this.toastService.success(`L'offre "${offerTitle}" a été mise à jour.`);
          this.closeModal();
        },
        error: (err) => {
          this.isSubmitting.set(false);
          const msg = err?.error?.message || "Erreur lors de la mise à jour de l'offre.";
          this.toastService.error(msg);
        }
      });
    } else {
      this.currentOffer.initialQuantity = this.currentOffer.availableQuantity;
      this.offerService.createOffer(this.currentOffer).subscribe({
        next: () => {
          this.toastService.success(`L'offre "${offerTitle}" a été publiée avec succès !`);
          this.closeModal();
        },
        error: (err) => {
          this.isSubmitting.set(false);
          const msg = err?.error?.message || "Erreur lors de la publication de l'offre.";
          this.toastService.error(msg);
        }
      });
    }
  }

  public updateStatus(offer: SurplusOffer, status: OfferStatus): void {
    this.offerService.updateOfferStatus(offer.id, status).subscribe({
      next: () => {
        this.toastService.info(`Statut de l'offre modifié : ${status}`);
      },
      error: (err) => {
        const msg = err?.error?.message || "Impossible de modifier le statut.";
        this.toastService.error(msg);
      }
    });
  }

  public deleteOffer(offer: SurplusOffer): void {
    if (confirm(`Confirmez-vous la suppression de l'offre "${offer.title}" ?`)) {
      this.offerService.deleteOffer(offer.id).subscribe({
        next: () => {
          this.toastService.info(`L'offre "${offer.title}" a été supprimée.`);
        },
        error: (err) => {
          const msg = err?.error?.message || "Impossible de supprimer l'offre.";
          this.toastService.error(msg);
        }
      });
    }
  }

  public getStatusLabel(status: OfferStatus): string {
    switch (status) {
      case 'PUBLIEE': return 'En ligne';
      case 'BROUILLON': return 'Brouillon';
      case 'EPUISEE': return 'Épuisée';
      case 'EXPIREE': return 'Expirée';
      case 'ANNULEE': return 'Annulée';
    }
  }

  public getStatusBadgeClass(status: OfferStatus): string {
    switch (status) {
      case 'PUBLIEE': return 'badge-green';
      case 'BROUILLON': return 'badge-secondary';
      case 'EPUISEE': return 'badge-amber';
      case 'EXPIREE': return 'badge-coral';
      case 'ANNULEE': return 'badge-dark';
    }
  }
}