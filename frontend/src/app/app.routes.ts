import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { PublicLayoutComponent } from './layout/public-layout/public-layout.component';
import { DashboardLayoutComponent } from './layout/dashboard-layout/dashboard-layout.component';

export const routes: Routes = [
  // 1. Zone publique (Landing, Comment ça marche, Piliers)
  {
    path: '',
    component: PublicLayoutComponent,
    children: [
      {
        path: '',
        loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent)
      },
      {
        path: 'auth/login',
        loadComponent: () => import('./features/authentication/login/login.component').then(m => m.LoginComponent)
      },
      {
        path: 'auth/register',
        loadComponent: () => import('./features/authentication/register/register.component').then(m => m.RegisterComponent)
      }
    ]
  },

  // 2. Zone authentifiée avec Dashboard Shell
  {
    path: 'app',
    component: DashboardLayoutComponent,
    canActivate: [authGuard],
    children: [
      // Redirection racine vers l'espace du rôle actif
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'particulier'
      },

      // Espace Particulier (Gestion des stocks & surveillance)
      {
        path: 'particulier',
        canActivate: [roleGuard],
        data: { role: 'PARTICULIER' },
        children: [
          {
            path: '',
            loadComponent: () => import('./features/particulier/dashboard/dashboard.component').then(m => m.ParticulierDashboardComponent)
          },
          {
            path: 'inventaire',
            loadComponent: () => import('./features/particulier/inventory/inventory.component').then(m => m.ParticulierInventoryComponent)
          },
          {
            path: 'suivi',
            loadComponent: () => import('./features/particulier/monitoring/monitoring.component').then(m => m.ParticulierMonitoringComponent)
          }
        ]
      },

      // Espace Professionnel (Restaurant & Gestion des surplus)
      {
        path: 'professionnel',
        canActivate: [roleGuard],
        data: { role: 'PROFESSIONNEL' },
        children: [
          {
            path: '',
            loadComponent: () => import('./features/professionnel/dashboard/dashboard.component').then(m => m.ProfessionnelDashboardComponent)
          },
          {
            path: 'offres',
            loadComponent: () => import('./features/professionnel/offers/offers.component').then(m => m.ProfessionnelOffersComponent)
          },
          {
            path: 'reservations',
            loadComponent: () => import('./features/professionnel/reservations/reservations.component').then(m => m.ProfessionnelReservationsComponent)
          }
        ]
      },

      // Espace Acheteur Solidaire (Découverte et réservations)
      {
        path: 'acheteur',
        canActivate: [roleGuard],
        data: { role: 'ACHETEUR' },
        children: [
          {
            path: '',
            loadComponent: () => import('./features/acheteur/dashboard/dashboard.component').then(m => m.AcheteurDashboardComponent)
          },
          {
            path: 'offres',
            loadComponent: () => import('./features/acheteur/offers/offers.component').then(m => m.AcheteurOffersComponent)
          },
          {
            path: 'reservations',
            loadComponent: () => import('./features/acheteur/reservations/reservations.component').then(m => m.AcheteurReservationsComponent)
          }
        ]
      },

      // Espace Association (Redistribution et collectes)
      {
        path: 'association',
        canActivate: [roleGuard],
        data: { role: 'ASSOCIATION' },
        children: [
          {
            path: '',
            loadComponent: () => import('./features/association/dashboard/dashboard.component').then(m => m.AssociationDashboardComponent)
          },
          {
            path: 'offres',
            loadComponent: () => import('./features/association/offers/offers.component').then(m => m.AssociationOffersComponent)
          },
          {
            path: 'demandes',
            loadComponent: () => import('./features/association/requests/requests.component').then(m => m.AssociationRequestsComponent)
          }
        ]
      }
    ]
  },

  // Fallback 404 / redirection
  {
    path: '**',
    redirectTo: ''
  }
];