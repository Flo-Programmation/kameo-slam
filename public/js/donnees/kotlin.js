const code=(lang,e,start,must,sol,h,ban=[])=>({k:'code',lang,e,start,must,ban,sol,h});

export default {
  id: 'kt',
  nom: 'Mobile Kotlin',
  code: 'KT',
  couleur: '#9238C6',
  fonce: '#651E8F',
  lecons: [
{id:'k1',t:'Les bases de Kotlin',c:['val ne change pas, var change. fun déclare une fonction. Un type avec ? accepte null.'],x:'val nom: String = "Léa"\nvar score = 0\nfun double(n: Int) = n * 2\nval ville: String? = null\nprintln(ville?.length ?: 0)',r:'Préfère val.',
q:[['val est',['Non réaffectable','Réaffectable','Une fonction'],[0]],['String? signifie',['Peut valoir null','Texte vide obligatoire','Une question'],[0]],['?: donne',['Une valeur de secours si null','Une division','Un commentaire'],[0]]],
d:code('Kotlin','Écris longueur(texte: String?) qui renvoie sa longueur, ou 0 si null.','',[[/fun\s+longueur\s*\(\s*texte\s*:\s*String\?\s*\)/,'Paramètre texte: String?'],[/\?\.length/,'Appel sûr ?.'],[/\?:\s*0/,'Valeur de secours avec ?:']],'fun longueur(texte: String?): Int = texte?.length ?: 0',['?. appelle si non null.','?: donne le secours.','texte?.length ?: 0'])},
{id:'k2',t:'Android : écran et cycle de vie',c:['Une Activity est un écran. onCreate la prépare, onPause la met en retrait, onDestroy la termine. Jetpack Compose décrit l\'interface avec des fonctions.'],x:'class MainActivity : ComponentActivity() {\n    override fun onCreate(savedInstanceState: Bundle?) {\n        super.onCreate(savedInstanceState)\n        setContent { Text("Bonjour") }\n    }\n}',r:'Pas d\'appel réseau sur le fil principal.',
q:[['Première méthode appelée',['onCreate','onDestroy','onPause'],[0]],['Les permissions se déclarent dans',['AndroidManifest.xml','style.css','README'],[0]],['Une fonction Compose porte',['@Composable','@Override','#[Route]'],[0]]],
d:code('Kotlin','Écris un composable Salut(nom: String) qui affiche « Salut » suivi du nom.','',[[/@Composable/,'Annote la fonction'],[/fun\s+Salut\s*\(\s*nom\s*:\s*String\s*\)/,'Signature Salut(nom: String)'],[/Text\s*\([^)]*Salut[^)]*\$?nom/,'Affiche avec Text']],'@Composable\nfun Salut(nom: String) {\n    Text("Salut $nom")\n}',['@Composable avant fun.','Text affiche un texte.','"Salut $nom"'])}
  ],
};
