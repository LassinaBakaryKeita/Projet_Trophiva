import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { EMPTY, Observable, of } from 'rxjs';
import { finalize, map, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Reservation, ReservationStatus } from '../models/reservation.model';
import { INITIAL_RESERVATIONS } from './mock-data';
import { OfferService } from './offer.service';

@Injectable({
  providedIn: 'root'
})
export class ReservationService {
  private reservationsSignal = signal<Reservation[]>([]);
  public reservations = this.reservationsSignal.asReadonly();
  private isCreating = false;
  private inFlightActions = new Set<string>();

  public pendingForRestaurant = computed(() => {
    return this.reservationsSignal().filter(r => r.status === 'EN_ATTENTE');
  });

  constructor(
    private http: HttpClient,
    private offerService: OfferService
  ) {
    this.loadInitialReservations();
  }

  private loadInitialReservations(): void {
    if (environment.useMockData) {
      this.reservationsSignal.set(INITIAL_RESERVATIONS);
    } else {
      this.fetchReservations().subscribe({ error: () => { } });
    }
  }

  public fetchReservations(): Observable<Reservation[]> {
    if (environment.useMockData) {
      return of(this.reservationsSignal());
    }
    return this.http.get<any[]>(`${environment.apiUrl}/reservations`).pipe(
      map(list => list.map(item => this.mapFromBackend(item))),
      tap(res => this.reservationsSignal.set(res))
    );
  }

  public createReservation(data: {
    offerId: string;
    offerTitle: string;
    unitPrice: number;
    restaurantId: string;
    restaurantName: string;
    restaurantAddress?: string;
    restaurantPhone?: string;
    requesterId: string;
    requesterName: string;
    requesterRole: 'ACHETEUR' | 'ASSOCIATION';
    requestedQuantity: number;
    unit: string;
    pickupWindowStart: string;
    pickupWindowEnd: string;
  }): Observable<Reservation> {
    if (environment.useMockData) {
      const newReservation: Reservation = {
        id: `res_${Date.now()}`,
        offerId: data.offerId,
        offerTitle: data.offerTitle,
        unitPrice: data.unitPrice,
        restaurantId: data.restaurantId,
        restaurantName: data.restaurantName,
        restaurantAddress: data.restaurantAddress,
        restaurantPhone: data.restaurantPhone,
        requesterId: data.requesterId,
        requesterName: data.requesterName,
        requesterRole: data.requesterRole,
        requestedQuantity: data.requestedQuantity,
        unit: data.unit,
        totalAmount: data.unitPrice * data.requestedQuantity,
        status: 'EN_ATTENTE',
        pickupWindowStart: data.pickupWindowStart,
        pickupWindowEnd: data.pickupWindowEnd,
        createdAt: new Date().toISOString()
      };

      this.reservationsSignal.update(res => [newReservation, ...res]);
      return of(newReservation);
    }

    if (this.isCreating) {
      return EMPTY;
    }
    this.isCreating = true;

    const payload = {
      ...data,
      pickupWindowStart: this.normalizeLocalDateTime(data.pickupWindowStart),
      pickupWindowEnd: this.normalizeLocalDateTime(data.pickupWindowEnd),
      pickupTime: this.normalizeLocalDateTime(data.pickupWindowEnd)
    };

    return this.http.post<any>(`${environment.apiUrl}/reservations`, payload).pipe(
      map(created => this.mapFromBackend(created, data)),
      tap(created => this.reservationsSignal.update(res => [created, ...res])),
      finalize(() => {
        this.isCreating = false;
      })
    );
  }

  public confirmReservation(id: string, pickupInstructions?: string): Observable<Reservation> {
    if (environment.useMockData) {
      let updatedRes: Reservation | undefined;
      this.reservationsSignal.update(list => list.map(r => {
        if (r.id === id) {
          updatedRes = {
            ...r,
            status: 'CONFIRMEE',
            pickupInstructions: pickupInstructions || 'Veuillez vous présenter au restaurant durant la tranche horaire convenue avec votre numéro de réservation.',
            updatedAt: new Date().toISOString()
          };
          this.offerService.decrementQuantity(r.offerId, r.requestedQuantity);
          return updatedRes;
        }
        return r;
      }));
      return of(updatedRes!);
    }

    const actionKey = `confirm:${id}`;
    if (this.inFlightActions.has(actionKey)) {
      return EMPTY;
    }
    this.inFlightActions.add(actionKey);

    return this.http.put<any>(`${environment.apiUrl}/reservations/${id}/confirm`, { pickupInstructions }).pipe(
      map(updated => this.mapFromBackend(updated)),
      tap(updated => {
        this.reservationsSignal.update(list => list.map(r => r.id === id ? updated : r));
        this.offerService.decrementQuantity(updated.offerId, updated.requestedQuantity);
      }),
      finalize(() => this.inFlightActions.delete(actionKey))
    );
  }

  public rejectReservation(id: string, rejectionReason?: string): Observable<Reservation> {
    if (environment.useMockData) {
      let updatedRes: Reservation | undefined;
      this.reservationsSignal.update(list => list.map(r => {
        if (r.id === id) {
          updatedRes = {
            ...r,
            status: 'REFUSEE',
            rejectionReason: rejectionReason || 'Quantité indisponible ou créneau horaire saturé.',
            updatedAt: new Date().toISOString()
          };
          return updatedRes;
        }
        return r;
      }));
      return of(updatedRes!);
    }

    const actionKey = `reject:${id}`;
    if (this.inFlightActions.has(actionKey)) {
      return EMPTY;
    }
    this.inFlightActions.add(actionKey);

    return this.http.put<any>(`${environment.apiUrl}/reservations/${id}/reject`, { rejectionReason }).pipe(
      map(updated => this.mapFromBackend(updated)),
      tap(updated => this.reservationsSignal.update(list => list.map(r => r.id === id ? updated : r))),
      finalize(() => this.inFlightActions.delete(actionKey))
    );
  }

  public cancelReservation(id: string): Observable<Reservation> {
    if (environment.useMockData) {
      let updatedRes: Reservation | undefined;
      this.reservationsSignal.update(list => list.map(r => {
        if (r.id === id) {
          updatedRes = {
            ...r,
            status: 'ANNULEE',
            updatedAt: new Date().toISOString()
          };
          return updatedRes;
        }
        return r;
      }));
      return of(updatedRes!);
    }

    const actionKey = `cancel:${id}`;
    if (this.inFlightActions.has(actionKey)) {
      return EMPTY;
    }
    this.inFlightActions.add(actionKey);

    return this.http.put<any>(`${environment.apiUrl}/reservations/${id}/cancel`, {}).pipe(
      map(updated => this.mapFromBackend(updated)),
      tap(updated => this.reservationsSignal.update(list => list.map(r => r.id === id ? updated : r))),
      finalize(() => this.inFlightActions.delete(actionKey))
    );
  }

  public completeReservation(id: string): Observable<Reservation> {
    if (environment.useMockData) {
      let updatedRes: Reservation | undefined;
      this.reservationsSignal.update(list => list.map(r => {
        if (r.id === id) {
          updatedRes = {
            ...r,
            status: 'TERMINEE',
            updatedAt: new Date().toISOString()
          };
          return updatedRes;
        }
        return r;
      }));
      return of(updatedRes!);
    }

    const actionKey = `complete:${id}`;
    if (this.inFlightActions.has(actionKey)) {
      return EMPTY;
    }
    this.inFlightActions.add(actionKey);

    return this.http.put<any>(`${environment.apiUrl}/reservations/${id}/complete`, {}).pipe(
      map(updated => this.mapFromBackend(updated)),
      tap(updated => this.reservationsSignal.update(list => list.map(r => r.id === id ? updated : r))),
      finalize(() => this.inFlightActions.delete(actionKey))
    );
  }

  private normalizeLocalDateTime(value: string): string {
    if (!value) {
      return new Date().toISOString().slice(0, 19);
    }
    return value.replace('Z', '').split('.')[0];
  }

  private mapFromBackend(raw: any, fallback?: any): Reservation {
    const unitPrice = raw.unitPrice ?? fallback?.unitPrice ?? 0;
    const requestedQuantity = raw.requestedQuantity ?? fallback?.requestedQuantity ?? 1;

    return {
      id: raw.id,
      offerId: raw.offerId || fallback?.offerId || '',
      offerTitle: raw.offerTitle || fallback?.offerTitle || 'Offre Trophiva',
      unitPrice,
      restaurantId: raw.restaurantId || fallback?.restaurantId || '',
      restaurantName: raw.restaurantName || fallback?.restaurantName || 'Restaurant',
      restaurantAddress: raw.restaurantAddress || fallback?.restaurantAddress,
      restaurantPhone: raw.restaurantPhone || fallback?.restaurantPhone,
      requesterId: raw.requesterId || raw.buyerId || fallback?.requesterId || '',
      requesterName: raw.requesterName || raw.buyerName || fallback?.requesterName || 'Acheteur',
      requesterRole: (raw.requesterRole || fallback?.requesterRole || 'ACHETEUR') as 'ACHETEUR' | 'ASSOCIATION',
      requestedQuantity,
      unit: raw.unit || fallback?.unit || 'portion',
      totalAmount: raw.totalAmount ?? (unitPrice * requestedQuantity),
      status: this.mapBackendStatus(raw.status),
      pickupWindowStart: raw.pickupWindowStart || fallback?.pickupWindowStart || raw.createdAt || new Date().toISOString(),
      pickupWindowEnd: raw.pickupWindowEnd || raw.pickupTime || fallback?.pickupWindowEnd || new Date().toISOString(),
      pickupInstructions: raw.pickupInstructions,
      rejectionReason: raw.rejectionReason || raw.cancellationReason,
      createdAt: raw.createdAt || new Date().toISOString(),
      updatedAt: raw.updatedAt
    };
  }

  private mapBackendStatus(status: string | undefined): ReservationStatus {
    switch (status) {
      case 'PENDING':
      case 'EN_ATTENTE':
        return 'EN_ATTENTE';
      case 'CONFIRMED':
      case 'CONFIRMEE':
        return 'CONFIRMEE';
      case 'REFUSED':
      case 'REJECTED':
      case 'REFUSEE':
        return 'REFUSEE';
      case 'CANCELLED':
      case 'ANNULEE':
        return 'ANNULEE';
      case 'COMPLETED':
      case 'TERMINEE':
        return 'TERMINEE';
      default:
        return 'EN_ATTENTE';
    }
  }
}