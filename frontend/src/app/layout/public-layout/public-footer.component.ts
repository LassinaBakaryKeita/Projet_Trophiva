import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LucideAngularModule, Sprout } from 'lucide-angular';

@Component({
  selector: 'app-public-footer',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
  template: `
    <footer class="public-footer">
      <div class="container footer-content">
        <!-- Colonne Marque -->
        <div class="footer-brand">
          <div class="brand-title">
            <span class="logo-mark">
              <lucide-icon [img]="icons.Sprout" [size]="20" color="#171622"></lucide-icon>
            </span>
            <span>Trophiva</span>
          </div>
          <p class="brand-phrase">
            « Préserver les aliments, c'est aussi préserver la vie. »
          </p>
          <p class="brand-desc">
            Plateforme engagée pour la gestion préventive des stocks domestiques, la valorisation des surplus des restaurateurs et la redistribution solidaire.
          </p>
        </div>

        <!-- Colonne Piliers -->
        <div class="footer-col">
          <h4 class="col-title">Nos 3 piliers</h4>
          <ul class="col-list">
            <li><strong>Prévenir :</strong> Gestion & rappels ménagers</li>
            <li><strong>Valoriser :</strong> Vente des surplus à prix réduit</li>
            <li><strong>Redistribuer :</strong> Accès direct acheteurs & assos</li>
          </ul>
        </div>

        <!-- Colonne Espaces -->
        <div class="footer-col">
          <h4 class="col-title">Espaces applicatifs</h4>
          <ul class="col-list">
            <li><a routerLink="/auth/login">Espace Particulier</a></li>
            <li><a routerLink="/auth/login">Espace Professionnel (Restaurant)</a></li>
            <li><a routerLink="/auth/login">Espace Acheteur solidaire</a></li>
            <li><a routerLink="/auth/login">Espace Association</a></li>
          </ul>
        </div>

        <!-- Colonne Contact & Liens -->
        <div class="footer-col">
          <h4 class="col-title">Plateforme</h4>
          <ul class="col-list">
            <li><a routerLink="/auth/register">Créer un compte</a></li>
            <li><a routerLink="/auth/login">Se connecter</a></li>
            <li><span style="color: var(--color-dark-muted);">Version MVP 1.0 (Angular)</span></li>
          </ul>
        </div>
      </div>

      <!-- Bas de page & Attribution -->
      <div class="container footer-bottom">
        <p class="copyright">
          © {{ currentYear }} Trophiva — Tous droits réservés.
        </p>
        <p class="attribution">
          Développé par <strong>LassinaDev</strong>
        </p>
      </div>
    </footer>
  `,
  styles: [`
    .public-footer {
      background-color: var(--color-dark-primary);
      color: var(--color-warm-white);
      border-top: 3px solid var(--color-brand-green);
      padding: 64px 0 32px 0;
      margin-top: 80px;
    }
    .footer-content {
      display: grid;
      grid-template-columns: 2fr 1fr 1fr 1fr;
      gap: 40px;
      margin-bottom: 48px;
    }
    .brand-title {
      display: flex;
      align-items: center;
      gap: 10px;
      font-family: var(--font-display);
      font-size: 1.6rem;
      font-weight: 800;
      color: var(--color-warm-white);
      margin-bottom: 12px;
    }
    .logo-mark {
      background: var(--color-brand-green);
      border-radius: var(--radius-sm);
      width: 36px;
      height: 36px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .brand-phrase {
      font-style: italic;
      color: var(--color-brand-green);
      font-weight: 600;
      margin-bottom: 12px;
      font-size: 0.95rem;
    }
    .brand-desc {
      color: #a49fad;
      font-size: 0.9rem;
      line-height: 1.6;
      max-width: 380px;
    }
    .col-title {
      font-size: 1rem;
      font-weight: 700;
      color: var(--color-warm-white);
      margin-bottom: 16px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .col-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 10px;
      font-size: 0.9rem;
      color: #a49fad;
    }
    .col-list a:hover {
      color: var(--color-brand-green);
    }
    .footer-bottom {
      border-top: 1px solid rgba(255, 248, 234, 0.15);
      padding-top: 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.88rem;
      color: #8c8796;
    }
    .attribution strong {
      color: var(--color-brand-green);
    }
    @media (max-width: 900px) {
      .footer-content {
        grid-template-columns: 1fr;
        gap: 32px;
      }
      .footer-bottom {
        flex-direction: column;
        gap: 12px;
        text-align: center;
      }
    }
  `]
})
export class PublicFooterComponent {
  public readonly icons = { Sprout };
  public currentYear = new Date().getFullYear();
}