export type FoodCategory = 'FRUITS_LEGUMES' | 'LIQUIDES' | 'EMBALLES_DLC_DDM' | 'PLATS_PREPARES';

export type MaturityLevel = 'NON_MUR' | 'MUR' | 'TRES_MUR';

export type ConservationMode = 'AMBIANTE' | 'REFRIGERATEUR' | 'CONGELATEUR' | 'AUTRE';

export type ConditionState = 'BON' | 'ABIME';

export type ContainerState = 'FERME' | 'OUVERT';

export type DateType = 'DLC' | 'DDM';

export type MonitoringPriority = 'NORMAL' | 'A_SURVEILLER' | 'A_CONSOMMER';

export interface InventoryItem {
  id: string;
  userId: string;
  name: string;
  category: FoodCategory;
  quantity: number;
  unit: string; // ex: 'pièce', 'kg', 'g', 'L', 'mL', 'portion'
  conservationMode: ConservationMode;
  photoUrl?: string;

  // Catégorie A: Fruits et Légumes
  maturityLevel?: MaturityLevel;
  conditionState?: ConditionState;

  // Catégorie B: Liquides
  containerState?: ContainerState;
  limitDate?: string; // Date indicative

  // Catégorie C: Produits emballés avec DLC ou DDM
  dateType?: DateType;
  expirationDate?: string; // Date indiquée sur l'emballage

  // Catégorie D: Plats préparés et restes
  preparationDate?: string;

  // Suivi et surveillance (calculé ou fourni par le backend)
  monitoringPriority: MonitoringPriority;
  daysRemaining?: number;
  reminderNote?: string;

  createdAt: string;
  updatedAt?: string;
}

export interface InventoryStats {
  totalItems: number;
  priorityToConsume: number; // À consommer en priorité
  toWatch: number; // À surveiller
  normal: number; // Normal
  closeExpiryCount: number; // Produits avec date limite proche (J-3 ou moins)
}
