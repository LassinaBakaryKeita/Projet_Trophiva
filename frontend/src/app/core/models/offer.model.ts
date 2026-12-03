export type OfferStatus = 'BROUILLON' | 'PUBLIEE' | 'EPUISEE' | 'EXPIREE' | 'ANNULEE';

export interface SurplusOffer {
  id: string;
  restaurantId: string;
  restaurantName: string;
  restaurantAddress?: string;
  restaurantPhone?: string;
  title: string;
  description: string;
  category: string;
  availableQuantity: number;
  initialQuantity: number;
  unit: string; // ex: 'portion', 'panier', 'kg', 'repas'
  initialPrice: number; // en MAD ou EUR
  reducedPrice: number;
  // Fourchette indicative fournie par le backend
  suggestedPriceMin?: number;
  suggestedPriceMax?: number;
  startAvailability: string; // ISO datetime
  endAvailability: string; // ISO datetime
  status: OfferStatus;
  photoUrl?: string;
  createdAt: string;
}

export interface OfferStats {
  totalOffers: number;
  activeOffers: number;
  expiringSoonOffers: number;
  completedReservations: number;
}
