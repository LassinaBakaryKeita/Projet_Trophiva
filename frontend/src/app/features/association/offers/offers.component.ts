import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  LucideAngularModule,
  Search,
  MapPin,
  Clock,
  ShoppingBasket,
  X,
  Handshake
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
  selector: 'app-association-offers',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <div class="asso-offers-page">
      <div class="page-header">
        <div>
          <span class="section-label">Collecte Solidaire</span>
          <h1 class="page-title">Surplus disponibles pour redistribution</h1>
          <p class="page-subtitle">Repérez les surplus et demandez la mise à disposition de denrées alimentaires.</p>
        </div>
      </div>

      <!-- Filtres -->
      <div class="filters-card trophiva-card">
        <div class="filters-row">
          <div class="search-input-wrapper">
            <lucide-icon [img]="Search" [size]="16" class="search-icon"></lucide-icon>
            <input 
              type="text" 
              class="form-control search-input" 
              placeholder="Rechercher par plat, établissement ou ingrédient..."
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

      <!-- Grille des offres pour associations -->
      <div class="offers-grid" *ngIf="filteredOffers().length > 0">
        <div *ngFor="let offer of filteredOffers()" class="trophiva-card offer-card">
          <div class="card-header">
            <span class="badge badge-secondary">{{ getCategoryLabel(offer.category) }}</span>
            <span class="volume-badge">{{ offer.availableQuantity }} {{ offer.unit }} disponibles</span>
          </div>

          <h3 class="offer-title">{{ offer.title }}</h3>
          <p class="resto-info">
            <lucide-icon [img]="MapPin" [size]="15"></lucide-icon>
            <span><strong>{{ offer.restaurantName }}</strong> • {{ offer.restaurantAddress }}</span>
          </p>
          <p class="desc">{{ offer.description }}</p>

          <div class="pickup-timing">
            <lucide-icon [img]="Clock" [size]="15"></lucide-icon>
            <span>Plage de collecte : {{ offer.startAvailability | date:'HH:mm' }} - {{ offer.endAvailability | date:'HH:mm' }}</span>
          </div>

          <div class="card-footer">
            <button class="btn btn-primary" style="width: 100%;" (click)="openRequestModal(offer)">
              Demander une collecte
            </button>
          </div>
        </div>
      </div>

      <div class="empty-state" *ngIf="filteredOffers().length === 0">
        <div class="empty-state-icon">
          <lucide-icon [img]="ShoppingBasket" [size]="40"></lucide-icon>
        </div>
        <h3 class="empty-state-title">Aucun lot disponible</h3>
        <p class="empty-state-desc">De nouveaux surplus seront publiés par les restaurants dans l'après-midi.</p>
        <button
          *ngIf="hasActiveFilters()"
          type="button"
          class="btn btn-secondary"
          (click)="resetFilters()"
        >
          Réinitialiser les filtres
        </button>
      </div>

      <!-- MODALE DEMANDE DE COLLECTE ASSOCIATION -->
      <div class="modal-overlay" *ngIf="showModal()" (click)="closeModal()">
        <div class="modal-card trophiva-card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>Demande de collecte associative</h2>
            <button class="modal-close" (click)="closeModal()" aria-label="Fermer la boîte de dialogue">
              <lucide-icon [img]="X" [size]="16"></lucide-icon>
            </button>
          </div>

          <div class="modal-body" *ngIf="selectedOffer">
            <div class="summary-box">
              <h3>{{ selectedOffer.title }}</h3>
              <p>Lieu : <strong>{{ selectedOffer.restaurantName }}</strong> ({{ selectedOffer.restaurantAddress }})</p>
            </div>

            <div class="form-group" style="margin-top: 16px;">
              <label class="form-label">Volume ou quantité demandée (max : {{ selectedOffer.availableQuantity }})</label>
              <input 
                type="number" 
                min="1" 
                [max]="selectedOffer.availableQuantity" 
                class="form-control" 
                [(ngModel)]="requestedQuantity"
              />
            </div>

            <div class="asso-notice">
              <lucide-icon [img]="Handshake" [size]="16"></lucide-icon>
              <span><strong>Note de redistribution :</strong> Votre association formulera cette demande directement auprès du restaurant. Une fois la demande validée, vous conviendrez de l'enlèvement sur place.</span>
            </div>
          </div>

          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" (click)="closeModal()">Annuler</button>
            <button type="button" class="btn btn-primary" (click)="submitRequest()">
              Transmettre la demande de collecte
            </button>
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
    .asso-offers-page {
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
      color: var(--color-dark-muted);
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
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .volume-badge {
      font-size: 0.82rem;
      font-weight: 700;
      color: var(--color-dark-secondary);
    }
    .offer-title {
      font-size: 1.25rem;
    }
    .resto-info {
      font-size: 0.85rem;
      color: var(--color-dark-secondary);
      display: flex;
      align-items: flex-start;
      gap: 6px;
    }
    .desc {
      font-size: 0.88rem;
      color: var(--color-dark-secondary);
      line-height: 1.4;
      flex: 1;
    }
    .pickup-timing {
      font-size: 0.82rem;
      background: var(--color-warm-secondary);
      padding: 6px 10px;
      border-radius: var(--radius-xs);
      color: var(--color-dark-secondary);
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .card-footer {
      margin-top: auto;
      padding-top: 6px;
    }
    .empty-state-icon {
      display: flex;
      justify-content: center;
      color: var(--color-dark-secondary);
      margin-bottom: 12px;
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
    .summary-box {
      background: var(--color-warm-secondary);
      border: 1.5px solid var(--color-dark-primary);
      padding: 12px 16px;
      border-radius: var(--radius-sm);
    }
    .asso-notice {
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      color: #1e40af;
      padding: 10px 14px;
      border-radius: var(--radius-xs);
      font-size: 0.82rem;
      line-height: 1.4;
      margin-top: 14px;
      display: flex;
      align-items: flex-start;
      gap: 8px;
    }
    .modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      margin-top: 20px;
    }
    @media (max-width: 1000px) {
      .offers-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class AssociationOffersComponent {
  public offerService = inject(OfferService);
  private reservationService = inject(ReservationService);
  private authService = inject(AuthService);
  private toastService = inject(ToastService);

  public readonly Search = Search;
  public readonly MapPin = MapPin;
  public readonly Clock = Clock;
  public readonly ShoppingBasket = ShoppingBasket;
  public readonly X = X;
  public readonly Handshake = Handshake;

  public searchQuery = signal<string>('');
  public selectedCategory = signal<string>('ALL');

  public showModal = signal<boolean>(false);
  public selectedOffer: SurplusOffer | null = null;
  public requestedQuantity = 2;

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

  public openRequestModal(offer: SurplusOffer): void {
    this.selectedOffer = offer;
    this.requestedQuantity = Math.min(2, offer.availableQuantity);
    this.showModal.set(true);
  }

  public closeModal(): void {
    this.showModal.set(false);
    this.selectedOffer = null;
  }

  public submitRequest(): void {
    if (!this.selectedOffer) return;

    const user = this.authService.currentUser();
    const requesterName = user?.associationName || 'Solidarité Partage';

    this.reservationService.createReservation({
      offerId: this.selectedOffer.id,
      offerTitle: this.selectedOffer.title,
      unitPrice: this.selectedOffer.reducedPrice,
      restaurantId: this.selectedOffer.restaurantId,
      restaurantName: this.selectedOffer.restaurantName,
      restaurantAddress: this.selectedOffer.restaurantAddress,
      restaurantPhone: this.selectedOffer.restaurantPhone,
      requesterId: user?.id || 'usr_asso_01',
      requesterName,
      requesterRole: 'ASSOCIATION',
      requestedQuantity: this.requestedQuantity,
      unit: this.selectedOffer.unit,
      pickupWindowStart: this.selectedOffer.startAvailability,
      pickupWindowEnd: this.selectedOffer.endAvailability
    }).subscribe(() => {
      this.toastService.success('Demande de collecte transmise au partenaire.');
      this.closeModal();
    });
  }
}