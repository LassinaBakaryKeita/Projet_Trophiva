import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {
  LucideAngularModule,
  LucideIconData,
  Menu,
  X,
  Sprout,
  Bell,
  LogOut,
  ArrowLeft,
  LayoutDashboard,
  Apple,
  Clock,
  TrendingUp,
  Utensils,
  ClipboardList,
  Tag,
  Search,
  Package,
  Handshake,
  ShoppingBasket,
  FileText,
  Home
} from 'lucide-angular';
import { AuthService } from '../../core/auth/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { UserRole } from '../../core/models/user.model';

interface NavItem {
  label: string;
  icon: LucideIconData;
  route: string;
  routerLinkActiveOptions: { exact: boolean };
  badge?: number;
}

const EXACT_MATCH = { exact: true };
const SUBSET_MATCH = { exact: false };

@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
  template: `
    <div class="dashboard-shell" [class.sidebar-collapsed]="isSidebarCollapsed()">
      <!-- En-tête de navigation du tableau de bord -->
      <header class="dashboard-topbar">
        <div class="topbar-left">
          <button
            type="button"
            class="menu-toggle-btn"
            (click)="toggleSidebar()"
            aria-label="Afficher ou masquer le menu latéral">
            <lucide-icon [img]="isMobileSidebarOpen() ? icons.X : icons.Menu" [size]="18"></lucide-icon>
          </button>
          <a routerLink="/" class="dashboard-brand">
            <span class="brand-badge">
              <lucide-icon [img]="icons.Sprout" [size]="18"></lucide-icon>
            </span>
            <span class="brand-title">Trophiva</span>
            <span class="brand-role-chip">{{ roleLabel() }}</span>
          </a>
        </div>

        <div class="topbar-right">
          <!-- Centre de notifications -->
          <div class="notif-wrapper">
            <button
              type="button"
              class="notif-btn"
              (click)="toggleNotifications()"
              aria-label="Notifications">
              <lucide-icon [img]="icons.Bell" [size]="18"></lucide-icon>
              <span class="notif-badge" *ngIf="notificationService.unreadCount() > 0">
                {{ notificationService.unreadCount() }}
              </span>
            </button>

            <!-- Menu déroulant des notifications -->
            <div class="notif-dropdown" *ngIf="showNotifications()">
              <div class="notif-dropdown-header">
                <span style="font-weight: 700;">Notifications</span>
                <button type="button" class="btn-text-action" (click)="notificationService.markAllAsRead()">Tout marquer comme lu</button>
              </div>
              <div class="notif-list">
                <div 
                  *ngFor="let notif of notificationService.notifications()" 
                  class="notif-item"
                  [class.unread]="!notif.isRead"
                  (click)="notificationService.markAsRead(notif.id)"
                >
                  <div class="notif-title">{{ notif.title }}</div>
                  <div class="notif-msg">{{ notif.message }}</div>
                  <div class="notif-time">{{ notif.createdAt | date:'shortTime' }}</div>
                </div>
                <div *ngIf="notificationService.notifications().length === 0" class="notif-empty">
                  Aucune notification pour le moment.
                </div>
              </div>
            </div>
          </div>

          <!-- Profil utilisateur -->
          <div class="user-pill" [title]="userDisplayName()">
            <div class="user-avatar">
              {{ userInitials() }}
            </div>
            <div class="user-info">
              <span class="user-name">{{ userDisplayName() }}</span>
              <span class="user-role">{{ roleLabel() }}</span>
            </div>
          </div>

          <!-- Déconnexion -->
          <button
            type="button"
            class="btn btn-outline btn-sm logout-btn"
            (click)="authService.logout()"
            aria-label="Se déconnecter"
            title="Se déconnecter">
            <lucide-icon [img]="icons.LogOut" [size]="16" class="logout-icon"></lucide-icon>
            <span class="logout-text">Déconnexion</span>
          </button>
        </div>
      </header>

      <!-- Fond semi-transparent sur mobile lorsque le menu latéral est ouvert -->
      <div
        class="sidebar-backdrop"
        *ngIf="isMobileSidebarOpen()"
        (click)="closeMobileSidebar()">
      </div>

      <!-- Corps : Barre latérale + Contenu principal -->
      <div class="dashboard-body">
        <!-- Barre latérale -->
        <aside class="dashboard-sidebar" [class.mobile-open]="isMobileSidebarOpen()">
          <div class="sidebar-user-header">
            <div class="sidebar-avatar">{{ userInitials() }}</div>
            <div class="sidebar-user-details">
              <strong>{{ userDisplayName() }}</strong>
              <small>{{ authService.currentUser()?.email }}</small>
            </div>
            <button
              type="button"
              class="sidebar-close-btn"
              (click)="closeMobileSidebar()"
              aria-label="Fermer le menu">
              <lucide-icon [img]="icons.X" [size]="18"></lucide-icon>
            </button>
          </div>

          <nav class="sidebar-nav">
            <div class="nav-section-title">Navigation principale</div>
            <a 
              *ngFor="let item of navItems()" 
              [routerLink]="item.route" 
              routerLinkActive="active"
              [routerLinkActiveOptions]="item.routerLinkActiveOptions"
              class="sidebar-nav-item"
              (click)="closeMobileSidebar()"
            >
              <span class="nav-icon">
                <lucide-icon [img]="item.icon" [size]="18"></lucide-icon>
              </span>
              <span class="nav-label">{{ item.label }}</span>
              <span class="nav-badge" *ngIf="item.badge">{{ item.badge }}</span>
            </a>
          </nav>

          <div class="sidebar-footer">
            <a routerLink="/" (click)="closeMobileSidebar()" class="sidebar-footer-link">
              <lucide-icon [img]="icons.ArrowLeft" [size]="15"></lucide-icon>
              <span>Retour au site public</span>
            </a>
          </div>
        </aside>

        <!-- Zone de contenu principale -->
        <main class="dashboard-main-content">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-shell {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      background-color: #faf7f2;
      overflow-x: hidden;
    }

    /* Barre supérieure */
    .dashboard-topbar {
      background: var(--color-warm-white);
      border-bottom: 2px solid var(--color-dark-primary);
      padding: 12px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      position: sticky;
      top: 0;
      z-index: 90;
    }
    .topbar-left {
      display: flex;
      align-items: center;
      gap: 14px;
      min-width: 0;
    }
    .menu-toggle-btn {
      background: var(--color-pure-white);
      border: 2px solid var(--color-dark-primary);
      border-radius: var(--radius-sm);
      width: 38px;
      height: 38px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: background 0.15s;
    }
    .menu-toggle-btn:hover {
      background: var(--color-warm-secondary);
    }
    .dashboard-brand {
      display: flex;
      align-items: center;
      gap: 8px;
      text-decoration: none;
      min-width: 0;
    }
    .brand-badge {
      background: var(--color-brand-green);
      border: 1.5px solid var(--color-dark-primary);
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: var(--radius-sm);
      flex-shrink: 0;
    }
    .brand-title {
      font-family: var(--font-display);
      font-size: 1.3rem;
      font-weight: 800;
      color: var(--color-dark-primary);
      white-space: nowrap;
    }
    .brand-role-chip {
      background: var(--color-warm-secondary);
      border: 1px solid var(--color-dark-primary);
      border-radius: var(--radius-full);
      padding: 2px 10px;
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--color-dark-secondary);
      white-space: nowrap;
    }

    .topbar-right {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-shrink: 0;
    }
    .notif-wrapper {
      position: relative;
    }
    .notif-btn {
      position: relative;
      background: var(--color-pure-white);
      border: 2px solid var(--color-dark-primary);
      border-radius: var(--radius-full);
      width: 38px;
      height: 38px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      flex-shrink: 0;
    }
    .notif-badge {
      position: absolute;
      top: -4px;
      right: -4px;
      background: var(--color-brand-coral);
      color: white;
      font-size: 0.68rem;
      font-weight: 800;
      padding: 1px 5px;
      border-radius: var(--radius-full);
      border: 1.5px solid var(--color-dark-primary);
    }
    .notif-dropdown {
      position: absolute;
      top: 48px;
      right: 0;
      width: 320px;
      background: var(--color-pure-white);
      border: 2px solid var(--color-dark-primary);
      border-radius: var(--radius-sm);
      box-shadow: var(--shadow-brutal-sm);
      z-index: 120;
    }
    .notif-dropdown-header {
      padding: 12px 16px;
      border-bottom: 1px solid var(--color-warm-border);
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: var(--color-warm-secondary);
    }
    .btn-text-action {
      background: none;
      border: none;
      color: var(--color-brand-blue);
      font-size: 0.75rem;
      font-weight: 700;
      cursor: pointer;
    }
    .notif-list {
      max-height: 300px;
      overflow-y: auto;
    }
    .notif-item {
      padding: 12px 16px;
      border-bottom: 1px solid #f0ece3;
      cursor: pointer;
    }
    .notif-item.unread {
      background: #fdfae7;
      border-left: 3px solid var(--color-brand-coral);
    }
    .notif-title {
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--color-dark-primary);
    }
    .notif-msg {
      font-size: 0.8rem;
      color: var(--color-dark-secondary);
      margin-top: 2px;
    }
    .notif-time {
      font-size: 0.72rem;
      color: var(--color-dark-muted);
      margin-top: 4px;
    }
    .notif-empty {
      padding: 24px;
      text-align: center;
      font-size: 0.85rem;
      color: var(--color-dark-muted);
    }

    .user-pill {
      display: flex;
      align-items: center;
      gap: 10px;
      background: var(--color-warm-secondary);
      padding: 4px 12px 4px 6px;
      border-radius: var(--radius-full);
      border: 1.5px solid var(--color-dark-primary);
    }
    .user-avatar {
      width: 32px;
      height: 32px;
      background: var(--color-brand-blue);
      color: white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 0.8rem;
      overflow: hidden;
      flex-shrink: 0;
    }
    .user-info {
      display: flex;
      flex-direction: column;
    }
    .user-name {
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--color-dark-primary);
      line-height: 1.2;
    }
    .user-role {
      font-size: 0.7rem;
      color: var(--color-dark-secondary);
    }

    .logout-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      flex-shrink: 0;
    }

    .sidebar-backdrop {
      display: none;
    }
    .sidebar-close-btn {
      display: none;
    }

    /* Structure corps */
    .dashboard-body {
      display: flex;
      flex: 1;
    }
    .dashboard-sidebar {
      width: 260px;
      background: var(--color-warm-white);
      border-right: 2px solid var(--color-dark-primary);
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
      transition: left 0.25s ease;
    }
    .sidebar-user-header {
      padding: 20px;
      border-bottom: 1px solid var(--color-warm-border);
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .sidebar-avatar {
      width: 44px;
      height: 44px;
      background: var(--color-brand-blue);
      color: white;
      border-radius: 50%;
      border: 2px solid var(--color-dark-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.05rem;
      font-weight: 800;
      overflow: hidden;
      flex-shrink: 0;
    }
    .sidebar-user-details {
      display: flex;
      flex-direction: column;
      min-width: 0;
      flex: 1;
    }
    .sidebar-user-details strong,
    .sidebar-user-details small {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .sidebar-user-details small {
      color: var(--color-dark-secondary);
      font-size: 0.78rem;
    }
    .sidebar-nav {
      padding: 16px 12px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      flex: 1;
    }
    .nav-section-title {
      font-size: 0.72rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--color-dark-muted);
      padding: 8px 12px 4px 12px;
    }
    .sidebar-nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 14px;
      border-radius: var(--radius-sm);
      font-weight: 700;
      font-size: 0.92rem;
      color: var(--color-dark-primary);
      transition: all var(--transition-fast);
      border: 1.5px solid transparent;
    }
    .sidebar-nav-item:hover {
      background: var(--color-warm-secondary);
      border-color: var(--color-dark-primary);
    }
    .sidebar-nav-item.active {
      background: var(--color-brand-green);
      border-color: var(--color-dark-primary);
      box-shadow: var(--shadow-brutal-sm);
    }
    .nav-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .nav-badge {
      margin-left: auto;
      background: var(--color-brand-coral);
      color: white;
      font-size: 0.72rem;
      font-weight: 800;
      padding: 2px 7px;
      border-radius: var(--radius-full);
      border: 1px solid var(--color-dark-primary);
    }
    .sidebar-footer {
      padding: 16px;
      border-top: 1px solid var(--color-warm-border);
    }
    .sidebar-footer-link {
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--color-dark-secondary);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      width: 100%;
    }
    .sidebar-footer-link:hover {
      color: var(--color-brand-blue);
    }

    .dashboard-main-content {
      flex: 1;
      padding: 28px 32px;
      overflow-y: auto;
      max-width: 1400px;
    }

    @media (max-width: 900px) {
      .sidebar-backdrop {
        display: block;
        position: fixed;
        inset: 0;
        background: rgba(20, 20, 20, 0.45);
        z-index: 990;
      }
      .dashboard-sidebar {
        position: fixed;
        top: 0;
        bottom: 0;
        left: -280px;
        z-index: 1000;
        box-shadow: var(--shadow-lg);
      }
      .dashboard-sidebar.mobile-open {
        left: 0;
      }
      .sidebar-close-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        background: none;
        border: 1.5px solid var(--color-dark-primary);
        border-radius: var(--radius-sm);
        width: 32px;
        height: 32px;
        cursor: pointer;
        flex-shrink: 0;
      }
      .dashboard-main-content {
        padding: 20px 16px;
      }
      .user-info, .brand-role-chip {
        display: none;
      }
      .user-pill {
        padding: 0;
        border: none;
        background: transparent;
      }
    }

    @media (max-width: 640px) {
      .dashboard-topbar {
        padding: 10px 12px;
        gap: 8px;
      }
      .topbar-left,
      .topbar-right {
        gap: 8px;
      }
      .brand-title {
        font-size: 1.12rem;
      }
      .brand-badge {
        width: 28px;
        height: 28px;
      }
      .menu-toggle-btn,
      .notif-btn {
        width: 36px;
        height: 36px;
      }
      .logout-text {
        display: none;
      }
      .logout-btn {
        width: 36px;
        height: 36px;
        padding: 0;
        border-radius: var(--radius-sm);
      }
      .notif-dropdown {
        position: fixed;
        top: 60px;
        left: 12px;
        right: 12px;
        width: auto;
      }
    }
  `]
})
export class DashboardLayoutComponent {
  public authService = inject(AuthService);
  public notificationService = inject(NotificationService);

  public readonly icons = {
    Menu,
    X,
    Sprout,
    Bell,
    LogOut,
    ArrowLeft
  };

  public isSidebarCollapsed = signal<boolean>(false);
  public isMobileSidebarOpen = signal<boolean>(false);
  public showNotifications = signal<boolean>(false);

  public roleLabel = computed<string>(() => {
    const role: UserRole | null | undefined = this.authService.userRole();
    switch (role) {
      case 'PARTICULIER': return 'Particulier';
      case 'PROFESSIONNEL': return 'Restaurant';
      case 'ACHETEUR': return 'Acheteur';
      case 'ASSOCIATION': return 'Association';
      default: return 'Visiteur';
    }
  });

  public userDisplayName = computed<string>(() => {
    const user = this.authService.currentUser();
    if (!user) return 'Utilisateur';

    const clean = (val?: string | null): string => {
      if (!val) return '';
      const trimmed = val.trim();
      return trimmed.toLowerCase() === 'undefined' || trimmed.toLowerCase() === 'null' ? '' : trimmed;
    };

    const restaurant = clean(user.restaurantName);
    if (user.role === 'PROFESSIONNEL' && restaurant) {
      return restaurant;
    }

    const association = clean(user.associationName);
    if (user.role === 'ASSOCIATION' && association) {
      return association;
    }

    const first = clean(user.firstName);
    const last = clean(user.lastName);
    if (first || last) {
      return `${first} ${last}`.trim();
    }

    const email = clean(user.email);
    if (email && email.includes('@')) {
      return email.split('@')[0];
    }

    return 'Utilisateur';
  });

  public userInitials = computed<string>(() => {
    const name = this.userDisplayName().trim();
    if (!name) return 'TR';
    const parts = name.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  });

  public navItems = computed<NavItem[]>(() => {
    const role = this.authService.userRole();
    switch (role) {
      case 'PARTICULIER':
        return [
          { label: 'Vue d\'ensemble', icon: LayoutDashboard, route: '/app/particulier', routerLinkActiveOptions: EXACT_MATCH },
          { label: 'Mon Inventaire', icon: Apple, route: '/app/particulier/inventaire', routerLinkActiveOptions: SUBSET_MATCH },
          { label: 'Suivi & Rappels', icon: Clock, route: '/app/particulier/suivi', routerLinkActiveOptions: SUBSET_MATCH }
        ];
      case 'PROFESSIONNEL':
        return [
          { label: 'Tableau de bord', icon: TrendingUp, route: '/app/professionnel', routerLinkActiveOptions: EXACT_MATCH },
          { label: 'Gestion des surplus', icon: Utensils, route: '/app/professionnel/offres', routerLinkActiveOptions: SUBSET_MATCH },
          { label: 'Demandes de réservation', icon: ClipboardList, route: '/app/professionnel/reservations', routerLinkActiveOptions: SUBSET_MATCH }
        ];
      case 'ACHETEUR':
        return [
          { label: 'Tableau de bord', icon: Tag, route: '/app/acheteur', routerLinkActiveOptions: EXACT_MATCH },
          { label: 'Découvrir les offres', icon: Search, route: '/app/acheteur/offres', routerLinkActiveOptions: SUBSET_MATCH },
          { label: 'Mes réservations', icon: Package, route: '/app/acheteur/reservations', routerLinkActiveOptions: SUBSET_MATCH }
        ];
      case 'ASSOCIATION':
        return [
          { label: 'Tableau de bord', icon: Handshake, route: '/app/association', routerLinkActiveOptions: EXACT_MATCH },
          { label: 'Surplus disponibles', icon: ShoppingBasket, route: '/app/association/offres', routerLinkActiveOptions: SUBSET_MATCH },
          { label: 'Demandes de collecte', icon: FileText, route: '/app/association/demandes', routerLinkActiveOptions: SUBSET_MATCH }
        ];
      default:
        return [
          { label: 'Accueil', icon: Home, route: '/app', routerLinkActiveOptions: EXACT_MATCH }
        ];
    }
  });

  public toggleSidebar(): void {
    if (window.innerWidth <= 900) {
      this.isMobileSidebarOpen.update(v => !v);
    } else {
      this.isSidebarCollapsed.update(v => !v);
    }
  }

  public closeMobileSidebar(): void {
    this.isMobileSidebarOpen.set(false);
  }

  public toggleNotifications(): void {
    this.showNotifications.update(v => !v);
  }
}