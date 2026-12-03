import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {
  LucideAngularModule,
  Leaf,
  ArrowRight,
  Check,
  ShoppingBasket,
  ShieldCheck,
  Utensils,
  Handshake,
  Home,
  ShoppingCart,
  ShoppingBag
} from 'lucide-angular';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
  template: `
    <div class="homepage">
      <!-- 1. Hero Section -->
      <section class="hero-section">
        <div class="container hero-container">
          <div class="hero-content">
            <div class="section-label">
              <lucide-icon [img]="Leaf" [size]="15"></lucide-icon>
              <span>Plateforme engagée & solidaire</span>
            </div>
            <h1 class="hero-title">
              Moins de gaspillage, <span class="highlight-text">plus de vie.</span>
            </h1>
            <p class="hero-subtitle">
              Trophiva vous aide à mieux gérer vos aliments au quotidien à la maison et permet aux restaurants de donner une seconde chance à leurs surplus auprès des acheteurs et associations.
            </p>
            <div class="hero-actions">
              <a routerLink="/auth/register" class="btn btn-primary btn-lg btn-with-icon">
                <span>Rejoindre Trophiva</span>
                <lucide-icon [img]="ArrowRight" [size]="18"></lucide-icon>
              </a>
              <a routerLink="/auth/login" class="btn btn-secondary btn-lg">
                Accéder aux espaces
              </a>
            </div>
            
            <div class="hero-badges">
              <span class="badge badge-secondary badge-with-icon">
                <lucide-icon [img]="Check" [size]="14"></lucide-icon>
                <span>Gestion domestique</span>
              </span>
              <span class="badge badge-secondary badge-with-icon">
                <lucide-icon [img]="Check" [size]="14"></lucide-icon>
                <span>Surplus de restaurants</span>
              </span>
              <span class="badge badge-secondary badge-with-icon">
                <lucide-icon [img]="Check" [size]="14"></lucide-icon>
                <span>Accès solidaire</span>
              </span>
            </div>
          </div>

          <!-- Composition visuelle Hero -->
          <div class="hero-visual">
            <div class="hero-card hero-card-main">
              <div class="card-chip">Aperçu direct</div>
              <div class="card-item-preview">
                <div class="preview-icon">
                  <lucide-icon [img]="ShoppingBasket" [size]="26"></lucide-icon>
                </div>
                <div class="preview-details">
                  <strong>Paniers déjeuners frais</strong>
                  <p>Le Jardin Gourmand • Disponible ce soir</p>
                </div>
                <div class="preview-price">
                  <span class="old-price">75 MAD</span>
                  <span class="new-price">35 MAD</span>
                </div>
              </div>
              <div class="card-alert-preview">
                <span class="alert-dot"></span>
                <span>Rappel DLC J-2 : 4 Yaourts bio à consommer</span>
              </div>
            </div>

            <div class="hero-quote-box">
              <p class="quote-text">
                « Préserver les aliments, c'est aussi préserver la vie. »
              </p>
              <span class="quote-origin">Trophē (nourriture) + Vita (vie)</span>
            </div>
          </div>
        </div>
      </section>

      <!-- 2. Piliers : Prévenir, Valoriser, Redistribuer -->
      <section id="engagements" class="pillars-section">
        <div class="container">
          <div class="section-header">
            <span class="section-label">Notre Mission</span>
            <h2 class="section-title">Trois piliers complémentaires pour agir</h2>
            <p class="section-desc">
              Une démarche concrète et accessible pour que chaque aliment trouve son utilité plutôt que d'être perdu.
            </p>
          </div>

          <div class="pillars-grid">
            <div class="trophiva-card trophiva-card-interactive pillar-card">
              <div class="pillar-icon-box bg-lime">
                <lucide-icon [img]="ShieldCheck" [size]="26"></lucide-icon>
              </div>
              <h3 class="pillar-title">Prévenir</h3>
              <p class="pillar-text">
                Mieux suivre les aliments à la maison selon leur catégorie (fruits, liquides, emballés avec DLC/DDM, restes), connaître les priorités de consommation et recevoir des rappels utiles au bon moment.
              </p>
              <div class="pillar-footer">
                <span class="badge badge-green">Pour les particuliers</span>
              </div>
            </div>

            <div class="trophiva-card trophiva-card-interactive pillar-card">
              <div class="pillar-icon-box bg-blue">
                <lucide-icon [img]="Utensils" [size]="26"></lucide-icon>
              </div>
              <h3 class="pillar-title">Valoriser</h3>
              <p class="pillar-text">
                Permettre aux restaurateurs de publier facilement leurs surplus alimentaires du jour à prix réduit avec une fourchette tarifaire suggérée et une plage horaire de retrait claire.
              </p>
              <div class="pillar-footer">
                <span class="badge badge-blue">Pour les restaurants</span>
              </div>
            </div>

            <div class="trophiva-card trophiva-card-interactive pillar-card">
              <div class="pillar-icon-box bg-coral">
                <lucide-icon [img]="Handshake" [size]="26"></lucide-icon>
              </div>
              <h3 class="pillar-title">Redistribuer</h3>
              <p class="pillar-text">
                Faciliter l'accès aux offres disponibles pour les particuliers désireux de faire des économies et les associations caritatives mobilisées pour l'aide alimentaire solidaire.
              </p>
              <div class="pillar-footer">
                <span class="badge badge-coral">Acheteurs & Associations</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 3. Comment ça marche -->
      <section id="comment-ca-marche" class="how-it-works-section">
        <div class="container">
          <div class="section-header">
            <span class="section-label">Simplicité d'usage</span>
            <h2 class="section-title">Comment fonctionne Trophiva ?</h2>
            <p class="section-desc">
              Des parcours intuitifs guidés par un principe essentiel : ne pas faire réfléchir inutilement l'utilisateur.
            </p>
          </div>

          <div class="steps-tabs">
            <div class="steps-column">
              <h3 class="steps-group-title">
                <lucide-icon [img]="Home" [size]="20"></lucide-icon>
                <span>Pour les particuliers</span>
              </h3>
              <div class="step-card">
                <div class="step-num">1</div>
                <div>
                  <strong>Créez votre compte particulier</strong>
                  <p>Accédez immédiatement à votre inventaire ménager sécurisé.</p>
                </div>
              </div>
              <div class="step-card">
                <div class="step-num">2</div>
                <div>
                  <strong>Ajoutez vos aliments</strong>
                  <p>Un formulaire contextuel adapté à chaque type de produit.</p>
                </div>
              </div>
              <div class="step-card">
                <div class="step-num">3</div>
                <div>
                  <strong>Suivez et consommez à temps</strong>
                  <p>Recevez des rappels (J-10, J-3, J-1) et visualisez les priorités.</p>
                </div>
              </div>
            </div>

            <div class="steps-column">
              <h3 class="steps-group-title">
                <lucide-icon [img]="Utensils" [size]="20"></lucide-icon>
                <span>Pour les restaurants</span>
              </h3>
              <div class="step-card">
                <div class="step-num">1</div>
                <div>
                  <strong>Créez votre espace professionnel</strong>
                  <p>Renseignez votre établissement et vos horaires habituels.</p>
                </div>
              </div>
              <div class="step-card">
                <div class="step-num">2</div>
                <div>
                  <strong>Publiez vos surplus du jour</strong>
                  <p>Fixez la quantité disponible et les horaires de retrait direct.</p>
                </div>
              </div>
              <div class="step-card">
                <div class="step-num">3</div>
                <div>
                  <strong>Validez les réservations</strong>
                  <p>Confirmez les demandes et accueillez les bénéficiaires sur place.</p>
                </div>
              </div>
            </div>

            <div class="steps-column">
              <h3 class="steps-group-title">
                <lucide-icon [img]="ShoppingCart" [size]="20"></lucide-icon>
                <span>Pour acheteurs & associations</span>
              </h3>
              <div class="step-card">
                <div class="step-num">1</div>
                <div>
                  <strong>Consultez les offres</strong>
                  <p>Découvrez les surplus disponibles autour de vous à tarif réduit.</p>
                </div>
              </div>
              <div class="step-card">
                <div class="step-num">2</div>
                <div>
                  <strong>Demandez une réservation</strong>
                  <p>Choisissez la quantité souhaitée en toute transparence.</p>
                </div>
              </div>
              <div class="step-card">
                <div class="step-num">3</div>
                <div>
                  <strong>Récupérez votre commande</strong>
                  <p>Retrait direct en restaurant dès la confirmation reçue.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 4. Section Profils Utilisateurs -->
      <section id="profils" class="profiles-section">
        <div class="container">
          <div class="section-header">
            <span class="section-label">Communauté</span>
            <h2 class="section-title">Quatre espaces pensés pour chaque besoin</h2>
          </div>

          <div class="profiles-grid">
            <div class="profile-box">
              <div class="profile-header">
                <span class="profile-icon">
                  <lucide-icon [img]="Home" [size]="22"></lucide-icon>
                </span>
                <h4>Particuliers</h4>
              </div>
              <p>Maîtrisez les dates de vos aliments, organisez votre réfrigérateur et réduisez vos pertes de nourriture à domicile.</p>
              <a routerLink="/auth/register" class="profile-link">Créer un espace particulier →</a>
            </div>

            <div class="profile-box">
              <div class="profile-header">
                <span class="profile-icon">
                  <lucide-icon [img]="Utensils" [size]="22"></lucide-icon>
                </span>
                <h4>Restaurants</h4>
              </div>
              <p>Évitez de jeter des invendus de qualité, valorisez vos coûts d'ingrédients et participez à l'économie circulaire locale.</p>
              <a routerLink="/auth/register" class="profile-link">Espace professionnel →</a>
            </div>

            <div class="profile-box">
              <div class="profile-header">
                <span class="profile-icon">
                  <lucide-icon [img]="ShoppingBag" [size]="22"></lucide-icon>
                </span>
                <h4>Acheteurs</h4>
              </div>
              <p>Accédez à des plats et produits de restaurants de votre quartier à prix très avantageux tout en soutenant l'anti-gaspillage.</p>
              <a routerLink="/auth/register" class="profile-link">Découvrir les offres →</a>
            </div>

            <div class="profile-box">
              <div class="profile-header">
                <span class="profile-icon">
                  <lucide-icon [img]="Handshake" [size]="22"></lucide-icon>
                </span>
                <h4>Associations</h4>
              </div>
              <p>Repérez les surplus conséquents, formulez des demandes de collecte pour la redistribution auprès de vos bénéficiaires.</p>
              <a routerLink="/auth/register" class="profile-link">Espace solidaire →</a>
            </div>
          </div>
        </div>
      </section>

      <!-- 5. Appel à l'action Final -->
      <section id="rejoindre" class="final-cta-section">
        <div class="container cta-container">
          <div class="cta-card">
            <h2 class="cta-title">
              Ensemble, faisons de chaque aliment une ressource précieuse.
            </h2>
            <p class="cta-subtitle">
              Rejoignez Trophiva dès aujourd'hui pour transformer la gestion des aliments en un acte de bon sens économique et humain.
            </p>
            <div class="cta-buttons">
              <a routerLink="/auth/register" class="btn btn-primary btn-lg">
                Créer un compte gratuit
              </a>
              <a routerLink="/auth/login" class="btn btn-secondary btn-lg">
                Se connecter
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    lucide-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .homepage {
      overflow-x: hidden;
    }
    .section-label {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    .btn-with-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }
    .badge-with-icon {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    
    /* 1. Hero */
    .hero-section {
      padding: 60px 0 80px 0;
      background: radial-gradient(circle at top right, rgba(200, 255, 0, 0.15), transparent 50%),
                  radial-gradient(circle at bottom left, rgba(241, 232, 216, 0.6), transparent 50%);
    }
    .hero-container {
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
      gap: 60px;
      align-items: center;
    }
    .hero-title {
      font-size: 3.5rem;
      letter-spacing: -0.04em;
      margin: 16px 0 20px 0;
      line-height: 1.05;
    }
    .highlight-text {
      background: linear-gradient(180deg, transparent 60%, var(--color-brand-green) 60%);
      display: inline;
    }
    .hero-subtitle {
      font-size: 1.15rem;
      line-height: 1.6;
      color: var(--color-dark-secondary);
      margin-bottom: 32px;
      max-width: 540px;
    }
    .hero-actions {
      display: flex;
      gap: 16px;
      margin-bottom: 32px;
      flex-wrap: wrap;
    }
    .hero-badges {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }

    /* Visuel Hero */
    .hero-visual {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .hero-card {
      background: var(--color-pure-white);
      border: 2px solid var(--color-dark-primary);
      border-radius: var(--radius-md);
      padding: 24px;
      box-shadow: var(--shadow-brutal);
    }
    .card-chip {
      display: inline-block;
      background: var(--color-warm-secondary);
      border: 1px solid var(--color-dark-primary);
      border-radius: var(--radius-full);
      padding: 3px 10px;
      font-size: 0.75rem;
      font-weight: 800;
      text-transform: uppercase;
      margin-bottom: 16px;
    }
    .card-item-preview {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 12px;
      background: var(--color-warm-white);
      border: 1.5px solid var(--color-dark-primary);
      border-radius: var(--radius-sm);
      margin-bottom: 14px;
    }
    .preview-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 44px;
      height: 44px;
      background: var(--color-warm-secondary);
      border: 1.5px solid var(--color-dark-primary);
      border-radius: var(--radius-sm);
      color: var(--color-dark-primary);
      flex-shrink: 0;
    }
    .preview-details {
      min-width: 0;
    }
    .card-item-preview p {
      font-size: 0.8rem;
      margin-top: 2px;
    }
    .preview-price {
      margin-left: auto;
      text-align: right;
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
    }
    .old-price {
      font-size: 0.8rem;
      text-decoration: line-through;
      color: var(--color-dark-muted);
    }
    .new-price {
      font-weight: 800;
      color: var(--color-brand-blue);
      font-size: 1.05rem;
    }
    .card-alert-preview {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 14px;
      background: #fef3c7;
      border: 1.5px solid #d97706;
      border-radius: var(--radius-sm);
      font-size: 0.85rem;
      font-weight: 700;
      color: #92400e;
    }
    .alert-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: #f59e0b;
      display: inline-block;
      flex-shrink: 0;
    }
    .hero-quote-box {
      background: var(--color-warm-secondary);
      border: 2px solid var(--color-dark-primary);
      border-radius: var(--radius-md);
      padding: 18px 22px;
    }
    .quote-text {
      font-style: italic;
      font-weight: 700;
      color: var(--color-dark-primary);
      font-size: 1rem;
      margin-bottom: 4px;
    }
    .quote-origin {
      font-size: 0.8rem;
      color: var(--color-dark-secondary);
    }

    /* 2. Piliers */
    .pillars-section {
      padding: 80px 0;
    }
    .section-header {
      text-align: center;
      max-width: 680px;
      margin: 0 auto 56px auto;
    }
    .section-title {
      font-size: 2.3rem;
      margin: 12px 0 16px 0;
      letter-spacing: -0.03em;
    }
    .section-desc {
      font-size: 1.05rem;
      color: var(--color-dark-secondary);
    }
    .pillars-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 28px;
    }
    .pillar-card {
      display: flex;
      flex-direction: column;
    }
    .pillar-icon-box {
      width: 56px;
      height: 56px;
      border-radius: var(--radius-sm);
      border: 2px solid var(--color-dark-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--color-dark-primary);
      margin-bottom: 20px;
      box-shadow: var(--shadow-brutal-sm);
    }
    .bg-lime { background: var(--color-brand-green); }
    .bg-blue { background: #dbeafe; }
    .bg-coral { background: #ffe4e6; }
    .pillar-title {
      font-size: 1.5rem;
      margin-bottom: 12px;
    }
    .pillar-text {
      font-size: 0.95rem;
      line-height: 1.6;
      color: var(--color-dark-secondary);
      flex: 1;
      margin-bottom: 24px;
    }

    /* 3. Comment ça marche */
    .how-it-works-section {
      padding: 80px 0;
      background: var(--color-warm-secondary);
      border-top: 2px solid var(--color-dark-primary);
      border-bottom: 2px solid var(--color-dark-primary);
    }
    .steps-tabs {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 32px;
    }
    .steps-column {
      background: var(--color-warm-white);
      border: 2px solid var(--color-dark-primary);
      border-radius: var(--radius-md);
      padding: 24px;
      box-shadow: var(--shadow-sm);
    }
    .steps-group-title {
      font-size: 1.25rem;
      margin-bottom: 20px;
      padding-bottom: 12px;
      border-bottom: 1.5px solid var(--color-warm-border);
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .step-card {
      display: flex;
      gap: 16px;
      margin-bottom: 20px;
    }
    .step-num {
      width: 32px;
      height: 32px;
      background: var(--color-brand-green);
      border: 1.5px solid var(--color-dark-primary);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 0.9rem;
      flex-shrink: 0;
    }
    .step-card strong {
      font-size: 0.95rem;
      color: var(--color-dark-primary);
      display: block;
      margin-bottom: 4px;
    }
    .step-card p {
      font-size: 0.85rem;
      color: var(--color-dark-secondary);
      line-height: 1.4;
    }

    /* 4. Profils */
    .profiles-section {
      padding: 80px 0;
    }
    .profiles-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
    }
    .profile-box {
      background: var(--color-pure-white);
      border: 2px solid var(--color-dark-primary);
      border-radius: var(--radius-md);
      padding: 24px;
      display: flex;
      flex-direction: column;
      box-shadow: var(--shadow-sm);
    }
    .profile-header {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 12px;
    }
    .profile-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: var(--color-dark-primary);
    }
    .profile-header h4 {
      font-size: 1.2rem;
    }
    .profile-box p {
      font-size: 0.88rem;
      line-height: 1.5;
      color: var(--color-dark-secondary);
      flex: 1;
      margin-bottom: 20px;
    }
    .profile-link {
      font-weight: 700;
      font-size: 0.88rem;
      color: var(--color-brand-blue);
    }

    /* 5. Final CTA */
    .final-cta-section {
      padding: 60px 0 40px 0;
    }
    .cta-card {
      background: var(--color-dark-primary);
      color: var(--color-warm-white);
      border: 2px solid var(--color-dark-primary);
      border-radius: var(--radius-lg);
      padding: 56px 40px;
      text-align: center;
      box-shadow: var(--shadow-brutal);
    }
    .cta-title {
      color: var(--color-warm-white);
      font-size: 2.4rem;
      max-width: 650px;
      margin: 0 auto 16px auto;
    }
    .cta-subtitle {
      color: #b5b0be;
      font-size: 1.1rem;
      max-width: 580px;
      margin: 0 auto 36px auto;
    }
    .cta-buttons {
      display: flex;
      justify-content: center;
      gap: 16px;
      flex-wrap: wrap;
    }

    @media (max-width: 1000px) {
      .hero-container {
        grid-template-columns: 1fr;
        gap: 36px;
      }
      .hero-title {
        font-size: 2.6rem;
      }
      .pillars-grid, .steps-tabs, .profiles-grid {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 640px) {
      .hero-section {
        padding: 36px 0 56px 0;
      }
      .hero-title {
        font-size: 2.15rem;
      }
      .hero-actions .btn,
      .cta-buttons .btn {
        width: 100%;
        justify-content: center;
      }
      .hero-card {
        padding: 18px;
      }
      .pillars-section,
      .how-it-works-section,
      .profiles-section {
        padding: 56px 0;
      }
      .section-title {
        font-size: 1.85rem;
      }
      .cta-card {
        padding: 36px 20px;
      }
      .cta-title {
        font-size: 1.75rem;
      }
    }
  `]
})
export class HomeComponent {
  public readonly Leaf = Leaf;
  public readonly ArrowRight = ArrowRight;
  public readonly Check = Check;
  public readonly ShoppingBasket = ShoppingBasket;
  public readonly ShieldCheck = ShieldCheck;
  public readonly Utensils = Utensils;
  public readonly Handshake = Handshake;
  public readonly Home = Home;
  public readonly ShoppingCart = ShoppingCart;
  public readonly ShoppingBag = ShoppingBag;
}