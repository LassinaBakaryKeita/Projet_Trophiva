export type NotificationType = 
  | 'DLC_REMINDER' 
  | 'DDM_REMINDER' 
  | 'PRIORITY_ALERT' 
  | 'NEW_RESERVATION' 
  | 'RESERVATION_DECISION' 
  | 'OFFER_AVAILABLE';

export interface AppNotification {
  id: string;
  userId?: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  targetUrl?: string;
  createdAt: string;
}
