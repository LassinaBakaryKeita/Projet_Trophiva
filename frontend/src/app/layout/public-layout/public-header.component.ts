import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LucideAngularModule, Sprout } from 'lucide-angular';

@Component({
  selector: 'app-public-header',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
  template: `
    <header class="public-header">
      <div class="container header-container">
        <!-- Logo de la marque -->
        <a routerLink="/" class="logo">
          <span class="logo-mark">
            <lucide-icon [img]="icons.Sprout" [size]="22"></lucide-icon>
          </span>
          <span class="logo-text">Trophiva</span>
        </a>

        <!-- Liens de navigation bureau -->
        <nav class="nav-links">
          <a routerLink="/" fragment="comment-ca-marche" class="nav-link">Comment ça marche</a>
          <a routerLink="/" fragment="engagements" class="nav-link">Nos engagements</a>
          <a routerLink="/" fragment="profils" class="nav-link">Pour qui ?</a>
          <a routerLink="/" fragment="a-propos" class="nav-link">À propos</a>
        </nav>

        <!-- Actions d'authentification -->
        <div class="auth-actions">
          <a routerLink="/auth/login" class="btn btn-outline btn-sm">Se connecter</a>
          <a routerLink="/auth/register" class="btn btn-primary btn-sm">Créer un compte</a>
        </div>

        <!-- Menu Hamburger Mobile -->
        <button class="mobile-toggle" (click)="toggleMobileMenu()" aria-label="Ouvrir le menu">
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>

      <!-- Menu déroulant Mobile -->
      <div class="mobile-nav" *ngIf="isMobileMenuOpen()">
        <a routerLink="/" (click)="closeMobileMenu()" class="mobile-nav-link">Accueil</a>
        <a routerLink="/" fragment="comment-ca-marche" (click)="closeMobileMenu()" class="mobile-nav-link">Comment ça marche</a>
        <a routerLink="/" fragment="engagements" (click)="closeMobileMenu()" class="mobile-nav-link">Nos engagements</a>
        <a routerLink="/" fragment="profils" (click)="closeMobileMenu()" class="mobile-nav-link">Pour qui ?</a>
        <a routerLink="/" fragment="a-propos" (click)="closeMobileMenu()" class="mobile-nav-link">À propos</a>
        <div class="mobile-auth-actions">
          <a routerLink="/auth/login" (click)="closeMobileMenu()" class="btn btn-secondary" style="width: 100%;">Se connecter</a>
          <a routerLink="/auth/register" (click)="closeMobileMenu()" class="btn btn-primary" style="width: 100%;">Créer un compte</a>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .public-header {
      position: sticky;
      top: 0;
      z-index: 100;
      background-color: rgba(255, 248, 234, 0.95);
      backdrop-filter: blur(8px);
      border-bottom: 2px solid var(--color-dark-primary);
      padding: 16px 0;
    }
    .header-container {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .logo {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .logo-mark {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      background: var(--color-brand-green);
      border: 2px solid var(--color-dark-primary);
      border-radius: var(--radius-sm);
      box-shadow: var(--shadow-brutal-sm);
    }
    .logo-text {
      font-family: var(--font-display);
      font-weight: 800;
      font-size: 1.5rem;
      letter-spacing: -0.04em;
      color: var(--color-dark-primary);
    }
    .nav-links {
      display: flex;
      gap: 28px;
    }
    .nav-link {
      font-weight: 600;
      font-size: 0.95rem;
      color: var(--color-dark-primary);
      position: relative;
    }
    .nav-link:hover {
      color: var(--color-brand-blue);
    }
    .auth-actions {
      display: flex;
      gap: 12px;
    }
    .mobile-toggle {
      display: none;
      flex-direction: column;
      gap: 5px;
      background: none;
      border: none;
      cursor: pointer;
      padding: 4px;
    }
    .mobile-toggle span {
      display: block;
      width: 24px;
      height: 2.5px;
      background-color: var(--color-dark-primary);
      border-radius: 2px;
    }
    .mobile-nav {
      display: flex;
      flex-direction: column;
      padding: 20px 24px;
      background: var(--color-warm-white);
      border-top: 2px solid var(--color-dark-primary);
      gap: 14px;
    }
    .mobile-nav-link {
      font-weight: 700;
      font-size: 1.05rem;
      color: var(--color-dark-primary);
      padding: 6px 0;
    }
    .mobile-auth-actions {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-top: 10px;
    }
    @media (max-width: 900px) {
      .nav-links, .auth-actions {
        display: none;
      }
      .mobile-toggle {
        display: flex;
      }
    }
  `]
})
export class PublicHeaderComponent {
  public readonly icons = { Sprout };
  public isMobileMenuOpen = signal<boolean>(false);

  public toggleMobileMenu(): void {
    this.isMobileMenuOpen.update(v => !v);
  }

  public closeMobileMenu(): void {
    this.isMobileMenuOpen.set(false);
  }
}