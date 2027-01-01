// CEJM : culture économique, juridique et managériale. Première unité, la méthode de l'épreuve.
import { lecon, q, ordre, paires, trous, pick, talk } from './outils.js';

export default {
  id: 'cejm',
  nom: 'CEJM : économie, droit, management',
  code: 'CEJM',
  couleur: '#2E8B57',
  fonce: '#14512F',
  // Cours en phrases : pas de police de code ni de coloration
  texte: true,
  lecons: [
lecon("ec1", "L'épreuve de CEJM", ["Un écrit de 4 heures, coefficient 3 en BTS SIO. Tu reçois une entreprise, des missions et un dossier documentaire.", "Les questions mêlent trois matières : économie, droit, management. Chaque réponse relie une notion du cours à un fait du dossier."],
 "Sujet national 2025 : 3 missions, 9 questions, 16 annexes, 3 cas de droit.\n\nTemps conseillé : 40 min de lecture, 2 h 50 de rédaction, 30 min de relecture.", "Lis les questions avant les annexes. Tu sais alors quoi chercher.",
 [q("Une bonne réponse relie", "Une notion du cours et un fait du dossier", "Deux citations du dossier, l'une après l'autre | Ton avis et ton vécu"), q("Durée de l'écrit", "4 heures", "2 heures | 3 heures"), q("À lire en premier", "Les questions", "La dernière annexe | Le barème de l'an passé")],
 ordre("Classe ta méthode le jour de l'épreuve.", ["Lire le contexte et toutes les questions", "Lire les annexes et noter les faits utiles", "Noter la notion du cours pour chaque question", "Rédiger : notion, fait du dossier, conclusion", "Relire les réponses et l'orthographe"], "La relecture vaut des points : garde 30 minutes."), "cejm"),
lecon("ec2", "Le raisonnement juridique", ["Un cas de droit se traite toujours dans le même ordre : faits, problème de droit, règle, application, conclusion.", "Qualifier, c'est traduire les mots courants en mots du droit. « Le patron » devient l'employeur, « la boutique » devient le vendeur professionnel."],
 "Faits : un client achète une montre en ligne et veut la rendre après 6 jours.\nProblème : un consommateur a-t-il le droit d'annuler un achat à distance ?\nRègle : il dispose de 14 jours pour se rétracter.\nApplication : 6 jours, c'est moins de 14 jours.\nConclusion : le vendeur rembourse.", "Le problème de droit est une question générale : aucun nom de personne dedans.",
 [q("Le problème de droit se formule", "Comme une question générale, sans nom", "Comme un récit, avec le nom du client | Comme une réponse"), q("Qualifier veut dire", "Traduire les faits en mots du droit", "Recopier l'article de loi en entier | Donner son avis sur l'affaire"), q("Après la règle vient", "L'application au cas", "Un nouveau fait | L'introduction")],
 ordre("Remets le raisonnement juridique dans l'ordre.", ["Les faits, avec les mots du droit", "Le problème de droit", "La règle de droit applicable", "L'application de la règle aux faits", "La conclusion"], "Cet ordre rapporte des points même si la conclusion est fausse."), "civil"),
lecon("ec3", "Argumenter et lire un document", ["Un argument tient en trois temps : j'affirme, j'explique avec le cours, je prouve avec le dossier.", "Devant un document, regarde la source, la date, l'unité, puis le message. Un chiffre se compare toujours à un autre."],
 "J'affirme : l'entreprise subit une forte concurrence.\nJ'explique : de nombreux vendeurs proposent le même bien.\nJe prouve : l'annexe 2 compte 14 concurrents sur l'île, contre 6 en 2020.", "« Ça augmente » ne suffit pas. Écris de combien, et entre quelles dates.",
 [q("Une preuve vient", "Du dossier", "De ton imagination | Du titre"), q("Le chiffre d'affaires passe de 200 000 à 250 000 euros. Tu écris", "Une hausse de 25 %", "Une belle hausse | Une hausse de 50 %"), q("À vérifier dans un tableau", "La source, la date et l'unité", "Le nombre de lignes et la couleur | La taille du texte")],
 trous("Complète cet argument avec les mots de la méthode.", "Argument", "J'[[affirme]] : la demande baisse.\nJ'[[explique]] : quand le prix monte, les clients achètent moins.\nJe [[prouve]] : l'annexe 1 montre 800 ventes en 2025, contre 1 000 en 2024.\nLa baisse est de [[20 %]].", "200 % | recopie", "Passer de 1 000 à 800 : 200 de moins sur 1 000, soit 20 %."), "cejm"),
  ],
};
