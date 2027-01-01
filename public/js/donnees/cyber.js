export default {
  id: 'cyber',
  nom: 'Cybersécurité',
  code: 'SEC',
  couleur: '#CF2E4C',
  fonce: '#96182F',
  lecons: [
{id:'c1',t:'Les 4 besoins de sécurité (DICP)',c:['On protège une information selon 4 critères : Disponibilité, Intégrité, Confidentialité, Preuve (traçabilité).','Disponibilité : accessible au bon moment. Intégrité : non modifiée sans droit. Confidentialité : lue par les personnes autorisées. Preuve : on sait qui a fait quoi.'],x:'Serveur en panne     -> Disponibilité\nSalaire modifié      -> Intégrité\nFichier client volé  -> Confidentialité\nAucun journal        -> Preuve',r:'Dans une copie, nomme le critère touché avant de proposer une solution.',
q:[['Un pirate change le prix d\'un article en base. Quel critère est touché ?',['Intégrité','Disponibilité','Preuve'],[0]],['Quelles mesures aident la disponibilité ?',['Serveur redondant','Sauvegarde testée','Masquer le mot de passe à l\'écran'],[0,1]],['Les journaux de connexion servent surtout à',['La preuve','La confidentialité','La compression'],[0]]],
d:{k:'talk',who:'hoarau',end:'Merci, je sais quoi protéger en premier.',steps:[['Ma boutique en ligne est tombée tout le samedi.','C\'est la disponibilité : on regarde l\'hébergement et la redondance.','C\'est la confidentialité.','Personne n\'a rien lu de secret.','Changez de logo.','Quel rapport ?'],['Et ma liste de clients est partie chez un concurrent.','Confidentialité : on vérifie les droits d\'accès et on chiffre.','Disponibilité.','Le fichier est toujours là, mais d\'autres le lisent.','On supprime la liste.','Je perds mes clients !'],['Je veux savoir qui a fait l\'export.','On active la journalisation, c\'est le critère Preuve.','Devinez.','Ce n\'est pas sérieux.','On redémarre le PC.','Ça efface plutôt les traces.']]}},
{id:'c2',t:'Injection SQL',c:['Une injection SQL arrive quand une saisie est collée dans la requête. La saisie devient alors du code SQL.','La défense : la requête préparée. Le SQL est envoyé avec des marqueurs, les valeurs arrivent à part.'],x:`// Dangereux
$sql = "SELECT * FROM user WHERE login = '$login'";

// Sûr
$req = $pdo->prepare('SELECT * FROM user WHERE login = :login');
$req->execute(['login' => $login]);`,r:'Jamais de variable collée dans une requête. Toujours prepare puis execute.',
q:[['Que fait la saisie \' OR 1=1 # dans une requête concaténée ?',['La condition devient toujours vraie','Elle chiffre la table','Elle ralentit le réseau'],[0]],['Quelles protections sont utiles ?',['Requêtes préparées','Compte SQL avec peu de droits','Cacher le bouton valider'],[0,1]],['Où se fait la protection ?',['Côté serveur','Dans le CSS','Dans le navigateur'],[0]]],
d:{k:'code',lang:'PHP',e:'Corrige cette connexion pour bloquer l\'injection SQL.',start:`$login = $_POST['login'];
$sql = "SELECT * FROM user WHERE login = '$login'";
$res = $pdo->query($sql);
$user = $res->fetch();`,must:[[/->prepare\s*\(/,'Prépare la requête'],[/login\s*=\s*(:\w+|\?)/,'Mets un marqueur à la place de la variable'],[/->execute\s*\(\s*(\[|array)/,'Passe la valeur à execute']],ban:[[/['"]\$login['"]|\{\$login\}|\.\s*\$login/,'La variable est encore dans le texte SQL']],sol:`$login = $_POST['login'];
$req = $pdo->prepare('SELECT * FROM user WHERE login = :login');
$req->execute(['login' => $login]);
$user = $req->fetch();`,h:['La requête se prépare avant d\'avoir la valeur.','Un marqueur commence par deux points, par exemple :login.','execute reçoit un tableau avec la valeur.']}},
{id:'c3',t:'XSS : stockée, réfléchie, DOM',c:['Le XSS fait exécuter un script dans le navigateur de la victime.','Stockée : le script est enregistré (commentaire). Réfléchie : il revient dans la réponse (paramètre d\'URL). DOM : le JavaScript de la page l\'insère lui même.'],x:`// PHP : échapper à l'affichage
echo htmlspecialchars($commentaire, ENT_QUOTES, 'UTF-8');

// JavaScript : du texte, pas du HTML
zone.textContent = saisie;`,r:'Échappe au moment d\'afficher, selon l\'endroit où tu affiches.',
q:[['Un commentaire contenant un script est gardé en base. C\'est une XSS',['Stockée','Réfléchie','DOM'],[0]],['En JavaScript, quelle écriture affiche la saisie sans l\'exécuter ?',['textContent','innerHTML','document.write'],[0]],['Quelles mesures limitent le XSS ?',['htmlspecialchars','En tête Content Security Policy','Passer en police plus grande'],[0,1]]],
d:{k:'code',lang:'PHP et JavaScript',e:'Ces deux affichages laissent passer un script. Corrige les : échappe en PHP, affiche du texte simple en JavaScript.',start:`// PHP : le nom vient de l'URL
echo $_GET['nom'];

// JavaScript : le message vient d'un visiteur
bulle.innerHTML = message`,must:[[/echo[^;]*htmlspecialchars\s*\(\s*\$_GET\s*\[\s*['"]nom['"]\s*\]/i,'PHP : entoure la valeur avec htmlspecialchars'],[/bulle\s*\.\s*textContent\s*=\s*message/,'JavaScript : affiche avec textContent']],ban:[[/innerHTML|document\.write/,'innerHTML exécute encore le script']],sol:`// PHP
echo htmlspecialchars($_GET['nom']);

// JavaScript
bulle.textContent = message`,h:['Une seule chose change de chaque côté.','En PHP, la fonction entoure $_GET[\'nom\'].','En JavaScript, remplace innerHTML par textContent.']}},
{id:'c4',t:'Mots de passe et hachage',c:['On ne stocke jamais un mot de passe en clair. On stocke une empreinte, calculée avec une fonction lente et un sel.','Chiffrer est réversible avec une clé. Hacher ne l\'est pas.'],x:`$hash = password_hash($mdp, PASSWORD_DEFAULT);

if (password_verify($saisie, $hash)) {
    // connexion acceptée
}`,r:'MD5 et SHA1 sont trop rapides pour des mots de passe.',
q:[['Quelle fonction PHP stocke un mot de passe ?',['password_hash','md5','base64_encode'],[0]],['Le sel sert à',['Donner des empreintes différentes à deux mots de passe identiques','Retrouver le mot de passe','Compresser'],[0]],['Quelles affirmations sont vraies ?',['Un hachage ne se déchiffre pas','Un chiffrement se déchiffre avec la clé','Base64 protège un secret'],[0,1]]],
d:{k:'code',lang:'PHP',e:'Remplace md5 par le hachage conseillé, à l\'inscription et à la connexion.',start:`// inscription
$hash = md5($_POST['mdp']);

// connexion
if (md5($_POST['saisie']) == $hash) {
    echo "ok";
}`,must:[[/password_hash\s*\([^;]*PASSWORD_(DEFAULT|BCRYPT|ARGON2I|ARGON2ID)/,'Hache avec password_hash'],[/password_verify\s*\(/,'Compare avec password_verify']],ban:[[/md5\s*\(|sha1\s*\(/,'md5 et sha1 sont à retirer']],sol:`$hash = password_hash($_POST['mdp'], PASSWORD_DEFAULT);

if (password_verify($_POST['saisie'], $hash)) {
    echo "ok";
}`,h:['PHP a deux fonctions dont le nom commence par password_.','password_hash demande un algorithme en 2e argument.','password_verify reçoit la saisie puis l\'empreinte.']}},
{id:'c5',t:'Authentification et droits',c:['S\'authentifier : prouver qui on est. Autoriser : vérifier ce qu\'on a le droit de faire.','Le contrôle se fait côté serveur à chaque requête. Cacher un bouton ne protège rien. Le MFA ajoute un 2e facteur.'],x:`if ($facture['client_id'] !== $_SESSION['user_id']) {
    http_response_code(403);
    exit;
}`,r:'Moindre privilège : chaque compte reçoit le minimum de droits utile.',
q:[['En changeant facture?id=12 en id=13, je vois la facture d\'un autre. Le problème est',['Un contrôle d\'accès manquant','Une XSS','Un câble défectueux'],[0]],['Quels couples forment un MFA ?',['Mot de passe et code sur téléphone','Mot de passe et empreinte digitale','Deux mots de passe'],[0,1]],['Le code HTTP pour un accès interdit est',['403','200','301'],[0]]],
d:{k:'js',e:'Écris peutSupprimer(user, article) : vrai pour un admin, ou pour l\'auteur de l\'article. user a id et role, article a auteurId.',start:`function peutSupprimer(user, article) {
  return true
}`,tests:[['peutSupprimer({id:1,role:"admin"},{auteurId:9})',true],['peutSupprimer({id:9,role:"user"},{auteurId:9})',true],['peutSupprimer({id:2,role:"user"},{auteurId:9})',false],['peutSupprimer(null,{auteurId:9})',false]],sol:`function peutSupprimer(user, article) {
  if (!user) return false
  return user.role === 'admin' || user.id === article.auteurId
}`,h:['Pense au visiteur non connecté : user vaut null.','Deux conditions reliées par ||.','Compare user.id avec article.auteurId.']}},
{id:'c6',t:'CSRF',c:['La CSRF fait envoyer par ton navigateur une action que tu n\'as pas voulue, sur un site où tu es connecté.','Défense : un jeton aléatoire gardé en session et vérifié à chaque envoi de formulaire. Le cookie SameSite aide aussi.'],x:`$_SESSION['token'] = bin2hex(random_bytes(32));

// à la réception
if (!hash_equals($_SESSION['token'], $_POST['token'] ?? '')) {
    http_response_code(403);
    exit;
}`,r:'Toute action qui modifie des données passe en POST avec un jeton.',
q:[['La CSRF profite surtout',['Du cookie de session envoyé automatiquement','D\'un mot de passe court','D\'une base mal indexée'],[0]],['Quelles protections conviennent ?',['Jeton CSRF','Cookie SameSite','Lien de suppression en GET'],[0,1]],['Symfony Forms gère le jeton CSRF',['Par défaut','Jamais','En CSS'],[0]]],
d:{k:'code',lang:'PHP',e:'Ajoute la vérification du jeton avant de supprimer le compte.',start:`session_start();

// ajoute la vérification ici

supprimerCompte($_SESSION['user_id']);`,must:[[/(hash_equals\s*\([^)]*\$_SESSION[^;]*\$_POST|hash_equals\s*\([^)]*\$_POST[^;]*\$_SESSION)/,'Compare le jeton de session et celui du formulaire avec hash_equals'],[/(exit|die)\b/,'Arrête le script si le jeton est faux']],ban:[],sol:`session_start();

if (!hash_equals($_SESSION['token'], $_POST['token'] ?? '')) {
    http_response_code(403);
    exit;
}

supprimerCompte($_SESSION['user_id']);`,h:['Le jeton attendu est dans $_SESSION, le reçu dans $_POST.','hash_equals compare deux chaînes sans fuite de temps.','Si c\'est faux : code 403 puis exit.']}},
{id:'c7',t:'Force brute et hameçonnage',c:['Force brute : essayer beaucoup de mots de passe. Hameçonnage : tromper une personne pour obtenir ses identifiants.','Défenses : limite d\'essais, MFA, mots de passe longs, sensibilisation des utilisateurs.'],x:'Signes d\'un mail piégé :\n- adresse d\'expéditeur étrange\n- urgence ou menace\n- lien différent du texte affiché\n- pièce jointe inattendue',r:'Au moindre doute, passe par le site officiel, pas par le lien du mail.',
q:[['Quels signes font penser à un hameçonnage ?',['Urgence inhabituelle','Lien vers un autre domaine','Logo en couleur'],[0,1]],['Contre la force brute, le plus utile est',['Limiter les tentatives','Changer la police','Vider le cache'],[0]],['Essayer un seul mot de passe courant sur beaucoup de comptes s\'appelle',['Password spraying','Phishing','Sniffing'],[0]]],
d:{k:'talk',who:'sarah',end:'Bon réflexe. Je préviens toute l\'équipe.',steps:[['Un mail de la banque me demande mon mot de passe dans l\'heure.','Ne clique pas, transfère le au service informatique.','Réponds vite avec le mot de passe.','Une banque ne le demande jamais !','Clique pour voir.','Le lien est justement le piège.'],['Trop tard, j\'ai saisi mon mot de passe.','On le change tout de suite et on active le MFA.','Attendons lundi.','Le pirate n\'attendra pas.','Éteins ton écran.','Ça ne change rien au compte.'],['Comment savoir s\'il a servi ?','On lit les journaux de connexion du compte.','Impossible à savoir.','Les journaux existent pour ça.','On demande au pirate.','Vraiment ?']]}},
{id:'c8',t:'Lire des journaux',c:['Un journal garde la trace des événements : date, IP, action, résultat.','Cherche les répétitions, les horaires étranges, les codes 401 puis 200, les URL bizarres.'],x:'09:13 185.4.2.9 POST /login 401\n09:14 185.4.2.9 POST /login 200\n09:20 91.2.3.4 GET /../../etc/passwd 404',r:'401 répétés puis 200 : le compte a été trouvé. Réagis.',
q:[['Le code 401 signifie',['Non authentifié','Succès','Erreur du serveur'],[0]],['GET /?id=1 UNION SELECT évoque',['Une injection SQL','Une XSS','Un DDoS'],[0]],['Que mettre dans un journal ?',['Date et IP','Action et résultat','Mot de passe saisi'],[0,1]]],
d:{k:'pick',e:'Touche les lignes suspectes.',lines:[['10:01 10.0.0.5 GET /produits 200',false],['10:02 45.9.1.7 GET /produit?id=1\' OR 1=1 500',true],['10:02 45.9.1.7 GET /produit?id=1 UNION SELECT 500',true],['10:03 10.0.0.8 POST /panier 200',false],['10:04 45.9.1.7 GET /admin 403',true]],ask:'Quelle attaque ?',opts:['Injection SQL','Force brute','Hameçonnage'],good:0,why:'La même IP teste des injections puis vise /admin. On la bloque et on corrige avec des requêtes préparées.',h:['Une adresse IP revient.','Regarde ce qui suit id=.','Trois lignes viennent de 45.9.1.7.']}},
{id:'c9',t:'Chiffrement et HTTPS',c:['Symétrique : la même clé chiffre et déchiffre (AES). Asymétrique : une clé publique et une clé privée (RSA).','HTTPS : TLS vérifie l\'identité du serveur par certificat, puis chiffre les échanges.'],x:'Clé publique  : tout le monde\nClé privée    : le propriétaire\nCertificat    : lie une clé publique à un nom\nSignature     : intégrité et preuve',r:'HTTPS protège le trajet. Il ne corrige pas une faille du site.',
q:[['AES est un chiffrement',['Symétrique','Asymétrique','Un hachage'],[0]],['Pour m\'envoyer un secret, tu chiffres avec',['Ma clé publique','Ma clé privée','Ton mot de passe'],[0]],['HTTPS apporte',['Confidentialité du trajet','Intégrité du trajet','Protection contre l\'injection SQL'],[0,1]]],
d:{k:'paires',e:'Associe chaque élément à son rôle.',couples:[['AES','Une seule clé pour chiffrer et déchiffrer'],['Clé publique','Donnée à tout le monde'],['Clé privée','Gardée par son propriétaire'],['Certificat','Lie une clé publique à un nom'],['Signature','Intégrité et preuve']],why:'Avec deux clés, l\'une se donne et l\'autre reste chez toi. Le certificat prouve à qui appartient la clé publique.'}},
{id:'c10',t:'Déni de service et réseau',c:['DoS : saturer un service. DDoS : depuis de nombreuses machines.','Défenses : pare feu, limitation de débit, CDN, filtrage chez l\'hébergeur. Homme du milieu : écoute entre deux machines, contrée par TLS.'],x:'Pare feu : filtre les flux\nDMZ      : zone des serveurs publics\nVPN      : tunnel chiffré\nIDS/IPS  : détecte / bloque',r:'N\'ouvre que les ports utiles.',
q:[['Un DDoS vise surtout',['La disponibilité','La confidentialité','La preuve'],[0]],['Où placer un serveur web public ?',['En DMZ','Sur le poste du directeur','Dans le réseau comptable'],[0]],['Sur un WiFi public, quoi utiliser ?',['VPN','Sites en HTTPS','Partage de fichiers ouvert'],[0,1]]],
d:{k:'js',e:'Limite de débit : écris depasse(ips, ip, max), vrai si cette IP apparaît plus de max fois dans la liste ips.',start:`function depasse(ips, ip, max) {
  return false
}`,tests:[['depasse(["10.0.0.1","10.0.0.1","10.0.0.2"], "10.0.0.1", 1)',true],['depasse(["10.0.0.1","10.0.0.1"], "10.0.0.1", 2)',false],['depasse([], "10.0.0.1", 0)',false]],sol:`function depasse(ips, ip, max) {
  const visites = ips.filter(x => x === ip)
  return visites.length > max
}`,h:['Garde d\'abord les visites de cette IP.','ips.filter(x => x === ip) donne un tableau plus court.','Compare sa taille, length, avec max.']}},
{id:'c11',t:'Sauvegardes et reprise',c:['Règle 3 2 1 : 3 copies, 2 supports, 1 hors site. Un rançongiciel chiffre aussi les sauvegardes branchées.','Complète : tout. Incrémentale : depuis la dernière sauvegarde. Différentielle : depuis la dernière complète. RPO : perte acceptée. RTO : délai de remise en route.'],x:'Dim : complète\nLun : incrémentale (changements de lundi)\nMar : incrémentale (changements de mardi)',r:'Une sauvegarde non testée ne compte pas.',
q:[['Pour restaurer des incrémentales il faut',['La complète et toutes les suivantes','La dernière incrémentale','Rien'],[0]],['RPO désigne',['La perte de données acceptée','Le prix','Le nombre de serveurs'],[0]],['Contre un rançongiciel',['Copie hors ligne','Mises à jour','Un seul disque toujours branché'],[0,1]]],
d:{k:'talk',who:'payet',end:'Je dormirai mieux. Merci !',steps:[['Tous mes fichiers sont illisibles et on me demande de l\'argent.','Débranchez le réseau et ne payez pas, on isole le poste.','Payez vite.','Rien ne garantit le retour des fichiers.','Continuez à travailler.','Ça va se propager !'],['Ma sauvegarde est sur un disque resté branché.','Il faut le vérifier à part, puis garder une copie hors ligne.','Parfait, restaurez dessus.','Il est peut être chiffré aussi.','Jetez le.','Sans regarder ?'],['Et pour la suite ?','Règle 3 2 1 avec un test de restauration chaque mois.','Un antivirus suffit.','Il ne restaure rien.','Plus de sauvegarde.','Quoi ?']]}},
{id:'c12',t:'RGPD',c:['Une donnée personnelle permet d\'identifier une personne. Le RGPD impose : finalité claire, minimum de données, durée limitée, sécurité.','Les personnes ont des droits : accès, rectification, effacement, opposition. Une violation à risque se déclare à la CNIL sous 72 h.'],x:'Nom, email, IP           -> personnelles\nSanté, religion, opinion -> sensibles\nRegistre des traitements -> liste des usages',r:'Ne collecte pas ce dont tu n\'as pas besoin.',
q:[['Délai pour notifier la CNIL',['72 h','1 an','24 min'],[0]],['Données personnelles parmi ces éléments',['Adresse IP','Email nominatif','Nombre de pages du site'],[0,1]],['Pour une newsletter, on demande',['L\'email avec consentement','Le numéro de sécurité sociale','La religion'],[0]]],
d:{k:'js',e:'Pseudonymise : écris masque(email) qui garde la 1re lettre puis *** avant le @.',start:`function masque(email) {
  return email
}`,tests:[['masque("florian@mail.re")','f***@mail.re'],['masque("a@b.fr")','a***@b.fr']],sol:`function masque(email) {
  const morceaux = email.split('@')
  return morceaux[0][0] + '***@' + morceaux[1]
}`,h:['split coupe le texte sur le @.','morceaux[0][0] donne la 1re lettre du 1er morceau.','Recolle la lettre, \'***@\' et morceaux[1] avec +.']}}
  ],
};
