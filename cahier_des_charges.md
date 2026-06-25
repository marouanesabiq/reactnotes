# Cahier des Charges - IntelliNotes

## 1. Présentation du Projet
**IntelliNotes** est une application web moderne de prise de notes collaborative intégrant des fonctionnalités avancées d'intelligence artificielle. Elle est conçue pour les équipes et les étudiants qui souhaitent centraliser leurs idées, collaborer en temps réel et optimiser leur rédaction grâce à un assistant IA.

---

## 2. Objectifs Globaux
- **Productivité accrue** : Permettre une prise de notes rapide avec un éditeur de texte riche et ergonomique.
- **Collaboration fluide** : Permettre le partage de notes en temps réel avec gestion des permissions (lecture/écriture) et système de commentaires.
- **Assistance intelligente** : Faciliter la rédaction, le résumé, la traduction et la correction de contenu à l'aide de l'IA.
- **Organisation optimale** : Organiser les notes dans des dossiers et avec des tags.

---

## 3. Spécifications Fonctionnelles

### 3.1. Gestion des Utilisateurs et Authentification
- **Inscription & Connexion** : Inscription par nom d'utilisateur, e-mail et mot de passe (haché par bcrypt).
- **Profil Utilisateur** : Modification des informations personnelles (avatar, bio).
- **Sécurisation des Sessions** : Utilisation de NextAuth.js pour une gestion sécurisée des sessions avec JWT.

### 3.2. Tableau de Bord (Dashboard)
- **Affichage des Notes Récentes** : Liste des dernières notes consultées ou modifiées.
- **Gestion des Dossiers** : Création, modification et suppression de dossiers pour organiser les notes.
- **Favoris & Raccourcis** : Accès rapide aux notes importantes.
- **Statistiques** : Aperçu du nombre de notes, de dossiers créés et de collaborations actives.

### 3.3. Éditeur de Notes (Workspace)
- **Éditeur de texte riche (WYSIWYG)** : Intégration de TipTap avec barre d'outils (titres, gras, italique, souligné, listes, alignement, etc.).
- **Gestion des Tags** : Association de tags personnalisés pour un filtrage efficace.
- **Historique des Versions** : Suivi des modifications apportées aux notes avec possibilité de retour en arrière.

### 3.4. Module de Collaboration
- **Partage de Notes** : Partage avec d'autres utilisateurs via leur nom d'utilisateur ou e-mail.
- **Gestion des Permissions** : Attribution de droits en lecture seule (`READ`) ou en écriture (`WRITE`).
- **Espace Commentaires** : Fils de commentaires associés à chaque note pour discuter en temps réel.
- **Notifications** : Système d'alertes en cas de partage de note ou de nouveau commentaire.

### 3.5. Assistant IA (Intégration Future)
- **Panneau latéral de Chat** : Interaction textuelle directe avec l'IA concernant le contenu de la note.
- **Outils rapides** :
  - *Correction orthographique et grammaticale*.
  - *Résumé automatique* de notes longues.
  - *Changement de ton* (professionnel, décontracté, académique).
  - *Génération de plans* à partir d'idées brutes.

---

## 4. Spécifications Techniques

### 4.1. Stack Technique
- **Framework Frontend/Backend** : Next.js 16 (React 19)
- **Base de Données** : MySQL (installé localement ou en ligne)
- **ORM** : Prisma (pour la modélisation et les requêtes SQL)
- **Authentification** : NextAuth.js
- **Styling** : CSS natif (Vanilla CSS) avec variables globales

### 4.2. Schéma de Base de Données (Prisma)
Le modèle comprend 8 tables principales :
- `User` : Stocke les informations d'authentification et de profil.
- `Note` : Représente les notes (titre, contenu, propriétaire).
- `Comment` : Commentaires rattachés à une note par un utilisateur.
- `Version` : Historique des révisions d'une note.
- `Folder` : Dossiers créés par les utilisateurs.
- `NoteFolder` : Table de liaison Note <-> Dossier.
- `Tag` / `NoteTag` : Système d'étiquetage des notes.
- `Sharing` : Permissions de partage entre utilisateurs et notes.
- `Notification` : Alertes pour l'activité collaborative.

---

## 5. Ergonomie et Design System
- **Palette de Couleurs** :
  - Tons principaux : Indigo (confiance et clarté)
  - Tons secondaires : Violet (représentant l'IA et l'innovation)
  - Nuances de fond : Ardoise / Anthracite (mode sombre ou contrastes premium)
- **Typographie** : Polices modernes et épurées (ex. *Geist*, *Inter*) favorisant la lisibilité du texte.
- **Responsivité** : Interface 100% responsive adaptée aux ordinateurs, tablettes et mobiles.
