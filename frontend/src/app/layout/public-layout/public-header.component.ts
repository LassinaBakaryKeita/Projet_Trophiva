import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { LucideAngularModule, Sprout, Menu, X } from 'lucide-angular';

@Component({
  selector: 'app-public-header',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
  template: `
    <header class="public-header">
      <div class="container header-container">
        <!-- Logo de la marque -->
        <a routerLink="/" (click)="scrollToTop()" class="logo">
          <span class="logo-mark">
            <lucide-icon [img]="icons.Sprout" [size]="20"></lucide-icon>
          </span>
          <span class="logo-text">Trophiva</span>
        </a>

        <!-- Liens de navigation bureau (alignés avec les sections de la page d'accueil) -->
        <nav class="nav-links">
          <a routerLink="/" fragment="engagements" (click)="navigateToSection($event, 'engagements')" class="nav-link">Notre mission</a>
          <a routerLink="/" fragment="comment-ca-marche" (click)="navigateToSection($event, 'comment-ca-marche')" class="nav-link">Comment ça marche</a>
          <a routerLink="/" fragment="profils" (click)="navigateToSection($event, 'profils')" class="nav-link">Pour qui ?</a>
          <a routerLink="/" fragment="rejoindre" (click)="navigateToSection($event, 'rejoindre')" class="nav-link">Nous rejoindre</a>
        </nav>

        <!-- Actions d'authentification -->
        <div class="auth-actions">
          <a routerLink="/auth/login" class="btn btn-outline btn-sm">Se connecter</a>
          <a routerLink="/auth/register" class="btn btn-primary btn-sm">Créer un compte</a>
        </div>

        <!-- Menu Hamburger Mobile -->
        <button
          type="button"
          class="mobile-toggle"
          (click)="toggleMobileMenu()"
          [attr.aria-expanded]="isMobileMenuOpen()"
          aria-label="Menu de navigation">
          <lucide-icon [img]="isMobileMenuOpen() ? icons.X : icons.Menu" [size]="22"></lucide-icon>
        </button>
      </div>

      <!-- Menu déroulant Mobile -->
      <div class="mobile-nav" *ngIf="isMobileMenuOpen()">
        <a routerLink="/" (click)="scrollToTop()" class="mobile-nav-link">Accueil</a>
        <a routerLink="/" fragment="engagements" (click)="navigateToSection($event, 'engagements')" class="mobile-nav-link">Notre mission</a>
        <a routerLink="/" fragment="comment-ca-marche" (click)="navigateToSection($event, 'comment-ca-marche')" class="mobile-nav-link">Comment ça marche</a>
        <a routerLink="/" fragment="profils" (click)="navigateToSection($event, 'profils')" class="mobile-nav-link">Pour qui ?</a>
        <a routerLink="/" fragment="rejoindre" (click)="navigateToSection($event, 'rejoindre')" class="mobile-nav-link">Nous rejoindre</a>
        <div class="mobile-auth-actions">
          <a routerLink="/auth/login" (click)="closeMobileMenu()" class="btn btn-secondary mobile-btn">Se connecter</a>
          <a routerLink="/auth/register" (click)="closeMobileMenu()" class="btn btn-primary mobile-btn">Créer un compte</a>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .public-header {
      position: sticky;
      top: 0;
      z-index: 100;
      background-color: rgba(255, 248, 234, 0.96);
      backdrop-filter: blur(8px);
      border-bottom: 2px solid var(--color-dark-primary);
      padding: 12px 0;
    }
    .header-container {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 0 16px;
    }
    .logo {
      display: flex;
      align-items: center;
      gap: 10px;
      text-decoration: none;
      flex-shrink: 0;
    }
    .logo-mark {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 38px;
      height: 38px;
      background: var(--color-brand-green);
      border: 2px solid var(--color-dark-primary);
      border-radius: var(--radius-sm);
      box-shadow: var(--shadow-brutal-sm);
    }
    .logo-text {
      font-family: var(--font-display);
      font-weight: 800;
      font-size: 1.45rem;
      letter-spacing: -0.04em;
      color: var(--color-dark-primary);
    }
    .nav-links {
      display: flex;
      align-items: center;
      gap: 24px;
    }
    .nav-link {
      font-weight: 600;
      font-size: 0.95rem;
      color: var(--color-dark-primary);
      text-decoration: none;
      white-space: nowrap;
      transition: color 0.15s ease;
    }
    .nav-link:hover {
      color: var(--color-brand-blue);
    }
    .auth-actions {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-shrink: 0;
    }
    .mobile-toggle {
      display: none;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      background: var(--color-warm-white);
      border: 2px solid var(--color-dark-primary);
      border-radius: var(--radius-sm);
      box-shadow: var(--shadow-brutal-sm);
      color: var(--color-dark-primary);
      cursor: pointer;
      flex-shrink: 0;
    }
    .mobile-nav {
      display: flex;
      flex-direction: column;
      padding: 16px 20px 20px;
      margin-top: 12px;
      background: var(--color-warm-white);
      border-top: 2px solid var(--color-dark-primary);
      gap: 10px;
    }
    .mobile-nav-link {
      font-weight: 700;
      font-size: 1.05rem;
      color: var(--color-dark-primary);
      text-decoration: none;
      padding: 8px 4px;
      border-bottom: 1px solid rgba(0, 0, 0, 0.08);
    }
    .mobile-auth-actions {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-top: 8px;
    }
    .mobile-btn {
      width: 100%;
      text-align: center;
      justify-content: center;
    }

    @media (max-width: 960px) {
      .nav-links, .auth-actions {
        display: none;
      }
      .mobile-toggle {
        display: flex;
      }
    }

    @media (max-width: 400px) {
      .logo-mark {
        width: 34px;
        height: 34px;
      }
      .logo-text {
        font-size: 1.25rem;
      }
    }
  `]
})
export class PublicHeaderComponent {
  private readonly router = inject(Router);
  public readonly icons = { Sprout, Menu, X };
  public isMobileMenuOpen = signal<boolean>(false);

  public toggleMobileMenu(): void {
    this.isMobileMenuOpen.update(v => !v);
  }

  public closeMobileMenu(): void {
    this.isMobileMenuOpen.set(false);
  }

  public scrollToTop(): void {
    this.closeMobileMenu();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  public navigateToSection(event: Event, fragment: string): void {
    event.preventDefault();
    this.closeMobileMenu();

    const scrollToElement = () => {
      const element = document.getElementById(fragment);
      if (element) {
        const headerOffset = 82;
        const elementPosition = element.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({
          top: elementPosition - headerOffset,
          behavior: 'smooth'
        });
      }
    };

    if (this.router.url.split('#')[0] === '/') {
      this.router.navigate([], { fragment, replaceUrl: true });
      scrollToElement();
    } else {
      this.router.navigate(['/'], { fragment }).then(() => {
        setTimeout(scrollToElement, 100);
      });
    }
  }
}