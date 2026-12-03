import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import {
  LucideAngularModule,
  Leaf,
  Home,
  Utensils,
  ShoppingCart,
  Handshake
} from 'lucide-angular';
import { AuthService } from '../../../core/auth/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { UserRole, RegisterRequest } from '../../../core/models/user.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, LucideAngularModule],
  template: `
    <div class="auth-page">
      <div class="auth-card trophiva-card">
        <!-- En-tête -->
        <div class="auth-header">
          <a routerLink="/" class="auth-logo">
            <span class="logo-mark">
              <lucide-icon [img]="Leaf" [size]="20"></lucide-icon>
            </span>
            <span class="logo-text">Trophiva</span>
          </a>
          <h1 class="auth-title">Créer votre compte</h1>
          <p class="auth-subtitle">
            Choisissez votre profil pour accéder à votre espace adapté.
          </p>
        </div>

        <!-- 1. Sélecteur de type de compte -->
        <div class="role-selector-wrapper">
          <label class="form-label" style="margin-bottom: 8px;">Type de profil</label>
          <div class="role-selector-grid">
            <button 
              type="button" 
              class="role-option"
              [class.active]="selectedRole() === 'PARTICULIER'"
              (click)="setRole('PARTICULIER')"
            >
              <span class="role-icon">
                <lucide-icon [img]="Home" [size]="20"></lucide-icon>
              </span>
              <span class="role-name">Particulier</span>
            </button>

            <button 
              type="button" 
              class="role-option"
              [class.active]="selectedRole() === 'PROFESSIONNEL'"
              (click)="setRole('PROFESSIONNEL')"
            >
              <span class="role-icon">
                <lucide-icon [img]="Utensils" [size]="20"></lucide-icon>
              </span>
              <span class="role-name">Restaurant</span>
            </button>

            <button 
              type="button" 
              class="role-option"
              [class.active]="selectedRole() === 'ACHETEUR'"
              (click)="setRole('ACHETEUR')"
            >
              <span class="role-icon">
                <lucide-icon [img]="ShoppingCart" [size]="20"></lucide-icon>
              </span>
              <span class="role-name">Acheteur</span>
            </button>

            <button 
              type="button" 
              class="role-option"
              [class.active]="selectedRole() === 'ASSOCIATION'"
              (click)="setRole('ASSOCIATION')"
            >
              <span class="role-icon">
                <lucide-icon [img]="Handshake" [size]="20"></lucide-icon>
              </span>
              <span class="role-name">Association</span>
            </button>
          </div>
        </div>

        <!-- 2. Formulaire adapté dynamiquement au rôle -->
        <form (ngSubmit)="onSubmit()" class="auth-form">
          <!-- Champs Particulier ou Acheteur -->
          <div *ngIf="selectedRole() === 'PARTICULIER' || selectedRole() === 'ACHETEUR'" class="form-row-2">
            <div class="form-group">
              <label class="form-label" for="firstName">Prénom</label>
              <input 
                id="firstName"
                type="text" 
                name="firstName" 
                [(ngModel)]="formData.firstName" 
                required 
                class="form-control" 
                placeholder="ex. Salma"
              />
            </div>
            <div class="form-group">
              <label class="form-label" for="lastName">Nom</label>
              <input 
                id="lastName"
                type="text" 
                name="lastName" 
                [(ngModel)]="formData.lastName" 
                required 
                class="form-control" 
                placeholder="ex. Benkirane"
              />
            </div>
          </div>

          <!-- Champs Professionnel (Restaurant) -->
          <div *ngIf="selectedRole() === 'PROFESSIONNEL'">
            <div class="form-group">
              <label class="form-label" for="restoName">Nom du restaurant</label>
              <input 
                id="restoName"
                type="text" 
                name="restaurantName" 
                [(ngModel)]="formData.restaurantName" 
                required 
                class="form-control" 
                placeholder="ex. Le Jardin Gourmand"
              />
            </div>
            <div class="form-group">
              <label class="form-label" for="managerName">Nom du responsable</label>
              <input 
                id="managerName"
                type="text" 
                name="managerName" 
                [(ngModel)]="formData.managerName" 
                required 
                class="form-control" 
                placeholder="ex. Karim Tazi"
              />
            </div>
            <div class="form-group">
              <label class="form-label" for="address">Adresse du restaurant</label>
              <input 
                id="address"
                type="text" 
                name="address" 
                [(ngModel)]="formData.address" 
                required 
                class="form-control" 
                placeholder="ex. 14, Avenue Hassan II, Casablanca"
              />
            </div>
          </div>

          <!-- Champs Association -->
          <div *ngIf="selectedRole() === 'ASSOCIATION'">
            <div class="form-group">
              <label class="form-label" for="assoName">Nom de l'association</label>
              <input 
                id="assoName"
                type="text" 
                name="associationName" 
                [(ngModel)]="formData.associationName" 
                required 
                class="form-control" 
                placeholder="ex. Solidarité Partage"
              />
            </div>
            <div class="form-group">
              <label class="form-label" for="assoManager">Nom du responsable</label>
              <input 
                id="assoManager"
                type="text" 
                name="managerName" 
                [(ngModel)]="formData.managerName" 
                required 
                class="form-control" 
                placeholder="ex. Amina Chraïbi"
              />
            </div>
            <div class="form-group">
              <label class="form-label" for="assoAddress">Adresse du siège</label>
              <input 
                id="assoAddress"
                type="text" 
                name="address" 
                [(ngModel)]="formData.address" 
                required 
                class="form-control" 
                placeholder="ex. 42, Rue Ibn Battouta, Rabat"
              />
            </div>
          </div>

          <!-- Téléphone -->
          <div class="form-group" *ngIf="selectedRole() !== 'PARTICULIER'">
            <label class="form-label" for="phone">Numéro de téléphone</label>
            <input 
              id="phone"
              type="tel" 
              name="phone" 
              [(ngModel)]="formData.phone" 
              class="form-control" 
              placeholder="ex. +212 5 22 00 00 00"
            />
          </div>

          <!-- Adresse e-mail -->
          <div class="form-group">
            <label class="form-label" for="email">Adresse e-mail</label>
            <input 
              id="email"
              type="email" 
              name="email" 
              [(ngModel)]="formData.email" 
              required 
              class="form-control" 
              placeholder="ex. contact@exemple.ma"
            />
          </div>

          <!-- Mot de passe -->
          <div class="form-group">
            <label class="form-label" for="pwd">Mot de passe</label>
            <input 
              id="pwd"
              type="password" 
              name="password" 
              [(ngModel)]="formData.password" 
              required 
              class="form-control" 
              placeholder="Minimum 8 caractères"
            />
          </div>

          <!-- Confirmation mot de passe pour Particulier -->
          <div class="form-group" *ngIf="selectedRole() === 'PARTICULIER'">
            <label class="form-label" for="confirmPwd">Confirmer le mot de passe</label>
            <input 
              id="confirmPwd"
              type="password" 
              name="confirmPassword" 
              [(ngModel)]="confirmPassword" 
              required 
              class="form-control" 
              placeholder="Confirmer votre mot de passe"
            />
          </div>

          <div *ngIf="errorMessage()" class="auth-error-alert">
            {{ errorMessage() }}
          </div>

          <button 
            type="submit" 
            class="btn btn-primary" 
            style="width: 100%; margin-top: 12px;"
            [disabled]="isLoading()"
          >
            <span *ngIf="!isLoading()">Créer mon compte</span>
            <span *ngIf="isLoading()">Création en cours...</span>
          </button>
        </form>

        <div class="auth-footer-prompt">
          <span>Déjà inscrit ?</span>
          <a routerLink="/auth/login" class="auth-link">Se connecter</a>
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
    .auth-page {
      min-height: calc(100vh - 120px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 40px 20px;
    }
    .auth-card {
      width: 100%;
      max-width: 540px;
      padding: 36px 32px;
    }
    .auth-header {
      text-align: center;
      margin-bottom: 24px;
    }
    .auth-logo {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 12px;
    }
    .logo-mark {
      background: var(--color-brand-green);
      border: 1.5px solid var(--color-dark-primary);
      border-radius: var(--radius-sm);
      width: 34px;
      height: 34px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--color-dark-primary);
    }
    .logo-text {
      font-family: var(--font-display);
      font-weight: 800;
      font-size: 1.4rem;
      color: var(--color-dark-primary);
    }
    .auth-title {
      font-size: 1.6rem;
      margin-bottom: 6px;
    }
    .auth-subtitle {
      font-size: 0.9rem;
      color: var(--color-dark-secondary);
    }
    .role-selector-wrapper {
      margin-bottom: 20px;
    }
    .role-selector-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
    }
    .role-option {
      background: var(--color-warm-white);
      border: 2px solid var(--color-warm-border);
      border-radius: var(--radius-sm);
      padding: 10px 4px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      cursor: pointer;
      transition: all var(--transition-fast);
    }
    .role-option:hover {
      border-color: var(--color-dark-primary);
      background: var(--color-warm-secondary);
    }
    .role-option.active {
      background: var(--color-brand-green);
      border-color: var(--color-dark-primary);
      box-shadow: var(--shadow-brutal-sm);
    }
    .role-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: var(--color-dark-primary);
    }
    .role-name {
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--color-dark-primary);
    }
    .form-row-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    .auth-error-alert {
      background: #fee2e2;
      border: 1.5px solid #ef4444;
      color: #b91c1c;
      padding: 10px 14px;
      border-radius: var(--radius-sm);
      font-size: 0.85rem;
      font-weight: 600;
      margin-bottom: 12px;
    }
    .auth-footer-prompt {
      text-align: center;
      font-size: 0.9rem;
      color: var(--color-dark-secondary);
      padding-top: 20px;
      margin-top: 20px;
      border-top: 1px solid var(--color-warm-border);
    }
    .auth-link {
      font-weight: 700;
      color: var(--color-brand-blue);
      margin-left: 6px;
    }
  `]
})
export class RegisterComponent {
  private authService = inject(AuthService);
  private toastService = inject(ToastService);

  public readonly Leaf = Leaf;
  public readonly Home = Home;
  public readonly Utensils = Utensils;
  public readonly ShoppingCart = ShoppingCart;
  public readonly Handshake = Handshake;

  public selectedRole = signal<UserRole>('PARTICULIER');
  public confirmPassword = '';
  public isLoading = signal<boolean>(false);
  public errorMessage = signal<string | null>(null);

  public formData: RegisterRequest = {
    email: '',
    password: '',
    role: 'PARTICULIER',
    firstName: '',
    lastName: '',
    restaurantName: '',
    associationName: '',
    managerName: '',
    address: '',
    phone: ''
  };

  public setRole(role: UserRole): void {
    this.selectedRole.set(role);
    this.formData.role = role;
    this.errorMessage.set(null);
  }

  public onSubmit(): void {
    if (!this.formData.email || !this.formData.password) {
      this.errorMessage.set('Veuillez renseigner votre adresse e-mail et votre mot de passe.');
      return;
    }

    if (this.formData.password.length < 8) {
      this.errorMessage.set('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }

    if (this.selectedRole() === 'PARTICULIER' && this.formData.password !== this.confirmPassword) {
      this.errorMessage.set('Les mots de passe saisis ne sont pas identiques.');
      return;
    }

    let firstName = (this.formData.firstName || '').trim();
    let lastName = (this.formData.lastName || '').trim();

    if (this.selectedRole() === 'PROFESSIONNEL' || this.selectedRole() === 'ASSOCIATION') {
      const managerParts = (this.formData.managerName || '').trim().split(/\s+/).filter(Boolean);
      if (managerParts.length === 0) {
        this.errorMessage.set('Veuillez renseigner le nom du responsable.');
        return;
      }
      firstName = managerParts[0];
      lastName = managerParts.length > 1 ? managerParts.slice(1).join(' ') : managerParts[0];
    } else if (!firstName || !lastName) {
      this.errorMessage.set('Veuillez renseigner votre prénom et votre nom.');
      return;
    }

    const payload: RegisterRequest = {
      ...this.formData,
      firstName,
      lastName,
      role: this.selectedRole(),
      restaurantName: this.formData.restaurantName || this.formData.associationName || undefined
    };

    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.authService.register(payload).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        this.toastService.success('Compte créé avec succès !');
        this.authService.navigateToWorkspace(res.user.role);
      },
      error: (err) => {
        this.isLoading.set(false);
        const validationErrors = err?.error?.details
          ? Object.values(err.error.details).join(' • ')
          : null;
        const backendMessage = validationErrors || err?.error?.message;
        this.errorMessage.set(backendMessage || 'Une erreur est survenue lors de la création du compte.');
        this.toastService.error('Erreur d\'inscription');
      }
    });
  }
}