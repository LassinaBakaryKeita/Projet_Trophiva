import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { SurplusOffer, OfferStatus, OfferStats } from '../models/offer.model';
import { INITIAL_OFFERS } from './mock-data';

@Injectable({
  providedIn: 'root'
})
export class OfferService {
  private offersSignal = signal<SurplusOffer[]>([]);
  public offers = this.offersSignal.asReadonly();

  public activeOffers = computed(() => {
    return this.offersSignal().filter(o => o.status === 'PUBLIEE' && o.availableQuantity > 0);
  });

  public restaurantStats = computed<OfferStats>(() => {
    const list = this.offersSignal();
    return {
      totalOffers: list.length,
      activeOffers: list.filter(o => o.status === 'PUBLIEE' && o.availableQuantity > 0).length,
      expiringSoonOffers: list.filter(o => o.status === 'PUBLIEE' && o.availableQuantity > 0).length,
      completedReservations: 0
    };
  });

  constructor(private http: HttpClient) {
    this.loadInitialOffers();
  }

  private loadInitialOffers(): void {
    if (environment.useMockData) {
      this.offersSignal.set(INITIAL_OFFERS);
    } else {
      this.fetchOffers().subscribe();
    }
  }

  public fetchOffers(): Observable<SurplusOffer[]> {
    if (environment.useMockData) {
      return of(this.offersSignal());
    }
    return this.http.get<any[]>(`${environment.apiUrl}/offers`).pipe(
      map(list => list.map(item => this.mapFromBackend(item))),
      tap(offers => this.offersSignal.set(offers))
    );
  }

  public getOfferById(id: string): SurplusOffer | undefined {
    return this.offersSignal().find(o => o.id === id);
  }

  public createOffer(data: Partial<SurplusOffer>): Observable<SurplusOffer> {
    if (environment.useMockData) {
      const newOffer: SurplusOffer = {
        id: `off_${Date.now()}`,
        restaurantId: 'usr_pro_01',
        restaurantName: 'Le Jardin Gourmand',
        restaurantAddress: '14, Avenue Hassan II, Casablanca',
        restaurantPhone: '+212 5 22 34 56 78',
        title: data.title || 'Offre de surplus',
        description: data.description || '',
        category: data.category || 'PLATS_CUISINES',
        availableQuantity: data.availableQuantity || 1,
        initialQuantity: data.initialQuantity || data.availableQuantity || 1,
        unit: data.unit || 'portion',
        initialPrice: data.initialPrice || 50,
        reducedPrice: data.reducedPrice || 25,
        suggestedPriceMin: data.suggestedPriceMin,
        suggestedPriceMax: data.suggestedPriceMax,
        startAvailability: data.startAvailability || new Date().toISOString(),
        endAvailability: data.endAvailability || new Date(Date.now() + 4 * 3600 * 1000).toISOString(),
        status: data.status || 'PUBLIEE',
        createdAt: new Date().toISOString()
      };

      this.offersSignal.update(offers => [newOffer, ...offers]);
      return of(newOffer);
    }

    const payload = this.toBackendPayload(data);
    return this.http.post<any>(`${environment.apiUrl}/offers`, payload).pipe(
      map(created => this.mapFromBackend(created, data)),
      tap(created => this.offersSignal.update(offers => [created, ...offers]))
    );
  }

  public updateOffer(id: string, updates: Partial<SurplusOffer>): Observable<SurplusOffer> {
    if (environment.useMockData) {
      let updatedOffer: SurplusOffer | undefined;
      this.offersSignal.update(offers => {
        return offers.map(o => {
          if (o.id === id) {
            updatedOffer = { ...o, ...updates };
            return updatedOffer;
          }
          return o;
        });
      });
      return of(updatedOffer!);
    }

    const existing = this.getOfferById(id) || {};
    const merged: Partial<SurplusOffer> = { ...existing, ...updates };
    const payload = this.toBackendPayload(merged);

    return this.http.put<any>(`${environment.apiUrl}/offers/${id}`, payload).pipe(
      map(updated => this.mapFromBackend(updated, merged)),
      tap(updated => this.offersSignal.update(offers => offers.map(o => o.id === id ? updated : o)))
    );
  }

  public updateOfferStatus(id: string, status: OfferStatus): Observable<SurplusOffer> {
    if (!environment.useMockData && status === 'EPUISEE') {
      return this.http.patch<any>(`${environment.apiUrl}/offers/${id}/close`, {}).pipe(
        map(updated => this.mapFromBackend(updated, this.getOfferById(id))),
        tap(updated => this.offersSignal.update(offers => offers.map(o => o.id === id ? updated : o)))
      );
    }
    return this.updateOffer(id, { status });
  }

  public decrementQuantity(id: string, quantityToDeduct: number): void {
    this.offersSignal.update(offers => offers.map(o => {
      if (o.id === id) {
        const remaining = Math.max(0, o.availableQuantity - quantityToDeduct);
        const newStatus: OfferStatus = remaining === 0 ? 'EPUISEE' : o.status;
        return { ...o, availableQuantity: remaining, status: newStatus };
      }
      return o;
    }));
  }

  public deleteOffer(id: string): Observable<boolean> {
    if (environment.useMockData) {
      this.offersSignal.update(offers => offers.filter(o => o.id !== id));
      return of(true);
    }

    return this.http.delete<void>(`${environment.apiUrl}/offers/${id}`).pipe(
      map(() => true),
      tap(() => this.offersSignal.update(offers => offers.filter(o => o.id !== id)))
    );
  }

  private toBackendPayload(data: Partial<SurplusOffer>): Record<string, unknown> {
    const initialPrice = data.initialPrice ?? 0;
    const reducedPrice = data.reducedPrice ?? 0;
    const availableQuantity = data.availableQuantity ?? 1;

    return {
      title: data.title,
      description: data.description || '',
      category: data.category || 'PLATS_CUISINES',
      originalPrice: initialPrice,
      discountedPrice: reducedPrice,
      initialPrice,
      reducedPrice,
      suggestedPriceMin: data.suggestedPriceMin,
      suggestedPriceMax: data.suggestedPriceMax,
      availableQuantity,
      initialQuantity: data.initialQuantity ?? availableQuantity,
      unit: data.unit || 'portion',
      startAvailability: data.startAvailability,
      endAvailability: data.endAvailability,
      pickupDeadline: data.endAvailability
    };
  }

  private mapFromBackend(raw: any, fallback?: Partial<SurplusOffer>): SurplusOffer {
    const initialPrice = raw.initialPrice ?? raw.originalPrice ?? fallback?.initialPrice ?? 0;
    const reducedPrice = raw.reducedPrice ?? raw.discountedPrice ?? fallback?.reducedPrice ?? 0;
    const availableQuantity = raw.availableQuantity ?? fallback?.availableQuantity ?? 0;

    return {
      id: raw.id,
      restaurantId: raw.restaurantId || fallback?.restaurantId || '',
      restaurantName: raw.restaurantName || fallback?.restaurantName || 'Restaurant',
      restaurantAddress: raw.restaurantAddress || fallback?.restaurantAddress || '',
      restaurantPhone: raw.restaurantPhone || fallback?.restaurantPhone || '',
      title: raw.title || fallback?.title || '',
      description: raw.description ?? fallback?.description ?? '',
      category: raw.category || fallback?.category || 'PLATS_CUISINES',
      availableQuantity,
      initialQuantity: raw.initialQuantity ?? fallback?.initialQuantity ?? availableQuantity,
      unit: raw.unit || fallback?.unit || 'portion',
      initialPrice,
      reducedPrice,
      suggestedPriceMin: raw.suggestedPriceMin ?? fallback?.suggestedPriceMin,
      suggestedPriceMax: raw.suggestedPriceMax ?? fallback?.suggestedPriceMax,
      startAvailability: raw.startAvailability || fallback?.startAvailability || raw.createdAt || new Date().toISOString(),
      endAvailability: raw.endAvailability || raw.pickupDeadline || fallback?.endAvailability || new Date().toISOString(),
      status: this.mapBackendStatus(raw.status),
      createdAt: raw.createdAt || new Date().toISOString()
    };
  }

  private mapBackendStatus(status: string | undefined): OfferStatus {
    switch (status) {
      case 'ACTIVE':
      case 'PUBLIEE':
        return 'PUBLIEE';
      case 'CLOSED':
      case 'EPUISEE':
        return 'EPUISEE';
      case 'EXPIRED':
      case 'EXPIREE':
        return 'EXPIREE';
      case 'CANCELLED':
      case 'ANNULEE':
        return 'ANNULEE';
      case 'DRAFT':
      case 'BROUILLON':
        return 'BROUILLON';
      default:
        return 'PUBLIEE';
    }
  }
}