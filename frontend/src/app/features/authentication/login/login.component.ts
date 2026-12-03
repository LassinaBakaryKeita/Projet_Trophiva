import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Leaf } from 'lucide-angular';
import { AuthService } from '../../../core/auth/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-login',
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
          <h1 class="auth-title">Connexion à votre espace</h1>
          <p class="auth-subtitle">
            Accédez à vos stocks ou à vos surplus alimentaires.
          </p>
        </div>

        <!-- Formulaire de connexion -->
        <form (ngSubmit)="onSubmit()" class="auth-form">
          <div class="form-group">
            <label class="form-label" for="email">Adresse e-mail</label>
            <input 
              id="email"
              type="email" 
              name="email"
              [(ngModel)]="email" 
              required
              class="form-control"
              placeholder="ex. salma@trophiva.ma"
              [disabled]="isLoading()"
            />
          </div>

          <div class="form-group">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <label class="form-label" for="password">Mot de passe</label>
              <button 
                type="button" 
                class="toggle-pwd-btn" 
                (click)="toggleShowPassword()"
              >
                {{ showPassword() ? 'Masquer' : 'Afficher' }}
              </button>
            </div>
            <input 
              id="password"
              [type]="showPassword() ? 'text' : 'password'" 
              name="password"
              [(ngModel)]="password" 
              required
              class="form-control"
              placeholder="••••••••"
              [disabled]="isLoading()"
            />
          </div>

          <div *ngIf="errorMessage()" class="auth-error-alert">
            {{ errorMessage() }}
          </div>

          <button 
            type="submit" 
            class="btn btn-primary" 
            style="width: 100%; margin-top: 8px;"
            [disabled]="isLoading() || !email || !password"
          >
            <span *ngIf="!isLoading()">Se connecter</span>
            <span *ngIf="isLoading()">Connexion en cours...</span>
          </button>
        </form>

        <div class="auth-footer-prompt">
          <span>Pas encore de compte ?</span>
          <a routerLink="/auth/register" class="auth-link">Créer un compte</a>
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
      max-width: 460px;
      padding: 36px 32px;
    }
    .auth-header {
      text-align: center;
      margin-bottom: 28px;
    }
    .auth-logo {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 16px;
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
      margin-bottom: 8px;
    }
    .auth-subtitle {
      font-size: 0.9rem;
      color: var(--color-dark-secondary);
    }
    .toggle-pwd-btn {
      background: none;
      border: none;
      font-size: 0.78rem;
      font-weight: 700;
      color: var(--color-brand-blue);
      cursor: pointer;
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
    .auth-divider {
      display: flex;
      align-items: center;
      text-align: center;
      margin: 24px 0 16px 0;
      color: var(--color-dark-muted);
      font-size: 0.72rem;
      font-weight: 800;
      letter-spacing: 0.06em;
    }
    .auth-divider::before, .auth-divider::after {
      content: '';
      flex: 1;
      border-bottom: 1px solid var(--color-warm-border);
    }
    .auth-divider span {
      padding: 0 10px;
    }
    .quick-demo-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      margin-bottom: 24px;
    }
    .auth-footer-prompt {
      text-align: center;
      font-size: 0.9rem;
      color: var(--color-dark-secondary);
      padding-top: 16px;
      border-top: 1px solid var(--color-warm-border);
    }
    .auth-link {
      font-weight: 700;
      color: var(--color-brand-blue);
      margin-left: 6px;
    }
  `]
})
export class LoginComponent {
  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  private router = inject(Router);

  public readonly Leaf = Leaf;

  public email = '';
  public password = '';
  public showPassword = signal<boolean>(false);
  public isLoading = signal<boolean>(false);
  public errorMessage = signal<string | null>(null);

  public toggleShowPassword(): void {
    this.showPassword.update(v => !v);
  }

  public onSubmit(): void {
    if (!this.email || !this.password) return;

    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.authService.login({ email: this.email, password: this.password }).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        this.toastService.success(`Bienvenue, ${res.user.firstName || res.user.restaurantName || res.user.associationName || 'utilisateur'} !`);
        this.authService.navigateToWorkspace(res.user.role);
      },
      error: () => {
        this.isLoading.set(false);
        this.errorMessage.set('Identifiants incorrects. Veuillez vérifier votre adresse e-mail et votre mot de passe.');
        this.toastService.error('Échec de connexion');
      }
    });
  }
}