export type ReservationStatus = 'EN_ATTENTE' | 'CONFIRMEE' | 'REFUSEE' | 'ANNULEE' | 'TERMINEE';

export interface Reservation {
  id: string;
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
  totalAmount: number;
  status: ReservationStatus;
  pickupWindowStart: string;
  pickupWindowEnd: string;
  pickupInstructions?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt?: string;
}
