import { User } from '../models/user.model';
import { InventoryItem } from '../models/food-item.model';
import { SurplusOffer } from '../models/offer.model';
import { Reservation } from '../models/reservation.model';
import { AppNotification } from '../models/notification.model';

export const MOCK_USERS: Record<string, User> = {
  particulier: {
    id: 'usr_part_01',
    email: 'particulier@trophiva.ma',
    role: 'PARTICULIER',
    firstName: 'Salma',
    lastName: 'Benkirane',
    createdAt: '2026-10-15T09:00:00Z'
  },
  professionnel: {
    id: 'usr_pro_01',
    email: 'restaurant@trophiva.ma',
    role: 'PROFESSIONNEL',
    restaurantName: 'Le Jardin Gourmand',
    managerName: 'Karim Tazi',
    restaurantAddress: '14, Avenue Hassan II, Casablanca',
    phone: '+212 5 22 34 56 78',
    createdAt: '2026-10-12T14:30:00Z'
  },
  acheteur: {
    id: 'usr_ach_01',
    email: 'acheteur@trophiva.ma',
    role: 'ACHETEUR',
    firstName: 'Youssef',
    lastName: 'El Mansouri',
    phone: '+212 6 61 12 34 56',
    createdAt: '2026-10-20T11:15:00Z'
  },
  association: {
    id: 'usr_asso_01',
    email: 'association@trophiva.ma',
    role: 'ASSOCIATION',
    associationName: 'Solidarité Partage',
    managerName: 'Amina Chraïbi',
    associationAddress: '42, Rue Ibn Battouta, Rabat',
    phone: '+212 5 37 89 01 23',
    createdAt: '2026-10-05T16:00:00Z'
  }
};

export const INITIAL_INVENTORY_ITEMS: InventoryItem[] = [
  {
    id: 'inv_01',
    userId: 'usr_part_01',
    name: 'Tomates rondes',
    category: 'FRUITS_LEGUMES',
    quantity: 6,
    unit: 'pièce',
    conservationMode: 'AMBIANTE',
    maturityLevel: 'TRES_MUR',
    conditionState: 'BON',
    monitoringPriority: 'A_CONSOMMER',
    daysRemaining: 1,
    reminderNote: 'Maturité très avancée. À cuisiner rapidement (coulis, sauce ou salade).',
    createdAt: '2026-11-26T10:00:00Z'
  },
  {
    id: 'inv_02',
    userId: 'usr_part_01',
    name: 'Yaourts nature bio',
    category: 'EMBALLES_DLC_DDM',
    quantity: 4,
    unit: 'pot',
    conservationMode: 'REFRIGERATEUR',
    containerState: 'FERME',
    dateType: 'DLC',
    expirationDate: '2026-12-01',
    monitoringPriority: 'A_SURVEILLER',
    daysRemaining: 2,
    reminderNote: 'Rappel J-3 : Date limite de consommation (DLC) dans 2 jours.',
    createdAt: '2026-11-24T14:30:00Z'
  },
  {
    id: 'inv_03',
    userId: 'usr_part_01',
    name: 'Lait entier pasteurisé',
    category: 'LIQUIDES',
    quantity: 1,
    unit: 'L',
    conservationMode: 'REFRIGERATEUR',
    containerState: 'OUVERT',
    limitDate: '2026-11-30',
    monitoringPriority: 'A_CONSOMMER',
    daysRemaining: 1,
    reminderNote: 'Bouteille ouverte. À consommer dans les 24-48h après ouverture.',
    createdAt: '2026-11-27T08:00:00Z'
  },
  {
    id: 'inv_04',
    userId: 'usr_part_01',
    name: 'Tagine de légumes maison',
    category: 'PLATS_PREPARES',
    quantity: 2,
    unit: 'portion',
    conservationMode: 'REFRIGERATEUR',
    conditionState: 'BON',
    preparationDate: '2026-11-28T19:30:00Z',
    monitoringPriority: 'A_SURVEILLER',
    daysRemaining: 2,
    reminderNote: 'Préparé hier soir. Conserver au frais et consommer sous 48h.',
    createdAt: '2026-11-28T21:00:00Z'
  },
  {
    id: 'inv_05',
    userId: 'usr_part_01',
    name: 'Riz basmati (paquet)',
    category: 'EMBALLES_DLC_DDM',
    quantity: 1,
    unit: 'kg',
    conservationMode: 'AMBIANTE',
    containerState: 'FERME',
    dateType: 'DDM',
    expirationDate: '2027-04-15',
    monitoringPriority: 'NORMAL',
    daysRemaining: 135,
    reminderNote: 'Date de durabilité minimale (DDM). Le produit reste consommable au-delà.',
    createdAt: '2026-11-10T12:00:00Z'
  },
  {
    id: 'inv_06',
    userId: 'usr_part_01',
    name: 'Pommes Golden',
    category: 'FRUITS_LEGUMES',
    quantity: 1.5,
    unit: 'kg',
    conservationMode: 'AMBIANTE',
    maturityLevel: 'MUR',
    conditionState: 'BON',
    monitoringPriority: 'NORMAL',
    daysRemaining: 7,
    reminderNote: 'Bonne conservation à température ambiante.',
    createdAt: '2026-11-27T16:00:00Z'
  }
];

export const INITIAL_OFFERS: SurplusOffer[] = [
  {
    id: 'off_01',
    restaurantId: 'usr_pro_01',
    restaurantName: 'Le Jardin Gourmand',
    restaurantAddress: '14, Avenue Hassan II, Casablanca',
    restaurantPhone: '+212 5 22 34 56 78',
    title: 'Paniers déjeuners : Salades fraîches & Quiches du chef',
    description: 'Surplus sain préparé ce midi avec des ingrédients de saison. Parfait pour le dîner de ce soir.',
    category: 'Plats cuisinés',
    availableQuantity: 5,
    initialQuantity: 8,
    unit: 'portion',
    initialPrice: 75,
    reducedPrice: 35,
    suggestedPriceMin: 30,
    suggestedPriceMax: 45,
    startAvailability: '2026-11-29T18:00:00',
    endAvailability: '2026-11-29T21:30:00',
    status: 'PUBLIEE',
    createdAt: '2026-11-29T14:00:00Z'
  },
  {
    id: 'off_02',
    restaurantId: 'usr_pro_01',
    restaurantName: 'Le Jardin Gourmand',
    restaurantAddress: '14, Avenue Hassan II, Casablanca',
    restaurantPhone: '+212 5 22 34 56 78',
    title: 'Assortiment Pains spéciaux et Viennoiseries artisanales',
    description: 'Pains complets au levain et croissants cuits du jour, à consommer frais ou à congeler.',
    category: 'Boulangerie',
    availableQuantity: 4,
    initialQuantity: 4,
    unit: 'lot',
    initialPrice: 50,
    reducedPrice: 22,
    suggestedPriceMin: 20,
    suggestedPriceMax: 30,
    startAvailability: '2026-11-29T18:30:00',
    endAvailability: '2026-11-29T21:00:00',
    status: 'PUBLIEE',
    createdAt: '2026-11-29T15:30:00Z'
  },
  {
    id: 'off_03',
    restaurantId: 'usr_pro_02',
    restaurantName: 'Trattoria Bella',
    restaurantAddress: '8, Rue de Normandie, Casablanca',
    restaurantPhone: '+212 5 22 98 76 54',
    title: 'Portions de Lasagnes bolognaises maison',
    description: 'Recette traditionnelle avec sauce tomate mijotée et béchamel onctueuse. Prêtes à réchauffer.',
    category: 'Plats cuisinés',
    availableQuantity: 3,
    initialQuantity: 6,
    unit: 'portion',
    initialPrice: 85,
    reducedPrice: 40,
    suggestedPriceMin: 35,
    suggestedPriceMax: 50,
    startAvailability: '2026-11-29T19:00:00',
    endAvailability: '2026-11-29T22:00:00',
    status: 'PUBLIEE',
    createdAt: '2026-11-29T16:00:00Z'
  },
  {
    id: 'off_04',
    restaurantId: 'usr_pro_01',
    restaurantName: 'Le Jardin Gourmand',
    restaurantAddress: '14, Avenue Hassan II, Casablanca',
    restaurantPhone: '+212 5 22 34 56 78',
    title: 'Soupe potimarron & graines de courge torréfiées',
    description: 'Velouté réconfortant du jour en bouteille en verre consignée.',
    category: 'Soupes & Potages',
    availableQuantity: 0,
    initialQuantity: 5,
    unit: 'bouteille 75cl',
    initialPrice: 45,
    reducedPrice: 20,
    startAvailability: '2026-11-29T17:00:00',
    endAvailability: '2026-11-29T20:00:00',
    status: 'EPUISEE',
    createdAt: '2026-11-29T11:00:00Z'
  }
];

export const INITIAL_RESERVATIONS: Reservation[] = [
  {
    id: 'res_01',
    offerId: 'off_01',
    offerTitle: 'Paniers déjeuners : Salades fraîches & Quiches',
    unitPrice: 35,
    restaurantId: 'usr_pro_01',
    restaurantName: 'Le Jardin Gourmand',
    restaurantAddress: '14, Avenue Hassan II, Casablanca',
    restaurantPhone: '+212 5 22 34 56 78',
    requesterId: 'usr_ach_01',
    requesterName: 'Youssef El Mansouri',
    requesterRole: 'ACHETEUR',
    requestedQuantity: 2,
    unit: 'portion',
    totalAmount: 70,
    status: 'EN_ATTENTE',
    pickupWindowStart: '2026-11-29T18:00:00',
    pickupWindowEnd: '2026-11-29T21:30:00',
    createdAt: '2026-11-29T16:45:00Z'
  },
  {
    id: 'res_02',
    offerId: 'off_01',
    offerTitle: 'Paniers déjeuners : Salades fraîches & Quiches',
    unitPrice: 35,
    restaurantId: 'usr_pro_01',
    restaurantName: 'Le Jardin Gourmand',
    restaurantAddress: '14, Avenue Hassan II, Casablanca',
    restaurantPhone: '+212 5 22 34 56 78',
    requesterId: 'usr_asso_01',
    requesterName: 'Solidarité Partage (Amina C.)',
    requesterRole: 'ASSOCIATION',
    requestedQuantity: 1,
    unit: 'portion',
    totalAmount: 35,
    status: 'CONFIRMEE',
    pickupWindowStart: '2026-11-29T18:00:00',
    pickupWindowEnd: '2026-11-29T21:30:00',
    pickupInstructions: 'Présentez-vous au comptoir de retrait côté terrasse avec le numéro de réservation #RES-02.',
    createdAt: '2026-11-29T15:10:00Z'
  }
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif_01',
    title: 'Surveillance DLC proche',
    message: 'Vos Yaourts nature bio atteignent leur DLC dans 2 jours (J-2).',
    type: 'DLC_REMINDER',
    isRead: false,
    createdAt: '2026-11-29T08:30:00Z'
  },
  {
    id: 'notif_02',
    title: 'Nouvelle demande de réservation',
    message: 'Youssef El Mansouri souhaite réserver 2 portions de paniers déjeuners.',
    type: 'NEW_RESERVATION',
    isRead: false,
    createdAt: '2026-11-29T16:45:00Z'
  },
  {
    id: 'notif_03',
    title: 'Aliment à consommer d\'urgence',
    message: 'Les tomates rondes sont très mûres. Consommez-les aujourd\'hui.',
    type: 'PRIORITY_ALERT',
    isRead: true,
    createdAt: '2026-11-28T10:00:00Z'
  }
];
