# Trophiva — Moins de gaspillage, plus de vie

**Trophiva** (du grec *trophē*, nourriture, et du latin *vita*, vie) est une plateforme web full-stack dédiée à la **prévention**, la **valorisation** et la **redistribution solidaire** des denrées alimentaires.

L'application agit sur deux axes complémentaires :
1. **À domicile :** aider les particuliers à suivre leurs stocks alimentaires selon la nature des produits (frais, liquides, produits emballés avec DLC/DDM, plats préparés) afin de consommer au bon moment.
2. **À l'échelle locale :** permettre aux restaurateurs de publier leurs surplus du jour à tarif réduit auprès des acheteurs particuliers et des associations d'aide alimentaire.

---

## Rôles et fonctionnalités principales

| Espace | Rôle | Fonctionnalités clés |
| :--- | :--- | :--- |
| **Particulier** | `PARTICULIER` | • Inventaire domestique avec formulaire dynamique selon la catégorie (`Fruits & Légumes`, `Liquides`, `Emballés DLC/DDM`, `Plats préparés & Restes`)<br>• Distinction sanitaire et pédagogique entre **DLC** (impérative) et **DDM** (indicative)<br>• Calcul automatique des priorités (`À consommer en priorité`, `À surveiller`, `Normal`)<br>• Rappels automatiques avant échéance (**J-10**, **J-3**, **J-1**) |
| **Restaurant** | `PROFESSIONNEL` | • Publication et gestion des offres de surplus du jour (quantité, unité, prix initial, prix réduit, fourchette tarifaire indicative)<br>• Définition des créneaux horaires de retrait sur place<br>• Validation (avec consignes de retrait) ou refus (avec motif) des réservations<br>• Suivi des commandes retirées sur place |
| **Acheteur** | `ACHETEUR` | • Consultation et filtrage des offres de surplus disponibles<br>• Réservation de paniers ou portions à prix réduit<br>• Suivi de l'état des réservations (`En attente`, `Confirmée`, `Récupérée`) et des consignes de retrait |
| **Association** | `ASSOCIATION` | • Tableau de bord dédié à la redistribution solidaire<br>• Repérage des lots de surplus disponibles auprès des établissements partenaires<br>• Formulation et suivi des demandes de collecte alimentaire |

### Fonctionnalités transverses
* **Authentification & Sécurité :** inscription multi-profils dynamique, connexion sécurisée par **JWT** et hachage des mots de passe avec **BCrypt**, contrôle d'accès par rôle côté frontend (Guards) et backend (Spring Security).
* **Notifications in-app :** alertes liées aux échéances alimentaires et au cycle de vie des réservations (`EN_ATTENTE`, `CONFIRMEE`, `REFUSEE`, `ANNULEE`, `TERMINEE`).

---

## Stack technique

| Couche | Technologies |
| :--- | :--- |
| **Frontend** | Angular (Standalone Components, Signals, Router), TypeScript, CSS personnalisé, `lucide-angular` |
| **Backend** | Java 25, Spring Boot 4, Spring Web, Spring Security (JWT), Spring Data JPA / Hibernate, Bean Validation |
| **Base de données** | PostgreSQL (**NeonDB**), migrations versionnées avec **Flyway** |
| **Déploiement** | **Vercel** (Frontend SPA), **Docker** / **Render** (Backend JVM) |

---

## Architecture du projet

```text
Project_Trophiva/
├── backend/                                      # API REST Spring Boot (Java 25)
│   ├── .mvn/
│   ├── src/
│   │   └── main/
│   │       ├── java/ma/ensaf/trophiva/
│   │       │   ├── auth/                         # Inscription, connexion et génération JWT
│   │       │   ├── common/                       # Énumérations partagées et gestion globale des erreurs
│   │       │   ├── config/                       # Configuration CORS et beans applicatifs
│   │       │   ├── foodmonitoring/               # Règles de priorité DLC/DDM et rappels J-10/J-3/J-1
│   │       │   ├── inventory/                    # Gestion de l'inventaire domestique
│   │       │   ├── notification/                 # Notifications in-app
│   │       │   ├── offer/                        # Gestion des offres de surplus restaurants
│   │       │   ├── reservation/                  # Réservations acheteurs et collectes associations
│   │       │   ├── security/                     # Filtres JWT et configuration Spring Security
│   │       │   ├── user/                         # Entités utilisateurs et rôles
│   │       │   └── TrophivaApplication.java
│   │       └── resources/
│   │           ├── db/migration/                 # Scripts SQL de migration Flyway
│   │           └── application.properties
│   ├── .dockerignore
│   ├── .env.example
│   ├── .gitattributes
│   ├── .gitignore
│   ├── Dockerfile
│   ├── HELP.md
│   ├── mvnw
│   ├── mvnw.cmd
│   └── pom.xml
│
├── frontend/                                     # Application Web Angular
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/                             # Services HTTP, Guards, Intercepteur JWT, Modèles
│   │   │   ├── features/                         # Modules fonctionnels (public, auth, particulier, professionnel, acheteur, association)
│   │   │   ├── layout/                           # Structure principale (Navbar, conteneurs d'espaces)
│   │   │   ├── shared/                           # Composants partagés (notifications toast, etc.)
│   │   │   ├── app.config.ts
│   │   │   ├── app.css
│   │   │   ├── app.html
│   │   │   ├── app.routes.ts
│   │   │   ├── app.spec.ts
│   │   │   └── app.ts
│   │   └── environments/                         # Configuration API (développement et production)
│   ├── .editorconfig
│   ├── .gitignore
│   ├── .prettierrc
│   ├── angular.json
│   ├── package.json
│   ├── package-lock.json
│   ├── README.md
│   ├── tsconfig.app.json
│   ├── tsconfig.json
│   ├── tsconfig.spec.json
│   └── vercel.json
│
├── .env.example
└── README.md
```

---

## Installation et exécution en local

### 1. Prérequis
* **Node.js** (v20+) et **npm**
* **Angular CLI** (`npm install -g @angular/cli`)
* **JDK 25**
* Une base de données **PostgreSQL** (locale ou cloud sur NeonDB)

### 2. Lancement du Backend (`port 8081`)

1. Placez-vous dans le dossier `backend` et configurez vos variables d'environnement à partir de `.env.example` :
   ```bash
   cd backend
   cp .env.example .env
   ```
2. Renseignez les paramètres de connexion PostgreSQL, la clé JWT et l'origine CORS autorisée (`application.properties` ou variables système) :
   * `SPRING_DATASOURCE_URL`
   * `SPRING_DATASOURCE_USERNAME`
   * `SPRING_DATASOURCE_PASSWORD`
   * `JWT_SECRET`
   * `APP_CORS_ALLOWED_ORIGINS=http://localhost:4200`
3. Démarrez l'application Spring Boot (les migrations Flyway s'appliquent automatiquement au démarrage) :
   ```bash
   ./mvnw spring-boot:run
   ```
   > Sous Windows PowerShell, exécutez `.\mvnw spring-boot:run`. L'API répond sur `http://localhost:8081`.

### 3. Lancement du Frontend (`port 4200`)

1. Dans un autre terminal, placez-vous dans le dossier `frontend` et installez les dépendances :
   ```bash
   cd frontend
   npm install
   ```
2. Démarrez le serveur de développement Angular :
   ```bash
   ng serve
   ```
3. Ouvrez **`http://localhost:4200`** dans votre navigateur.

---

## Déploiement en production

### Backend (Docker sur Render / Koyeb)
Le fichier `backend/Dockerfile` compile le projet avec `eclipse-temurin:25-jdk` puis exécute l'archive `.jar` dans une image `eclipse-temurin:25-jre`.
* **Root Directory :** `backend`
* **Runtime :** `Docker`
* **Variables d'environnement à configurer :**
  * `JAVA_TOOL_OPTIONS=-Xmx384m -Xms256m` *(optimisation mémoire pour les instances 512 Mo)*
  * `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`
  * `JWT_SECRET`
  * `APP_CORS_ALLOWED_ORIGINS=[https://votre-application.vercel.app](https://votre-application.vercel.app)`

### Frontend (Vercel)
Le fichier `frontend/vercel.json` redirige toutes les routes SPA Angular vers `index.html`.
* **Root Directory :** `frontend`
* **Framework Preset :** `Angular`
* **Build Command :** `npm run build`
* **Output Directory :** `dist/frontend/browser`
* Pensez à renseigner l'URL publique du backend dans `frontend/src/environments/environment.prod.ts` avant le déploiement.

---

## Auteur

**Lassina Bakary Keïta**  
Élève-ingénieur en Ingénierie Logicielle et Intelligence Artificielle (ILIA) — École Nationale des Sciences Appliquées de Fès (ENSA Fès).