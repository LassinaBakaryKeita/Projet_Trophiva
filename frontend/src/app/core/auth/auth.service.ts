import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { User, UserRole, LoginRequest, RegisterRequest, AuthResponse } from '../models/user.model';
import { MOCK_USERS } from '../services/mock-data';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly TOKEN_KEY = 'trophiva_auth_token';
  private readonly USER_KEY = 'trophiva_current_user';

  private currentUserSignal = signal<User | null>(null);
  private tokenSignal = signal<string | null>(null);

  public currentUser = this.currentUserSignal.asReadonly();
  public isAuthenticated = computed(() => !!this.currentUserSignal());
  public userRole = computed(() => this.currentUserSignal()?.role ?? null);

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.restoreSession();
  }

  private restoreSession(): void {
    const savedToken = localStorage.getItem(this.TOKEN_KEY);
    const savedUser = localStorage.getItem(this.USER_KEY);

    if (savedToken && savedUser) {
      try {
        const user: User = JSON.parse(savedUser);
        this.currentUserSignal.set(user);
        this.tokenSignal.set(savedToken);
      } catch {
        this.clearSession();
      }
    }
  }

  public login(credentials: LoginRequest): Observable<AuthResponse> {
    if (environment.useMockData) {
      // Authentification simulée basée sur le rôle détecté ou l'adresse email
      let user: User;
      const emailLower = credentials.email.toLowerCase();

      if (emailLower.includes('resto') || emailLower.includes('pro')) {
        user = MOCK_USERS['professionnel'];
      } else if (emailLower.includes('ach') || emailLower.includes('buyer')) {
        user = MOCK_USERS['acheteur'];
      } else if (emailLower.includes('asso')) {
        user = MOCK_USERS['association'];
      } else {
        user = MOCK_USERS['particulier'];
      }

      const mockResponse: AuthResponse = {
        token: `mock_jwt_token_${user.role.toLowerCase()}`,
        user,
        expiresIn: 86400
      };

      this.saveSession(mockResponse);
      return of(mockResponse);
    }

    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, credentials).pipe(
      tap(res => this.saveSession(res)),
      catchError(err => throwError(() => err))
    );
  }

  public register(data: RegisterRequest): Observable<AuthResponse> {
    if (environment.useMockData) {
      const newUser: User = {
        id: `usr_${Date.now()}`,
        email: data.email,
        role: data.role,
        firstName: data.firstName,
        lastName: data.lastName,
        restaurantName: data.restaurantName,
        associationName: data.associationName,
        managerName: data.managerName,
        restaurantAddress: data.address,
        associationAddress: data.address,
        phone: data.phone,
        createdAt: new Date().toISOString()
      };

      const mockResponse: AuthResponse = {
        token: `mock_jwt_token_${newUser.role.toLowerCase()}`,
        user: newUser,
        expiresIn: 86400
      };

      this.saveSession(mockResponse);
      return of(mockResponse);
    }

    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/register`, data).pipe(
      tap(res => this.saveSession(res)),
      catchError(err => throwError(() => err))
    );
  }

  public logout(): void {
    this.clearSession();
    this.router.navigate(['/auth/login']);
  }

  /**
   * Sélecteur d'espace rapide pour simplifier le test des 4 parcours dans l'interface
   */
  public switchMockRole(role: UserRole): void {
    const key = role.toLowerCase();
    const user = MOCK_USERS[key] || MOCK_USERS['particulier'];
    this.saveSession({
      token: `mock_jwt_token_${role.toLowerCase()}`,
      user
    });
    this.navigateToWorkspace(role);
  }

  public navigateToWorkspace(role: UserRole): void {
    switch (role) {
      case 'PARTICULIER':
        this.router.navigate(['/app/particulier']);
        break;
      case 'PROFESSIONNEL':
      case 'RESTAURANT' as UserRole:
        this.router.navigate(['/app/professionnel']);
        break;
      case 'ACHETEUR':
        this.router.navigate(['/app/acheteur']);
        break;
      case 'ASSOCIATION':
        this.router.navigate(['/app/association']);
        break;
      default:
        this.router.navigate(['/app']);
    }
  }

  public getToken(): string | null {
    return this.tokenSignal();
  }

  private saveSession(auth: AuthResponse): void {
    this.currentUserSignal.set(auth.user);
    this.tokenSignal.set(auth.token);
    localStorage.setItem(this.TOKEN_KEY, auth.token);
    localStorage.setItem(this.USER_KEY, JSON.stringify(auth.user));
  }

  private clearSession(): void {
    this.currentUserSignal.set(null);
    this.tokenSignal.set(null);
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
  }
}
