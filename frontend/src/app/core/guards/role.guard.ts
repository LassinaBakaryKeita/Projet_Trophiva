import { inject } from '@angular/core';
import { CanActivateFn, Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { UserRole } from '../models/user.model';

export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const expectedRole = route.data['role'] as UserRole;
  const currentRole = authService.userRole();

  if (!authService.isAuthenticated()) {
    router.navigate(['/auth/login']);
    return false;
  }

  if (expectedRole && currentRole !== expectedRole) {
    // Rediriger vers l'espace qui correspond à son vrai rôle plutôt que de bloquer bêtement
    if (currentRole) {
      authService.navigateToWorkspace(currentRole);
    } else {
      router.navigate(['/app']);
    }
    return false;
  }

  return true;
};
