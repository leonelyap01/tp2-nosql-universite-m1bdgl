-- ============================================================
--  TP2 - PARTIE 1 : BASE DE DONNÉES RELATIONNELLE (SQL)
--  Système de Gestion Universitaire
-- ============================================================

-- Création de la base de données
CREATE DATABASE IF NOT EXISTS universite_sql
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE universite_sql;

-- ============================================================
-- CRÉATION DES TABLES
-- ============================================================

-- Table FILIERES (référentiel)
CREATE TABLE filieres (
  id_filiere    INT           AUTO_INCREMENT PRIMARY KEY,
  nom_filiere   VARCHAR(100)  NOT NULL UNIQUE,
  description   TEXT
);

-- Table DEPARTEMENTS (référentiel)
CREATE TABLE departements (
  id_departement  INT           AUTO_INCREMENT PRIMARY KEY,
  nom_departement VARCHAR(100)  NOT NULL UNIQUE
);

-- Table ETUDIANTS
CREATE TABLE etudiants (
  num_etudiant    VARCHAR(20)   PRIMARY KEY,
  nom             VARCHAR(100)  NOT NULL,
  prenom          VARCHAR(100)  NOT NULL,
  date_naissance  DATE          NOT NULL,
  email           VARCHAR(150)  NOT NULL UNIQUE,
  telephone       VARCHAR(20),
  rue             VARCHAR(200),
  ville           VARCHAR(100),
  code_postal     VARCHAR(10),
  id_filiere      INT           NOT NULL,
  annee_entree    YEAR          NOT NULL,
  FOREIGN KEY (id_filiere) REFERENCES filieres(id_filiere)
);

-- Table ENSEIGNANTS
CREATE TABLE enseignants (
  num_enseignant  VARCHAR(20)   PRIMARY KEY,
  nom             VARCHAR(100)  NOT NULL,
  prenom          VARCHAR(100)  NOT NULL,
  email           VARCHAR(150)  NOT NULL UNIQUE,
  id_departement  INT           NOT NULL,
  grade           VARCHAR(100)  NOT NULL,
  FOREIGN KEY (id_departement) REFERENCES departements(id_departement)
);

-- Table SPECIALITES (liée à enseignants)
CREATE TABLE specialites (
  id_specialite   INT           AUTO_INCREMENT PRIMARY KEY,
  num_enseignant  VARCHAR(20)   NOT NULL,
  specialite      VARCHAR(150)  NOT NULL,
  FOREIGN KEY (num_enseignant) REFERENCES enseignants(num_enseignant)
    ON DELETE CASCADE
);

-- Table COURS
CREATE TABLE cours (
  code_cours      VARCHAR(20)   PRIMARY KEY,
  intitule        VARCHAR(200)  NOT NULL,
  description     TEXT,
  credits_ects    INT           NOT NULL CHECK (credits_ects > 0),
  semestre        VARCHAR(5)    NOT NULL,
  niveau          VARCHAR(5)    NOT NULL,
  id_departement  INT           NOT NULL,
  capacite_max    INT           DEFAULT 30,
  FOREIGN KEY (id_departement) REFERENCES departements(id_departement)
);

-- Table PREREQUIS (relation cours → cours)
CREATE TABLE prerequis (
  code_cours      VARCHAR(20)  NOT NULL,
  code_prerequis  VARCHAR(20)  NOT NULL,
  PRIMARY KEY (code_cours, code_prerequis),
  FOREIGN KEY (code_cours)     REFERENCES cours(code_cours) ON DELETE CASCADE,
  FOREIGN KEY (code_prerequis) REFERENCES cours(code_cours)
);

-- Table ENSEIGNE (relation enseignant ↔ cours)
CREATE TABLE enseigne (
  num_enseignant    VARCHAR(20)  NOT NULL,
  code_cours        VARCHAR(20)  NOT NULL,
  annee_academique  YEAR         NOT NULL,
  role              VARCHAR(50)  DEFAULT 'Intervenant',
  PRIMARY KEY (num_enseignant, code_cours, annee_academique),
  FOREIGN KEY (num_enseignant) REFERENCES enseignants(num_enseignant),
  FOREIGN KEY (code_cours)     REFERENCES cours(code_cours)
);

-- Table INSCRIPTIONS (relation étudiant ↔ cours)
CREATE TABLE inscriptions (
  id_inscription    INT           AUTO_INCREMENT PRIMARY KEY,
  num_etudiant      VARCHAR(20)   NOT NULL,
  code_cours        VARCHAR(20)   NOT NULL,
  date_inscription  DATE          NOT NULL,
  semestre          VARCHAR(5)    NOT NULL,
  annee             YEAR          NOT NULL,
  note_finale       DECIMAL(4,2)  CHECK (note_finale >= 0 AND note_finale <= 20),
  statut            ENUM('en_cours','validé','échoué') DEFAULT 'en_cours',
  UNIQUE KEY uq_inscription (num_etudiant, code_cours, annee),
  FOREIGN KEY (num_etudiant) REFERENCES etudiants(num_etudiant),
  FOREIGN KEY (code_cours)   REFERENCES cours(code_cours)
);

-- ============================================================
-- INSERTION DES DONNÉES DE RÉFÉRENCE
-- ============================================================

INSERT INTO filieres (nom_filiere, description) VALUES
  ('Informatique',   'Licence et Master en Sciences Informatiques'),
  ('Mathématiques',  'Licence et Master en Mathématiques pures et appliquées'),
  ('Physique',       'Licence et Master en Physique fondamentale'),
  ('Économie',       'Licence et Master en Sciences Économiques');

INSERT INTO departements (nom_departement) VALUES
  ('Informatique'),
  ('Mathématiques'),
  ('Physique'),
  ('Économie');

-- ============================================================
-- INSERTION DES ÉTUDIANTS
-- ============================================================

INSERT INTO etudiants VALUES
  ('E20240001','Dupont','Marie',   '2003-05-15','marie.dupont@universite.fr',  '0612345678','12 rue de la République','Paris',    '75001', 1, 2020),
  ('E20240002','Martin','Lucas',   '2002-08-22','lucas.martin@universite.fr',  '0623456789','45 avenue des Champs',    'Lyon',     '69001', 1, 2020),
  ('E20240003','Bernard','Sophie', '2003-11-30','sophie.bernard@universite.fr','0634567890','8 boulevard Victor Hugo', 'Marseille','13001', 2, 2021),
  ('E20240004','Leroy','Thomas',   '2002-03-14','thomas.leroy@universite.fr',  '0645678901','22 rue Gambetta',         'Bordeaux', '33000', 1, 2020),
  ('E20240005','Petit','Emma',     '2003-07-19','emma.petit@universite.fr',    '0656789012','5 impasse des Lilas',     'Toulouse', '31000', 2, 2021),
  ('E20240006','Moreau','Hugo',    '2001-12-05','hugo.moreau@universite.fr',   '0667890123','17 rue de la Paix',       'Nantes',   '44000', 3, 2019),
  ('E20240007','Simon','Léa',      '2003-02-28','lea.simon@universite.fr',     '0678901234','30 allée des Roses',      'Lille',    '59000', 1, 2021),
  ('E20240008','Laurent','Nathan', '2002-09-10','nathan.laurent@universite.fr','0689012345','9 rue du Commerce',       'Strasbourg','67000',4, 2020);

-- ============================================================
-- INSERTION DES ENSEIGNANTS
-- ============================================================

INSERT INTO enseignants VALUES
  ('ENS001','Martin','Pierre', 'pierre.martin@universite.fr',  1, 'Maître de conférences'),
  ('ENS002','Dubois','Claire', 'claire.dubois@universite.fr',  1, 'Professeur'),
  ('ENS003','Garnier','Julien','julien.garnier@universite.fr', 2, 'Maître de conférences');

INSERT INTO specialites (num_enseignant, specialite) VALUES
  ('ENS001','Bases de données'),
  ('ENS001','Systèmes d information'),
  ('ENS002','Intelligence Artificielle'),
  ('ENS002','Machine Learning'),
  ('ENS002','Vision par ordinateur'),
  ('ENS003','Analyse mathématique'),
  ('ENS003','Algèbre linéaire'),
  ('ENS003','Probabilités');

-- ============================================================
-- INSERTION DES COURS
-- ============================================================

INSERT INTO cours VALUES
  ('INF301','Bases de données',        'Introduction aux SGBD relationnels et NoSQL',              6, 'S5', 'L3', 1, 50),
  ('INF302','Programmation Web',       'Développement frontend et backend : HTML, CSS, JS, Node',  6, 'S5', 'L3', 1, 40),
  ('INF401','Intelligence Artificielle','Introduction au machine learning et réseaux de neurones', 6, 'S7', 'M1', 1, 30),
  ('MAT201','Analyse mathématique',    'Suites, séries, intégrales et équations différentielles',  8, 'S3', 'L2', 2, 80);

INSERT INTO prerequis VALUES
  ('INF301','INF201'),  -- (cours fictif de prerequis)
  ('INF302','INF201'),
  ('INF302','INF202'),
  ('INF401','INF301'),
  ('INF401','MAT201'),
  ('MAT201','MAT101');

INSERT INTO enseigne VALUES
  ('ENS001','INF301', 2024, 'Responsable'),
  ('ENS002','INF401', 2024, 'Responsable'),
  ('ENS003','MAT201', 2024, 'Responsable'),
  ('ENS001','INF302', 2024, 'Intervenant');

-- ============================================================
-- INSERTION DES INSCRIPTIONS
-- ============================================================

INSERT INTO inscriptions (num_etudiant, code_cours, date_inscription, semestre, annee, note_finale, statut) VALUES
  ('E20240001','INF301','2024-09-01','S5',2024, 15.5, 'validé'),
  ('E20240001','INF302','2024-09-01','S5',2024, NULL, 'en_cours'),
  ('E20240002','INF301','2024-09-01','S5',2024, 12.0, 'validé'),
  ('E20240004','INF301','2024-09-01','S5',2024, 13.0, 'validé'),
  ('E20240007','INF301','2024-09-01','S5',2024, NULL, 'en_cours'),
  ('E20240003','MAT201','2024-09-15','S3',2024, 17.0, 'validé'),
  ('E20240005','MAT201','2024-09-15','S3',2024, NULL, 'en_cours'),
  ('E20240006','INF401','2024-09-01','S7',2024,  8.5, 'échoué');

-- ============================================================
-- REQUÊTES DE VÉRIFICATION
-- ============================================================

-- Tous les étudiants en Informatique
SELECT e.num_etudiant, e.nom, e.prenom, f.nom_filiere, e.annee_entree
FROM etudiants e JOIN filieres f ON e.id_filiere = f.id_filiere
WHERE f.nom_filiere = 'Informatique';

-- Cours de niveau L3
SELECT code_cours, intitule, niveau, credits_ects
FROM cours WHERE niveau = 'L3';

-- Nombre d'étudiants par filière
SELECT f.nom_filiere, COUNT(e.num_etudiant) AS total_etudiants
FROM filieres f
LEFT JOIN etudiants e ON f.id_filiere = e.id_filiere
GROUP BY f.nom_filiere
ORDER BY total_etudiants DESC;

-- Moyenne des notes par cours
SELECT c.intitule, ROUND(AVG(i.note_finale), 2) AS moyenne
FROM cours c
JOIN inscriptions i ON c.code_cours = i.code_cours
WHERE i.note_finale IS NOT NULL
GROUP BY c.code_cours, c.intitule;
