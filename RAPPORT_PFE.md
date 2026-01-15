# Rapport de Fin de Module
## Developpement et Orchestration d'application Web React

**Auteur:** Mohamed Amine Khazroun
**Date:** 15 Janvier 2026
**Sujet:** Creation d'une application web de gestion de bibliothèque

---

## 1. Introduction Générale
Dans un monde de plus en plus numérisé, la gestion efficace des ressources d'information est cruciale pour les institutions éducatives et publiques. Les bibliothèques, en tant que gardiennes du savoir, nécessitent des outils modernes pour organiser leurs collections et servir leurs usagers. Ce projet de fin de module se concentre sur la conception, le développement et le déploiement d'un **Système de Gestion de Bibliothèque** (Library Management System). Il vise à moderniser les processus traditionnels de prêt et d'inventaire grâce à une architecture web robuste et évolutive.

## 2. Problématique et Objectifs
### 2.1 Énoncé du Problème
Les systèmes manuels ou obsolètes de gestion de bibliothèque souffrent de plusieurs inefficacités :
- **Perte de données** due à la tenue de registres papier.
- **Lenteur** dans le traitement des prêts et des retours.
- **Difficulté** à suivre les livres en retard ou perdus.
- **Manque d'accessibilité** pour les usagers qui ne peuvent pas consulter le catalogue à distance.

### 2.2 Solution Proposée
La solution est une application web centralisée permettant :
- Une gestion automatisée de l'inventaire des livres.
- Un suivi en temps réel des emprunts et des dates d'échéance.
- Une interface accessible aux administrateurs et aux étudiants.

### 2.3 Objectifs du Projet
- Développer une interface utilisateur réactive et intuitive.
- Assurer la persistance et l'intégrité des données via une base relationnelle.
- Sécuriser l'accès à l'application.
- Garantir la portabilité et la scalabilité via la conteneurisation et l'orchestration.

## 3. Choix Technologiques (Stack Technique)
Le choix de la stack technologique a été guidé par les besoins de performance, de scalabilité et de modularité.

### 3.1 Frontend : React & Vite
- **React.js :** Bibliothèque JavaScript dominante pour la construction d'interfaces utilisateur. Son DOM virtuel assure des mises à jour d'affichage rapides.
- **Vite :** Outil de build de nouvelle génération qui offre un démarrage de serveur instantané et un HMR (Hot Module Replacement) ultra-rapide, améliorant l'expérience de développement par rapport à Webpack.
- **Tailwind CSS :** Framework CSS utilitaire permettant de construire des designs personnalisés sans quitter le fichier HTML/JSX, facilitant la maintenance du style.

### 3.2 Backend : Node.js & Express
- **Node.js :** Environnement d'exécution JavaScript côté serveur. Son architecture événementielle et non bloquante est idéale pour les applications I/O-intensive comme celle-ci.
- **Express.js :** Framework minimaliste pour Node.js, utilisé pour structurer l'API RESTful.

### 3.3 Base de Données : PostgreSQL
- **PostgreSQL :** Système de gestion de base de données relationnelle objet (SGBDRO) puissant. Choisi pour sa robustesse, sa conformité ACID et sa capacité à gérer des relations complexes (clés étrangères) essentielles pour un système de prêts.

## 4. Analyse du Système
### 4.1 Acteurs
- **Administrateur :** Gère les livres, les utilisateurs et supervise les prêts.
- **Étudiant/Utilisateur :** Consulte le catalogue, voit ses emprunts en cours.

### 4.2 Besoins Fonctionnels
1.  **Gestion des Utilisateurs :** Inscription, Authentification, modification de profil.
2.  **Gestion du Catalogue :** Ajout, modification, suppression et recherche de livres.
3.  **Gestion des Prêts :**
    - Emprunter un livre (limite de 3 livres, max 15 jours).
    - Retourner un livre (libère le quota de l'utilisateur).
    - Historique des prêts.

## 5. Conception du Système (UML)

### 5.1 Diagramme de Cas d'Utilisation
Illustre les interactions entre les acteurs et les fonctionnalités du système.

```mermaid
usecaseDiagram
    actor "Étudiant" as Student
    actor "Administrateur" as Admin

    package "Système Bibliothèque" {
        usecase "Se Connecter" as Login
        usecase "Se Déconnecter" as Logout
        usecase "S'inscrire" as Register
        
        usecase "Rechercher un Livre" as SearchBook
        usecase "Filtrer par Auteur/Titre" as FilterBook
        
        usecase "Consulter Historique Prêts" as ViewLoans
        
        usecase "Gérer les Livres" as ManageBooks
        usecase "Ajouter un Livre" as AddBook
        usecase "Modifier un Livre" as EditBook
        usecase "Supprimer un Livre" as DeleteBook
        
        usecase "Gérer les Utilisateurs" as ManageUsers
        usecase "Bannir un Utilisateur" as BanUser
        
        usecase "Enregistrer un Prêt" as IssueLoan
        usecase "Retourner un Livre" as ReturnLoan
    }

    Student --> Login
    Student --> Register
    Student --> SearchBook
    Student --> ViewLoans
    Student --> Logout

    Admin --> Login
    Admin --> Logout
    Admin --> ManageBooks
    Admin --> ManageUsers
    Admin --> IssueLoan
    Admin --> ReturnLoan
    Admin --> SearchBook

    ManageBooks ..> AddBook : include
    ManageBooks ..> EditBook : include
    ManageBooks ..> DeleteBook : include
    
    ManageUsers ..> BanUser : extend
    SearchBook ..> FilterBook : extend
```

### 5.2 Diagramme de Séquence (Login)
Détaille le flux d'authentification.

```mermaid
sequenceDiagram
    autonumber
    participant U as Utilisateur
    participant F as Frontend (React)
    participant B as Backend (Express)
    participant D as Base de Données (Postgres)

    U->>F: Saisit email/password
    F->>F: Validation Format Email
    F->>B: POST /auth/login {email, password}
    
    B->>B: Valider entrées (Empty?)
    alt Entrées Invalides
        B-->>F: 400 Bad Request
        F->>U: Afficher "Champs requis"
    else Entrées Valides
        B->>D: SELECT * FROM users WHERE email = $1
        activate D
        D-->>B: Retourne User Row (ou null)
        deactivate D
        
        alt User Introuvable
            B-->>F: 401 Invalid Credentials
            F->>U: Afficher "Email inconnu"
        else User Trouvé
            B->>B: bcrypt.compare(password, hash)
            
            alt Mot de passe Incorrect
                B-->>F: 401 Invalid Credentials
                F->>U: Afficher "Mot de passe incorrect"
            else Mot de passe Correct
                B->>B: jwt.sign(payload, secret) -> Token
                B-->>F: 200 OK { token, userProfile }
                F->>F: localStorage.setItem('token', Token)
                F->>U: Redirection vers Dashboard
            end
        end
    end
```

### 5.3 Diagramme de Classes
Représente la structure statique du système, les classes (entités) et leurs relations.

```mermaid
classDiagram
    class User {
        +Integer id
        +String email
        +String passwordHash
        +String name
        +String firstName
        +Integer age
        +String school
        +String role
        +Date createdAt
    }

    class Book {
        +Integer id
        +String title
        +String author
        +String edition
        +Boolean isAvailable
    }

    class Loan {
        +Integer id
        +Date startDate
        +Date endDate
        +Integer userId
        +Integer bookId
        +Boolean isReturned
        +calculateDelay()
    }

    class BorrowController {
        +createLoan(userId, bookId)
        +returnBook(loanId)
        +getUserLoans(userId)
    }

    class AuthController {
        +login(email, password)
        +register(userData)
        -generateToken(user)
    }

    User "1" -- "0..*" Loan : has >
    Book "1" -- "0..*" Loan : is_in >
    
    BorrowController --> Loan : manages
    BorrowController --> User : verifies quota
    BorrowController --> Book : updates availability
    
    AuthController --> User : authenticates
```

## 6. Conception de la Base de Données
La base de données est structurée autour de trois entités principales.

### 6.1 Diagramme Entité-Relation (ERD)

```mermaid
erDiagram
    USERS {
        SERIAL id PK
        VARCHAR(255) email "Unique, Not Null"
        VARCHAR(255) password_hash "Not Null"
        VARCHAR(50) role "Default: 'Student'"
        VARCHAR(100) name
        VARCHAR(100) first_name
        INTEGER age
        VARCHAR(100) school
        TIMESTAMP created_at
    }
    
    BOOKS {
        SERIAL id PK
        VARCHAR(255) title "Not Null"
        VARCHAR(255) author "Not Null"
        VARCHAR(50) edition
        BOOLEAN is_available "Default: true"
    }
    
    LOANS {
        SERIAL id PK
        DATE start_date "Not Null"
        DATE end_date "Not Null"
        BOOLEAN is_returned "Default: false"
        INTEGER user_id FK
        INTEGER book_id FK
    }

    USERS ||--o{ LOANS : "has many"
    BOOKS ||--o{ LOANS : "is in"
```

## 7. Documentation API

Cette section détaille les endpoints de l'API RESTful développée pour le système. Toutes les réponses sont au format JSON.

### 7.1 Authentification (`/auth`)

| Méthode | Endpoint | Description |
| :--- | :--- | :--- |
| **POST** | `/login` | Authentifie un utilisateur et retourne un token JWT. |
| **POST** | `/signup` | Enregistre un nouvel utilisateur. |

### 7.2 Gestion des Utilisateurs (`/users`)

| Méthode | Endpoint | Description |
| :--- | :--- | :--- |
| **GET** | `/` | Récupère la liste de tous les utilisateurs. |
| **POST** | `/` | Crée un utilisateur (Admin). |
| **PUT** | `/:id` | Met à jour les informations d'un utilisateur. |
| **DELETE** | `/:id` | Supprime un utilisateur. |
| **GET** | `/search/:name`| Recherche des utilisateurs par nom. |

### 7.3 Gestion des Livres (`/books`)

| Méthode | Endpoint | Description |
| :--- | :--- | :--- |
| **GET** | `/` | Récupère le catalogue complet des livres. |
| **POST** | `/` | Ajoute un nouveau livre au catalogue. |
| **PUT** | `/:id` | Modifie les détails d'un livre. |
| **DELETE** | `/:id` | Retire un livre du catalogue. |

### 7.4 Gestion des Prêts (`/loans`)

| Méthode | Endpoint | Description |
| :--- | :--- | :--- |
| **GET** | `/` | Liste tous les prêts actifs (Admin). |
| **GET** | `/:userId` | Liste les prêts d'un utilisateur spécifique. |
| **POST** | `/` | Enregistre un nouveau prêt. Vérifie les contraintes (Max 3 livres, Max 15 jours). |
| **DELETE** | `/:id` | Marque un prêt comme retourné (suppression). |

## 8. Implémentation de la Sécurité
La sécurité est une composante transversale du projet.
1.  **Authentification JWT (JSON Web Token) :**
    - Au lieu de sessions serveur, l'authentification est "stateless". Le token signé est envoyé à chaque requête dans le header `Authorization`.
2.  **Hachage des Mots de Passe :**
    - Les mots de passe ne sont jamais stockés en clair (recommandation d'implémentation future avec `bcrypt`).
3.  **Validation des Données :**
    - Vérification côté serveur des entrées (ex: format email, contraintes de dates) pour éviter les injections SQL et les incohérences.
4.  **Protection des Routes (Frontend) :**
    - Composant `ProtectedRoute` qui redirige les utilisateurs non authentifiés vers la page de login.

## 9. Déploiement et Orchestration
L'application est conçue pour être "Cloud-Native".

### 9.1 Docker (Conteneurisation)
Chaque composant (Frontend, Backend) est empaqueté dans une image Docker légère (Alpine Linux), contenant toutes les dépendances nécessaires (Node.js, modules npm). Cela garantit que l'application s'exécute de manière identique en développement, test et production.

### 9.2 Kubernetes (Orchestration)
Un cluster Kubernetes gère le cycle de vie des conteneurs :
- **Deployments :** Assurent qu'un nombre défini de répliques (Pods) est toujours en cours d'exécution pour la haute disponibilité.
- **Services (NodePort/ClusterIP) :** Exosent les applications et permettent la communication interne (Backend <-> DB) et externe (Utilisateur <-> Frontend).
- **ConfigMaps & Secrets :** Gestion sécurisée des variables d'environnement (URL de la base de données, mots de passe) découplée du code source.

#### Preuves de Déploiement
Voici des captures d'écran validant le fonctionnement du cluster Kubernetes :

![Capture 1 : État des Pods et Services](placeholder_k8s_pods.png)
*Figure 1 : Liste des Pods et Services actifs (kubectl get all)*

![Capture 2 : Application Accessible](placeholder_k8s_app.png)
*Figure 2 : Interface Frontend accessible via NodePort*

## 10. Conclusion et Perspectives
### 10.1 Bilan
Ce projet a permis de réaliser une application complète, fonctionnelle et moderne, répondant aux besoins de gestion d'une bibliothèque. Il a permis de mettre en pratique des concepts avancés de développement Full Stack et d'infrastructure DevOps.

### 10.2 Améliorations Futures
- **Tests Automatisés :** Intégration de tests unitaires (Jest) et E2E (Cypress).
- **CI/CD :** Mise en place d'un pipeline Jenkins ou GitHub Actions pour le déploiement continu.
- **Fonctionnalités avancées :** Système de réservation de livres, notifications par email pour les retards, et un module de statistiques pour les administrateurs.
