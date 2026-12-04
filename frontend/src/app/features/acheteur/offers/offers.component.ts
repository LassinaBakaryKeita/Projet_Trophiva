import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  LucideAngularModule,
  Search,
  Clock,
  Utensils,
  X,
  MapPin,
  Info
} from 'lucide-angular';
import { OfferService } from '../../../core/services/offer.service';
import { ReservationService } from '../../../core/services/reservation.service';
import { AuthService } from '../../../core/auth/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { SurplusOffer } from '../../../core/models/offer.model';

const OFFER_CATEGORY_LABELS: Record<string, string> = {
  PLATS_CUISINES: 'Plats cuisinés',
  FRUITS_LEGUMES: 'Fruits & Légumes',
  BOULANGERIE: 'Boulangerie',
  PATISSERIE: 'Pâtisserie & Desserts',
  SALADES: 'Salades & Entrées',
  SOUPES: 'Soupes & Potages',
  PRODUITS_LAITIERS: 'Produits laitiers',
  AUTRE: 'Autre'
};

@Component({
  selector: 'app-acheteur-offers',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <div class="browse-page">
      <div class="page-header">
        <div>
          <span class="section-label">Catalogue Anti-Gaspi</span>
          <h1 class="page-title">Surplus alimentaires disponibles</h1>
          <p class="page-subtitle">Découvrez les plats et préparations des restaurants partenaires disponibles aujourd'hui.</p>
        </div>
      </div>

      <!-- Barre de recherche et filtres -->
      <div class="filters-card trophiva-card">
        <div class="filters-row">
          <div class="search-input-wrapper">
            <span class="search-icon">
              <lucide-icon [img]="icons.Search" [size]="16"></lucide-icon>
            </span>
            <input 
              type="text" 
              class="form-control search-input" 
              placeholder="Rechercher un plat, un restaurant ou un ingrédient..."
              [ngModel]="searchQuery()"
              (ngModelChange)="searchQuery.set($event)"
            />
          </div>

          <div class="filter-group">
            <select
              class="form-select filter-select"
              [ngModel]="selectedCategory()"
              (ngModelChange)="selectedCategory.set($event)"
            >
              <option value="ALL">Toutes les catégories</option>
              <option *ngFor="let cat of availableCategories()" [value]="cat.value">
                {{ cat.label }}
              </option>
            </select>
          </div>
        </div>
      </div>

      <!-- Grille des offres -->
      <div class="offers-grid" *ngIf="filteredOffers().length > 0">
        <div *ngFor="let offer of filteredOffers()" class="trophiva-card offer-card">
          <div class="offer-card-header">
            <span class="badge badge-secondary">{{ getCategoryLabel(offer.category) }}</span>
            <span class="stock-chip" [class.low-stock]="offer.availableQuantity <= 2">
              {{ offer.availableQuantity }} {{ offer.unit }} restante(s)
            </span>
          </div>

          <h3 class="offer-title">{{ offer.title }}</h3>
          <p class="restaurant-info">
            <strong>{{ offer.restaurantName }}</strong> • {{ offer.restaurantAddress }}
          </p>
          <p class="offer-description">{{ offer.description }}</p>

          <div class="pricing-card-row">
            <div class="prices">
              <span class="old-price">{{ offer.initialPrice }} MAD</span>
              <span class="new-price">{{ offer.reducedPrice }} MAD</span>
            </div>
            <span class="badge badge-coral">-{{ getDiscountPercent(offer) }}%</span>
          </div>

          <div class="pickup-info-box">
            <span class="inline-icon-row">
              <lucide-icon [img]="icons.Clock" [size]="14"></lucide-icon>
              <span>Retrait sur place :</span>
            </span>
            <strong>{{ offer.startAvailability | date:'HH:mm' }} - {{ offer.endAvailability | date:'HH:mm' }}</strong>
          </div>

          <div class="card-action-bar">
            <button class="btn btn-primary" style="width: 100%;" (click)="openReservationModal(offer)">
              Demander une réservation
            </button>
          </div>
        </div>
      </div>

      <div class="empty-state" *ngIf="filteredOffers().length === 0">
        <div class="empty-state-icon">
          <lucide-icon [img]="icons.Utensils" [size]="40"></lucide-icon>
        </div>
        <h3 class="empty-state-title">Aucune offre ne correspond à vos filtres</h3>
        <p class="empty-state-desc">Revenez un peu plus tard ou modifiez vos mots-clés de recherche.</p>
        <button
          *ngIf="hasActiveFilters()"
          type="button"
          class="btn btn-secondary"
          (click)="resetFilters()"
        >
          Réinitialiser les filtres
        </button>
      </div>

      <!-- MODALE DE DEMANDE DE RÉSERVATION -->
      <div class="modal-overlay" *ngIf="showModal()" (click)="closeModal()">
        <div class="modal-card trophiva-card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>Demande de réservation</h2>
            <button class="modal-close" (click)="closeModal()" aria-label="Fermer la boîte de dialogue">
              <lucide-icon [img]="icons.X" [size]="16"></lucide-icon>
            </button>
          </div>

          <div class="modal-body" *ngIf="selectedOffer">
            <div class="summary-offer-box">
              <h3 style="font-size: 1.2rem; margin-bottom: 4px;">{{ selectedOffer.title }}</h3>
              <p style="font-size: 0.9rem; color: var(--color-dark-secondary);">
                Proposé par <strong>{{ selectedOffer.restaurantName }}</strong>
              </p>
              <p class="inline-icon-row" style="font-size: 0.85rem; color: var(--color-dark-muted); margin-top: 4px;">
                <lucide-icon [img]="icons.MapPin" [size]="14"></lucide-icon>
                <span>{{ selectedOffer.restaurantAddress }}</span>
              </p>
            </div>

            <div class="form-group" style="margin-top: 16px;">
              <label class="form-label">Quantité souhaitée (max : {{ selectedOffer.availableQuantity }})</label>
              <div class="qty-stepper">
                <button type="button" class="btn btn-outline btn-sm stepper-btn" (click)="decreaseQty()">-</button>
                <span class="stepper-value">{{ requestedQuantity }} {{ selectedOffer.unit }}</span>
                <button type="button" class="btn btn-outline btn-sm stepper-btn" (click)="increaseQty()">+</button>
              </div>
            </div>

            <div class="recap-price-box">
              <div class="recap-row">
                <span>Prix unitaire réduit :</span>
                <span>{{ selectedOffer.reducedPrice }} MAD</span>
              </div>
              <div class="recap-row">
                <span>Quantité :</span>
                <span>× {{ requestedQuantity }}</span>
              </div>
              <div class="recap-divider"></div>
              <div class="recap-total">
                <span>Total à régler sur place lors du retrait :</span>
                <strong>{{ getTotalPrice() }} MAD</strong>
              </div>
            </div>

            <div class="mvp-notice">
              <lucide-icon [img]="icons.Info" [size]="16" style="flex-shrink: 0; margin-top: 2px;"></lucide-icon>
              <span>
                <strong>Rappel du fonctionnement :</strong> Votre demande sera transmise au restaurateur. Dès confirmation, vous pourrez retirer vos articles au restaurant durant le créneau <strong>{{ selectedOffer.startAvailability | date:'HH:mm' }} - {{ selectedOffer.endAvailability | date:'HH:mm' }}</strong>. Le règlement s'effectue directement sur place.
              </span>
            </div>
          </div>

          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" (click)="closeModal()">Annuler</button>
            <button type="button" class="btn btn-primary" (click)="submitReservation()">
              Confirmer ma demande de réservation
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .inline-icon-row {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .browse-page {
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
    .filters-card {
      padding: 16px 20px;
    }
    .filters-row {
      display: flex;
      gap: 16px;
      flex-wrap: wrap;
    }
    .search-input-wrapper {
      flex: 1;
      min-width: 260px;
      position: relative;
      display: flex;
      align-items: center;
    }
    .search-icon {
      position: absolute;
      left: 14px;
      display: inline-flex;
      align-items: center;
      color: var(--color-dark-secondary);
      pointer-events: none;
    }
    .search-input {
      padding-left: 40px;
    }
    .filter-group {
      display: flex;
      gap: 12px;
    }
    .filter-select {
      min-width: 200px;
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
    .offer-card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .stock-chip {
      font-size: 0.8rem;
      font-weight: 700;
      color: var(--color-dark-secondary);
    }
    .low-stock {
      color: var(--color-brand-coral);
    }
    .offer-title {
      font-size: 1.25rem;
    }
    .restaurant-info {
      font-size: 0.85rem;
      color: var(--color-dark-secondary);
    }
    .offer-description {
      font-size: 0.88rem;
      color: var(--color-dark-secondary);
      line-height: 1.4;
      flex: 1;
    }
    .pricing-card-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: var(--color-warm-white);
      border: 1px solid var(--color-warm-border);
      padding: 10px 14px;
      border-radius: var(--radius-sm);
    }
    .prices {
      display: flex;
      align-items: baseline;
      gap: 10px;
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
    .pickup-info-box {
      font-size: 0.82rem;
      color: var(--color-dark-secondary);
      background: var(--color-warm-secondary);
      padding: 8px 12px;
      border-radius: var(--radius-xs);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .card-action-bar {
      margin-top: auto;
      padding-top: 6px;
    }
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
      max-width: 540px;
      padding: 32px;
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
    }
    .summary-offer-box {
      background: var(--color-warm-secondary);
      border: 1.5px solid var(--color-dark-primary);
      padding: 14px 18px;
      border-radius: var(--radius-sm);
    }
    .qty-stepper {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .stepper-btn {
      width: 36px;
      height: 36px;
      font-size: 18px;
      font-weight: bold;
      border-radius: var(--radius-sm);
    }
    .stepper-value {
      font-size: 1.15rem;
      font-weight: 800;
    }
    .recap-price-box {
      background: var(--color-warm-white);
      border: 1px solid var(--color-warm-border);
      padding: 16px;
      border-radius: var(--radius-sm);
      margin-top: 16px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .recap-row {
      display: flex;
      justify-content: space-between;
      font-size: 0.9rem;
      color: var(--color-dark-secondary);
    }
    .recap-divider {
      border-bottom: 1px dashed var(--color-warm-border);
      margin: 4px 0;
    }
    .recap-total {
      display: flex;
      justify-content: space-between;
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--color-dark-primary);
    }
    .recap-total strong {
      font-size: 1.3rem;
      color: var(--color-brand-blue);
    }
    .mvp-notice {
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      color: #1e40af;
      padding: 12px;
      border-radius: var(--radius-xs);
      font-size: 0.82rem;
      line-height: 1.4;
      margin-top: 16px;
      display: flex;
      align-items: flex-start;
      gap: 8px;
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
    }
  `]
})
export class AcheteurOffersComponent {
  public offerService = inject(OfferService);
  private reservationService = inject(ReservationService);
  private authService = inject(AuthService);
  private toastService = inject(ToastService);

  public readonly icons = {
    Search,
    Clock,
    Utensils,
    X,
    MapPin,
    Info
  };

  public searchQuery = signal<string>('');
  public selectedCategory = signal<string>('ALL');

  public showModal = signal<boolean>(false);
  public selectedOffer: SurplusOffer | null = null;
  public requestedQuantity = 1;

  public availableCategories = computed(() => {
    const keys = new Set<string>(Object.keys(OFFER_CATEGORY_LABELS));
    for (const offer of this.offerService.activeOffers()) {
      if (offer.category) {
        keys.add(offer.category);
      }
    }
    return Array.from(keys).map(value => ({
      value,
      label: this.getCategoryLabel(value)
    }));
  });

  public hasActiveFilters = computed(() =>
    this.searchQuery().trim() !== '' || this.selectedCategory() !== 'ALL'
  );

  public filteredOffers = computed(() => {
    let list = this.offerService.activeOffers();
    const query = this.normalizeText(this.searchQuery());
    const category = this.selectedCategory();

    if (query) {
      list = list.filter(o =>
        this.normalizeText(o.title).includes(query) ||
        this.normalizeText(o.restaurantName).includes(query) ||
        this.normalizeText(o.description).includes(query) ||
        this.normalizeText(o.restaurantAddress).includes(query) ||
        this.normalizeText(this.getCategoryLabel(o.category)).includes(query)
      );
    }

    if (category !== 'ALL') {
      list = list.filter(o =>
        o.category === category ||
        this.normalizeText(o.category) === this.normalizeText(category)
      );
    }

    return list;
  });

  public getCategoryLabel(category?: string): string {
    if (!category) return 'Autre';
    return OFFER_CATEGORY_LABELS[category] ?? category;
  }

  public resetFilters(): void {
    this.searchQuery.set('');
    this.selectedCategory.set('ALL');
  }

  private normalizeText(value?: string | null): string {
    if (!value) return '';
    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  public openReservationModal(offer: SurplusOffer): void {
    this.selectedOffer = offer;
    this.requestedQuantity = 1;
    this.showModal.set(true);
  }

  public closeModal(): void {
    this.showModal.set(false);
    this.selectedOffer = null;
  }

  public increaseQty(): void {
    if (this.selectedOffer && this.requestedQuantity < this.selectedOffer.availableQuantity) {
      this.requestedQuantity++;
    }
  }

  public decreaseQty(): void {
    if (this.requestedQuantity > 1) {
      this.requestedQuantity--;
    }
  }

  public getTotalPrice(): number {
    if (!this.selectedOffer) return 0;
    return this.selectedOffer.reducedPrice * this.requestedQuantity;
  }

  public submitReservation(): void {
    if (!this.selectedOffer) return;

    const user = this.authService.currentUser();
    const requesterName = user?.firstName && user?.lastName
      ? `${user.firstName} ${user.lastName}`
      : 'Youssef El Mansouri';

    this.reservationService.createReservation({
      offerId: this.selectedOffer.id,
      offerTitle: this.selectedOffer.title,
      unitPrice: this.selectedOffer.reducedPrice,
      restaurantId: this.selectedOffer.restaurantId,
      restaurantName: this.selectedOffer.restaurantName,
      restaurantAddress: this.selectedOffer.restaurantAddress,
      restaurantPhone: this.selectedOffer.restaurantPhone,
      requesterId: user?.id || 'usr_ach_01',
      requesterName,
      requesterRole: 'ACHETEUR',
      requestedQuantity: this.requestedQuantity,
      unit: this.selectedOffer.unit,
      pickupWindowStart: this.selectedOffer.startAvailability,
      pickupWindowEnd: this.selectedOffer.endAvailability
    }).subscribe(() => {
      this.toastService.success('Votre demande de réservation a été transmise au restaurant.');
      this.closeModal();
    });
  }

  public getDiscountPercent(offer: SurplusOffer): number {
    if (!offer.initialPrice || !offer.reducedPrice) return 0;
    return Math.round(((offer.initialPrice - offer.reducedPrice) / offer.initialPrice) * 100);
  }
}