import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  LucideAngularModule,
  Search,
  Apple,
  Milk,
  Box,
  Utensils,
  Leaf,
  AlertTriangle,
  Lightbulb,
  Salad,
  X,
  Info
} from 'lucide-angular';
import { InventoryService } from '../../../core/services/inventory.service';
import { FoodMonitoringService } from '../../../core/services/food-monitoring.service';
import { ToastService } from '../../../core/services/toast.service';
import {
  InventoryItem,
  FoodCategory,
  MaturityLevel,
  ConservationMode
} from '../../../core/models/food-item.model';

@Component({
  selector: 'app-particulier-inventory',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <div class="inventory-page">
      <!-- En-tête -->
      <div class="page-header">
        <div>
          <span class="section-label">Inventaire Domestique</span>
          <h1 class="page-title">Mes aliments enregistrés</h1>
          <p class="page-subtitle">Ajoutez et mettez à jour les produits de votre cuisine pour éviter le gaspillage.</p>
        </div>
        <button class="btn btn-primary" (click)="openAddModal()">
          + Ajouter un aliment
        </button>
      </div>

      <!-- Filtres et Recherche -->
      <div class="filters-card trophiva-card">
        <div class="filters-row">
          <div class="search-input-wrapper">
            <lucide-icon [img]="Search" [size]="16" class="search-icon"></lucide-icon>
            <input 
              type="text" 
              class="form-control search-input" 
              placeholder="Rechercher un aliment (tomates, lait, yaourts...)"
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
              <option value="FRUITS_LEGUMES">Fruits & Légumes</option>
              <option value="LIQUIDES">Liquides</option>
              <option value="EMBALLES_DLC_DDM">Emballés (DLC / DDM)</option>
              <option value="PLATS_PREPARES">Plats préparés & Restes</option>
            </select>

            <select
              class="form-select filter-select"
              [ngModel]="selectedPriority()"
              (ngModelChange)="selectedPriority.set($event)"
            >
              <option value="ALL">Toutes les priorités</option>
              <option value="A_CONSOMMER">À consommer en priorité</option>
              <option value="A_SURVEILLER">À surveiller</option>
              <option value="NORMAL">Normal</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Grille d'aliments -->
      <div class="items-grid" *ngIf="filteredItems().length > 0">
        <div *ngFor="let item of filteredItems()" class="trophiva-card item-card">
          <div class="item-card-top">
            <div class="category-chip">
              <lucide-icon [img]="getCategoryIcon(item.category)" [size]="15"></lucide-icon>
              <span>{{ getCategoryLabel(item.category) }}</span>
            </div>
            <span class="badge" [ngClass]="monitoringService.getPriorityBadgeClass(item.monitoringPriority)">
              {{ monitoringService.getPriorityLabel(item.monitoringPriority) }}
            </span>
          </div>

          <h3 class="item-name">{{ item.name }}</h3>

          <div class="item-attributes">
            <div class="attr-row">
              <span class="attr-label">Quantité :</span>
              <span class="attr-value">{{ item.quantity }} {{ item.unit }}</span>
            </div>

            <div class="attr-row">
              <span class="attr-label">Conservation :</span>
              <span class="attr-value">{{ getConservationLabel(item.conservationMode) }}</span>
            </div>

            <!-- Attributs spécifiques Fruits & Légumes -->
            <div *ngIf="item.category === 'FRUITS_LEGUMES'" class="attr-row">
              <span class="attr-label">Maturité :</span>
              <span class="attr-value">{{ getMaturityLabel(item.maturityLevel) }}</span>
            </div>

            <!-- Attributs spécifiques Liquides / Emballés -->
            <div *ngIf="item.containerState" class="attr-row">
              <span class="attr-label">Contenant :</span>
              <span class="attr-value">
                <span *ngIf="item.containerState === 'OUVERT'" class="inline-status-warn">
                  <lucide-icon [img]="AlertTriangle" [size]="14"></lucide-icon>
                  <span>Ouvert</span>
                </span>
                <span *ngIf="item.containerState !== 'OUVERT'">Fermé</span>
              </span>
            </div>

            <!-- Attributs spécifiques DLC / DDM -->
            <div *ngIf="item.category === 'EMBALLES_DLC_DDM' && item.expirationDate" class="attr-row">
              <span class="attr-label">{{ item.dateType || 'Date' }} :</span>
              <span
                class="attr-value"
                [class.text-danger]="item.daysRemaining !== undefined && item.daysRemaining !== null && item.daysRemaining <= 1"
              >
                {{ item.expirationDate }}<ng-container *ngIf="item.daysRemaining !== undefined && item.daysRemaining !== null"> ({{ item.daysRemaining }}j restants)</ng-container>
              </span>
            </div>

            <!-- Attributs spécifiques Plats préparés -->
            <div *ngIf="item.category === 'PLATS_PREPARES' && item.preparationDate" class="attr-row">
              <span class="attr-label">Préparé le :</span>
              <span class="attr-value">{{ item.preparationDate | date:'short' }}</span>
            </div>
          </div>

          <!-- Note de recommandation anti-gaspillage -->
          <div class="item-note" *ngIf="item.reminderNote">
            <lucide-icon [img]="Lightbulb" [size]="15"></lucide-icon>
            <span>{{ item.reminderNote }}</span>
          </div>

          <!-- Actions de la carte -->
          <div class="item-card-actions">
            <button class="btn btn-outline btn-sm" (click)="openEditModal(item)">
              Modifier
            </button>
            <button class="btn btn-outline btn-sm delete-btn" (click)="confirmDelete(item)">
              Supprimer
            </button>
          </div>
        </div>
      </div>

      <!-- État vide -->
      <div class="empty-state" *ngIf="filteredItems().length === 0">
        <div class="empty-state-icon">
          <lucide-icon [img]="Salad" [size]="40"></lucide-icon>
        </div>
        <h3 class="empty-state-title">Aucun aliment ne correspond à votre recherche</h3>
        <p class="empty-state-desc">
          Enregistrez les produits de vos courses ou ajustez vos critères de filtrage pour les visualiser ici.
        </p>
        <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
          <button
            *ngIf="hasActiveFilters()"
            type="button"
            class="btn btn-secondary"
            (click)="resetFilters()"
          >
            Réinitialiser les filtres
          </button>
          <button type="button" class="btn btn-primary" (click)="openAddModal()">
            + Ajouter un aliment
          </button>
        </div>
      </div>

      <!-- MODALE DYNAMIQUE D'AJOUT / ÉDITION D'ALIMENT -->
      <div class="modal-overlay" *ngIf="showModal()" (click)="closeModal()">
        <div class="modal-card trophiva-card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>{{ isEditing() ? "Modifier l'aliment" : 'Ajouter un aliment' }}</h2>
            <button class="modal-close" (click)="closeModal()" aria-label="Fermer la boîte de dialogue">
              <lucide-icon [img]="X" [size]="16"></lucide-icon>
            </button>
          </div>

          <form (ngSubmit)="saveItem()" class="modal-form">
            <div class="form-group">
              <label class="form-label">Catégorie d'aliment *</label>
              <select 
                class="form-select" 
                [(ngModel)]="currentItem.category" 
                name="category"
                required
              >
                <option value="FRUITS_LEGUMES">Fruits et Légumes</option>
                <option value="LIQUIDES">Liquides (lait, jus, boissons...)</option>
                <option value="EMBALLES_DLC_DDM">Produits emballés avec DLC ou DDM</option>
                <option value="PLATS_PREPARES">Plats préparés et restes de repas</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Nom de l'aliment *</label>
              <input 
                type="text" 
                class="form-control" 
                [(ngModel)]="currentItem.name" 
                name="name" 
                placeholder="ex. Pommes, Yaourt nature, Soupe..."
                required
              />
            </div>

            <div class="form-row-2">
              <div class="form-group">
                <label class="form-label">Quantité *</label>
                <input 
                  type="number" 
                  step="0.1" 
                  class="form-control" 
                  [(ngModel)]="currentItem.quantity" 
                  name="quantity" 
                  required
                />
              </div>
              <div class="form-group">
                <label class="form-label">Unité *</label>
                <select class="form-select" [(ngModel)]="currentItem.unit" name="unit">
                  <option value="pièce">pièce(s)</option>
                  <option value="kg">kg</option>
                  <option value="g">g</option>
                  <option value="L">L</option>
                  <option value="mL">mL</option>
                  <option value="portion">portion(s)</option>
                  <option value="pot">pot(s)</option>
                  <option value="paquet">paquet(s)</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Mode de conservation *</label>
              <select class="form-select" [(ngModel)]="currentItem.conservationMode" name="conservationMode">
                <option value="AMBIANTE">Température ambiante</option>
                <option value="REFRIGERATEUR">Réfrigérateur (au frais)</option>
                <option value="CONGELATEUR">Congélateur</option>
                <option value="AUTRE">Autre (cellier, placard...)</option>
              </select>
            </div>

            <!-- A. CHAMPS POUR FRUITS ET LÉGUMES -->
            <div *ngIf="currentItem.category === 'FRUITS_LEGUMES'" class="dynamic-category-fields">
              <div class="form-row-2">
                <div class="form-group">
                  <label class="form-label">Niveau de maturité</label>
                  <select class="form-select" [(ngModel)]="currentItem.maturityLevel" name="maturityLevel">
                    <option value="NON_MUR">Non mûr</option>
                    <option value="MUR">Mûr</option>
                    <option value="TRES_MUR">Très mûr (à consommer vite)</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">État visible</label>
                  <select class="form-select" [(ngModel)]="currentItem.conditionState" name="conditionState">
                    <option value="BON">Bon état</option>
                    <option value="ABIME">Légèrement abîmé</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- B. CHAMPS POUR LIQUIDES -->
            <div *ngIf="currentItem.category === 'LIQUIDES'" class="dynamic-category-fields">
              <div class="form-row-2">
                <div class="form-group">
                  <label class="form-label">État du contenant</label>
                  <select class="form-select" [(ngModel)]="currentItem.containerState" name="containerState">
                    <option value="FERME">Fermé / Scellé</option>
                    <option value="OUVERT">Déjà ouvert</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Date limite (si applicable)</label>
                  <input type="date" class="form-control" [(ngModel)]="currentItem.limitDate" name="limitDate" />
                </div>
              </div>
            </div>

            <!-- C. CHAMPS POUR EMBALLÉS AVEC DLC OU DDM -->
            <div *ngIf="currentItem.category === 'EMBALLES_DLC_DDM'" class="dynamic-category-fields">
              <div class="form-row-2">
                <div class="form-group">
                  <label class="form-label">Type de date indiquée *</label>
                  <select class="form-select" [(ngModel)]="currentItem.dateType" name="dateType" required>
                    <option value="DLC">DLC (Date Limite de Consommation impérative)</option>
                    <option value="DDM">DDM (Date de Durabilité Minimale - À consommer de préférence avant)</option>
                  </select>
                  <small class="form-helper form-helper-with-icon" *ngIf="currentItem.dateType === 'DLC'">
                    <lucide-icon [img]="AlertTriangle" [size]="14"></lucide-icon>
                    <span>La DLC est stricte pour des raisons sanitaires (viande, yaourts).</span>
                  </small>
                  <small class="form-helper form-helper-with-icon" *ngIf="currentItem.dateType !== 'DLC'">
                    <lucide-icon [img]="Info" [size]="14"></lucide-icon>
                    <span>La DDM indique que le produit reste consommable sans danger après la date (conserves, biscuits, riz).</span>
                  </small>
                </div>
                <div class="form-group">
                  <label class="form-label">Date sur l'emballage *</label>
                  <input type="date" class="form-control" [(ngModel)]="currentItem.expirationDate" name="expirationDate" required />
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">Contenant</label>
                <select class="form-select" [(ngModel)]="currentItem.containerState" name="containerState">
                  <option value="FERME">Fermé d'origine</option>
                  <option value="OUVERT">Ouvert</option>
                </select>
              </div>
            </div>

            <!-- D. CHAMPS POUR PLATS PRÉPARÉS ET RESTES -->
            <div *ngIf="currentItem.category === 'PLATS_PREPARES'" class="dynamic-category-fields">
              <div class="form-group">
                <label class="form-label">Date de préparation</label>
                <input type="date" class="form-control" [(ngModel)]="currentItem.preparationDate" name="preparationDate" />
              </div>
              <div class="form-group">
                <label class="form-label">État visible</label>
                <select class="form-select" [(ngModel)]="currentItem.conditionState" name="conditionState">
                  <option value="BON">Bon</option>
                  <option value="ABIME">Aspect douteux</option>
                </select>
              </div>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn btn-secondary" (click)="closeModal()">Annuler</button>
              <button type="submit" class="btn btn-primary">
                {{ isEditing() ? 'Enregistrer les modifications' : 'Ajouter à mon inventaire' }}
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
    .inventory-page {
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
      color: var(--color-dark-muted);
      pointer-events: none;
    }
    .search-input {
      padding-left: 40px;
    }
    .filter-group {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }
    .filter-select {
      width: auto;
      min-width: 180px;
    }
    .items-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
    }
    .item-card {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .item-card-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .category-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 0.82rem;
      font-weight: 700;
      color: var(--color-dark-secondary);
    }
    .item-name {
      font-size: 1.25rem;
      margin-bottom: 2px;
    }
    .item-attributes {
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 0.88rem;
    }
    .attr-row {
      display: flex;
      justify-content: space-between;
      border-bottom: 1px dashed var(--color-warm-border);
      padding-bottom: 4px;
    }
    .attr-label {
      color: var(--color-dark-secondary);
    }
    .attr-value {
      font-weight: 700;
      color: var(--color-dark-primary);
    }
    .inline-status-warn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      color: #d97706;
    }
    .item-note {
      background: #fdf6e7;
      padding: 8px 10px;
      border-radius: var(--radius-xs);
      border: 1px solid #f1dfb8;
      color: #92400e;
      font-size: 0.8rem;
      font-weight: 600;
      margin-top: 4px;
      display: flex;
      align-items: flex-start;
      gap: 6px;
    }
    .item-card-actions {
      display: flex;
      gap: 10px;
      margin-top: auto;
      padding-top: 10px;
    }
    .item-card-actions button {
      flex: 1;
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
      max-width: 600px;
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
    .dynamic-category-fields {
      background: var(--color-warm-white);
      border: 1.5px solid var(--color-dark-primary);
      border-radius: var(--radius-sm);
      padding: 16px;
      margin-bottom: 20px;
    }
    .form-helper-with-icon {
      display: flex;
      align-items: flex-start;
      gap: 6px;
      margin-top: 6px;
    }
    .form-row-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    .modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      margin-top: 24px;
    }
    @media (max-width: 1000px) {
      .items-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class ParticulierInventoryComponent {
  private inventoryService = inject(InventoryService);
  public monitoringService = inject(FoodMonitoringService);
  private toastService = inject(ToastService);

  public readonly Search = Search;
  public readonly AlertTriangle = AlertTriangle;
  public readonly Lightbulb = Lightbulb;
  public readonly Salad = Salad;
  public readonly X = X;
  public readonly Info = Info;

  public searchQuery = signal<string>('');
  public selectedCategory = signal<string>('ALL');
  public selectedPriority = signal<string>('ALL');

  public showModal = signal<boolean>(false);
  public isEditing = signal<boolean>(false);

  public currentItem: Partial<InventoryItem> = {
    category: 'FRUITS_LEGUMES',
    name: '',
    quantity: 1,
    unit: 'pièce',
    conservationMode: 'AMBIANTE',
    maturityLevel: 'MUR',
    conditionState: 'BON',
    containerState: 'FERME',
    dateType: 'DLC',
    monitoringPriority: 'NORMAL'
  };

  public hasActiveFilters = computed(() =>
    this.searchQuery().trim() !== '' ||
    this.selectedCategory() !== 'ALL' ||
    this.selectedPriority() !== 'ALL'
  );

  public filteredItems = computed(() => {
    let list = this.inventoryService.items();
    const query = this.normalizeText(this.searchQuery());
    const category = this.selectedCategory();
    const priority = this.selectedPriority();

    if (query) {
      list = list.filter(i =>
        this.normalizeText(i.name).includes(query) ||
        this.normalizeText(this.getCategoryLabel(i.category)).includes(query)
      );
    }

    if (category !== 'ALL') {
      list = list.filter(i => i.category === category);
    }

    if (priority !== 'ALL') {
      list = list.filter(i => i.monitoringPriority === priority);
    }

    return list;
  });

  public resetFilters(): void {
    this.searchQuery.set('');
    this.selectedCategory.set('ALL');
    this.selectedPriority.set('ALL');
  }

  private normalizeText(value?: string | null): string {
    if (!value) return '';
    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  public openAddModal(): void {
    this.isEditing.set(false);
    this.currentItem = {
      category: 'FRUITS_LEGUMES',
      name: '',
      quantity: 1,
      unit: 'pièce',
      conservationMode: 'AMBIANTE',
      maturityLevel: 'MUR',
      conditionState: 'BON',
      containerState: 'FERME',
      dateType: 'DLC',
      monitoringPriority: 'NORMAL'
    };
    this.showModal.set(true);
  }

  public openEditModal(item: InventoryItem): void {
    this.isEditing.set(true);
    this.currentItem = { ...item };
    this.showModal.set(true);
  }

  public closeModal(): void {
    this.showModal.set(false);
  }

  public saveItem(): void {
    if (!this.currentItem.name) return;

    if (this.isEditing() && this.currentItem.id) {
      this.inventoryService.updateItem(this.currentItem.id, this.currentItem).subscribe({
        next: () => {
          this.toastService.success(`Aliment "${this.currentItem.name}" mis à jour avec succès.`);
          this.closeModal();
        },
        error: () => {
          this.toastService.error("Impossible de mettre à jour l'aliment.");
        }
      });
    } else {
      this.inventoryService.addItem(this.currentItem).subscribe({
        next: () => {
          this.toastService.success(`Aliment "${this.currentItem.name}" ajouté à votre inventaire.`);
          this.closeModal();
        },
        error: () => {
          this.toastService.error("Impossible d'ajouter l'aliment. Vérifiez les champs.");
        }
      });
    }
  }

  public confirmDelete(item: InventoryItem): void {
    if (confirm(`Confirmez-vous la suppression de "${item.name}" de votre inventaire ?`)) {
      this.inventoryService.deleteItem(item.id).subscribe(() => {
        this.toastService.info(`"${item.name}" a été retiré de votre inventaire.`);
      });
    }
  }

  public getCategoryIcon(cat: FoodCategory) {
    switch (cat) {
      case 'FRUITS_LEGUMES': return Apple;
      case 'LIQUIDES': return Milk;
      case 'EMBALLES_DLC_DDM': return Box;
      case 'PLATS_PREPARES': return Utensils;
      default: return Leaf;
    }
  }

  public getCategoryLabel(cat: FoodCategory): string {
    switch (cat) {
      case 'FRUITS_LEGUMES': return 'Fruits & Légumes';
      case 'LIQUIDES': return 'Liquides';
      case 'EMBALLES_DLC_DDM': return 'Emballés (DLC/DDM)';
      case 'PLATS_PREPARES': return 'Plats & Restes';
    }
  }

  public getConservationLabel(mode: ConservationMode): string {
    switch (mode) {
      case 'AMBIANTE': return 'Température ambiante';
      case 'REFRIGERATEUR': return 'Réfrigérateur';
      case 'CONGELATEUR': return 'Congélateur';
      case 'AUTRE': return 'Autre';
    }
  }

  public getMaturityLabel(maturity?: MaturityLevel): string {
    switch (maturity) {
      case 'NON_MUR': return 'Non mûr';
      case 'MUR': return 'Mûr';
      case 'TRES_MUR': return 'Très mûr';
      default: return 'Normal';
    }
  }
}