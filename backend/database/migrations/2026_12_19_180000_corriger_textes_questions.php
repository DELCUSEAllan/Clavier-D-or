<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        $this->appliquerCorrections(false);
    }

    public function down(): void
    {
        $this->appliquerCorrections(true);
    }

    private function appliquerCorrections(bool $annuler): void
    {
        DB::transaction(function () use ($annuler): void {
            foreach ($this->recupererCorrections() as [$themeId, $ancien, $nouveau]) {
                [$source, $destination] = $annuler
                    ? [$nouveau, $ancien]
                    : [$ancien, $nouveau];

                $questions = DB::table('questions')
                    ->where('theme_id', $themeId)
                    ->whereNull('deleted_at')
                    ->whereIn('intitule', [$source['intitule'], $destination['intitule']])
                    ->lockForUpdate()
                    ->get();

                if ($questions->count() > 1) {
                    throw new RuntimeException('Doublon à vérifier : ' . $source['intitule']);
                }

                $question = $questions->first();

                if (!$question || $question->intitule !== $source['intitule']) {
                    continue;
                }

                foreach ($source as $champ => $valeur) {
                    if ($question->{$champ} !== $valeur && $question->{$champ} !== $destination[$champ]) {
                        throw new RuntimeException('Texte personnalisé à vérifier : question ' . $question->id);
                    }
                }

                DB::table('questions')->where('id', $question->id)->update($destination);
            }
        });
    }

    private function recupererCorrections(): array
    {
        // Instantané indépendant du fichier de seed, qui peut évoluer.
        $json = <<<'JSON'
[
[1,{"intitule":"Comment appelle-t-on la mesure de la rapidite d un algorithme selon la taille des donnees ?","reponse_correcte":"Complexite","reponse_fausse_1":"Rapidite","reponse_fausse_3":"Frequence"},{"intitule":"Quelle notion décrit l’évolution du temps d’exécution d’un algorithme en fonction de la taille des données ?","reponse_correcte":"Complexité","reponse_fausse_1":"Rapidité","reponse_fausse_3":"Fréquence"}],
[1,{"intitule":"La recherche dichotomique divise l espace de recherche en deux a chaque etape."},{"intitule":"La recherche dichotomique divise l’espace de recherche en deux à chaque étape."}],
[1,{"intitule":"Le pseudo-code est un langage de programmation specifique."},{"intitule":"Le pseudo-code est un langage de programmation spécifique."}],
[1,{"intitule":"Quelle notation decrit le pire cas d un algorithme ?"},{"intitule":"Quelle notation utilise-t-on pour exprimer une borne supérieure de la complexité d’un algorithme dans le pire des cas ?"}],
[1,{"intitule":"Un algorithme recursif s appelle lui-meme pour resoudre un probleme."},{"intitule":"Un algorithme récursif s’appelle lui-même pour résoudre un problème."}],
[1,{"intitule":"L algorithme de tri rapide (QuickSort) a une complexite moyenne de O(n log n)."},{"intitule":"L’algorithme de tri rapide (quicksort) a une complexité moyenne de O(n log n)."}],
[1,{"intitule":"La programmation dynamique stocke les resultats des sous-problemes pour eviter les calculs repetes."},{"intitule":"La programmation dynamique stocke les résultats des sous-problèmes pour éviter de répéter les mêmes calculs."}],
[1,{"intitule":"Que calcule l algorithme de Dijkstra ?","reponse_fausse_1":"La factorielle d un nombre","reponse_fausse_3":"Le tri d un tableau"},{"intitule":"Que calcule l’algorithme de Dijkstra ?","reponse_fausse_1":"La factorielle d’un nombre","reponse_fausse_3":"Le tri d’un tableau"}],
[1,{"intitule":"Quel algorithme utilise la technique diviser pour regner ?","reponse_fausse_2":"Tri a bulles","reponse_fausse_3":"Tri par selection"},{"intitule":"Quel algorithme utilise la technique « diviser pour régner » ?","reponse_fausse_2":"Tri à bulles","reponse_fausse_3":"Tri par sélection"}],
[1,{"intitule":"Quelle structure de donnees utilise le principe FIFO (First In First Out) ?"},{"intitule":"Quelle structure de données suit le principe FIFO (First In, First Out) ?"}],
[1,{"intitule":"Comment appelle-t-on une suite d instructions qui se repete plusieurs fois ?"},{"intitule":"Comment appelle-t-on une structure qui permet de répéter une suite d’instructions ?"}],
[1,{"intitule":"Comment s appelle le schema qui represente un algorithme avec des symboles et des fleches ?"},{"intitule":"Comment appelle-t-on le schéma qui représente un algorithme à l’aide de symboles et de flèches ?"}],
[1,{"intitule":"Un algorithme est une suite d etapes logiques pour resoudre un probleme."},{"intitule":"Un algorithme est une suite d’étapes logiques permettant de résoudre un problème."}],
[1,{"intitule":"Une recette de cuisine est un exemple d algorithme."},{"intitule":"Une recette de cuisine est un exemple d’algorithme."}],
[1,{"intitule":"La boucle Pour est pratique quand on sait combien de fois repeter une action."},{"intitule":"La boucle « pour » est pratique quand on sait combien de fois répéter une action."}],
[1,{"intitule":"Le tri a bulles compare les elements adjacents et les echange si necessaire."},{"intitule":"Le tri à bulles compare les éléments adjacents et les échange si nécessaire."}],
[1,{"intitule":"Quel type de boucle verifie la condition AVANT d executer le code ?","reponse_correcte":"Boucle Tant que","reponse_fausse_1":"Boucle Faire...Tant que","reponse_fausse_2":"Boucle Jamais","reponse_fausse_3":"Boucle Infinie"},{"intitule":"Quel type de boucle vérifie la condition avant d’exécuter le code ?","reponse_correcte":"Boucle « tant que »","reponse_fausse_1":"Boucle « faire… tant que »","reponse_fausse_2":"Boucle « jamais »","reponse_fausse_3":"Boucle infinie"}],
[1,{"intitule":"Quelle methode est plus rapide que la recherche simple dans une liste triee ?","reponse_fausse_1":"Recherche sequentielle","reponse_fausse_3":"Recherche aleatoire"},{"intitule":"Quelle méthode de recherche est généralement plus rapide qu’une recherche séquentielle dans un tableau trié ?","reponse_fausse_1":"Recherche séquentielle","reponse_fausse_3":"Recherche aléatoire"}],
[1,{"intitule":"Un organigramme utilise des formes geometriques pour representer les etapes d un processus."},{"intitule":"Un organigramme utilise des formes géométriques pour représenter les étapes d’un processus."}],
[2,{"intitule":"Le DevOps relie developpement et exploitation."},{"intitule":"Le DevOps rapproche les équipes de développement et d’exploitation."}],
[2,{"intitule":"Le Site Reliability Engineer (SRE) garantit la disponibilite et la performance des services en production."},{"intitule":"Le Site Reliability Engineer (SRE) veille à la disponibilité et aux performances des services en production."}],
[2,{"intitule":"Quel metier consiste a automatiser les processus de deploiement et d infrastructure ?","reponse_correcte":"Ingenieur DevOps","reponse_fausse_1":"Developpeur iOS","reponse_fausse_2":"Redacteur technique"},{"intitule":"Quel métier consiste à automatiser le déploiement des applications et la gestion de l’infrastructure ?","reponse_correcte":"Ingénieur DevOps","reponse_fausse_1":"Développeur iOS","reponse_fausse_2":"Rédacteur technique"}],
[2,{"intitule":"Quel professionnel est specialise dans l optimisation des bases de donnees ?","reponse_correcte":"Administrateur de bases de donnees (DBA)","reponse_fausse_1":"Analyste metier","reponse_fausse_3":"Developpeur front-end"},{"intitule":"Quel professionnel est spécialisé dans l’optimisation des bases de données ?","reponse_correcte":"Administrateur de bases de données (DBA)","reponse_fausse_1":"Analyste métier","reponse_fausse_3":"Développeur front-end"}],
[2,{"intitule":"Un architecte logiciel conçoit la structure globale d une application complexe."},{"intitule":"Un architecte logiciel conçoit la structure globale d’une application complexe."}],
[2,{"intitule":"Le metier de Reverse Engineer consiste a analyser du code compile pour comprendre son fonctionnement."},{"intitule":"Le métier de spécialiste en rétro-ingénierie consiste notamment à analyser du code compilé pour comprendre son fonctionnement."}],
[2,{"intitule":"Parmi ces metiers, lequel est le plus oriente securite offensive ?","reponse_fausse_3":"Administrateur reseau"},{"intitule":"Parmi ces métiers, lequel est le plus orienté vers la sécurité offensive ?","reponse_fausse_3":"Administrateur réseau"}],
[2,{"intitule":"Quel professionnel est responsable de la strategie et de la vision produit ?","reponse_fausse_2":"Ingenieur QA"},{"intitule":"Quel professionnel définit la stratégie et la vision d’un produit ?","reponse_fausse_2":"Ingénieur QA"}],
[2,{"intitule":"Quel role consiste a detecter et repondre aux incidents de securite en temps reel ?","reponse_fausse_1":"Developpeur blockchain"},{"intitule":"Quel rôle consiste à détecter les incidents de sécurité en temps réel et à y répondre ?","reponse_fausse_1":"Développeur blockchain"}],
[2,{"intitule":"Un ingenieur en machine learning cree des modeles qui apprennent a partir de donnees."},{"intitule":"Un ingénieur en apprentissage automatique crée des modèles qui apprennent à partir de données."}],
[2,{"intitule":"Le metier de testeur QA consiste a verifier que le logiciel fonctionne correctement."},{"intitule":"Le métier de testeur QA consiste à vérifier qu’un logiciel fonctionne correctement."}],
[2,{"intitule":"Le role d un technicien informatique est surtout de :","reponse_correcte":"Gerer le materiel et l assistance technique","reponse_fausse_3":"Developper des sites web"},{"intitule":"Quelle est la mission principale d’un technicien informatique ?","reponse_correcte":"Gérer le matériel et assurer l’assistance technique","reponse_fausse_3":"Développer des sites web"}],
[2,{"intitule":"Quel metier consiste a assurer la securite des systemes informatiques ?","reponse_correcte":"Expert en cybersecurite","reponse_fausse_1":"Developpeur web"},{"intitule":"Quel métier consiste à assurer la sécurité des systèmes informatiques ?","reponse_correcte":"Expert en cybersécurité","reponse_fausse_1":"Développeur web"}],
[2,{"intitule":"Un developpeur front-end s occupe de la base de donnees d un site web."},{"intitule":"Un développeur front-end s’occupe principalement de la base de données d’un site web."}],
[2,{"intitule":"Un developpeur full-stack maitrise a la fois le front-end et le back-end."},{"intitule":"Un développeur full-stack maîtrise à la fois le front-end et le back-end."}],
[2,{"intitule":"Le Data Analyst cree des algorithmes d apprentissage automatique."},{"intitule":"La mission principale d’un Data Analyst est de créer des algorithmes d’apprentissage automatique."}],
[2,{"intitule":"Le Scrum Master est responsable de l application de la methodologie Agile dans une equipe."},{"intitule":"Le Scrum Master aide l’équipe à comprendre et à appliquer le cadre Scrum."}],
[2,{"intitule":"Quel metier analyse de grandes quantites de donnees pour en extraire des insights ?","reponse_fausse_3":"Developpeur mobile"},{"intitule":"Quel professionnel analyse de grandes quantités de données pour en tirer des enseignements ?","reponse_fausse_3":"Développeur mobile"}],
[2,{"intitule":"Quel professionnel conçoit l experience utilisateur d une application ?","reponse_fausse_2":"Developpeur back-end","reponse_fausse_3":"Administrateur systeme"},{"intitule":"Quel professionnel conçoit l’expérience utilisateur d’une application ?","reponse_fausse_2":"Développeur back-end","reponse_fausse_3":"Administrateur système"}],
[2,{"intitule":"Un administrateur reseau gere l infrastructure des communications d une entreprise."},{"intitule":"Un administrateur réseau gère l’infrastructure de communication d’une entreprise."}],
[3,{"intitule":"En logique, deux propositions sont equivalentes si elles ont la meme table de verite."},{"intitule":"En logique, deux propositions sont équivalentes si elles ont la même table de vérité."}],
[3,{"intitule":"Quel principe affirme qu une proposition est soit vraie soit fausse, sans intermediaire ?","reponse_fausse_2":"Principe d identite"},{"intitule":"Quel principe affirme qu’une proposition est soit vraie, soit fausse, sans possibilité intermédiaire ?","reponse_fausse_2":"Principe d’identité"}],
[3,{"intitule":"Quelle loi logique affirme que (A ET B) equivaut a NON(NON A OU NON B) ?","reponse_fausse_1":"Loi de distributivite","reponse_fausse_2":"Loi d associativite","reponse_fausse_3":"Loi de commutativite"},{"intitule":"Quelle loi logique affirme que (A ET B) équivaut à NON(NON A OU NON B) ?","reponse_fausse_1":"Loi de distributivité","reponse_fausse_2":"Loi d’associativité","reponse_fausse_3":"Loi de commutativité"}],
[3,{"intitule":"Un paradoxe logique est une affirmation qui semble contradictoire mais peut etre vraie."},{"intitule":"Un paradoxe logique est une affirmation qui semble contradictoire, mais qui peut être vraie."}],
[3,{"intitule":"Une tautologie est une proposition toujours vraie, peu importe les valeurs de ses variables."},{"intitule":"Une tautologie est une proposition toujours vraie, quelles que soient les valeurs de ses variables."}],
[3,{"intitule":"En logique modale, l operateur \"necessairement\" signifie vrai dans tous les mondes possibles."},{"intitule":"En logique modale, l’opérateur « nécessairement » indique qu’une proposition est vraie dans tous les mondes accessibles."}],
[3,{"intitule":"Le theoreme d incompletude de Godel affirme qu un systeme formel coherent ne peut prouver toutes les verites."},{"intitule":"D’après le premier théorème d’incomplétude de Gödel, un système formel cohérent, effectivement axiomatisé et assez puissant pour exprimer l’arithmétique ne peut pas démontrer toutes les vérités arithmétiques."}],
[3,{"intitule":"Quel paradoxe affirme \"Cette phrase est fausse\" ?","reponse_fausse_1":"Paradoxe de Zenon","reponse_fausse_3":"Paradoxe de Sorite"},{"intitule":"Quel paradoxe illustre la phrase « Cette phrase est fausse » ?","reponse_fausse_1":"Paradoxe de Zénon","reponse_fausse_3":"Paradoxe du sorite"}],
[3,{"intitule":"Quelle est la valeur de verite de A XOR B quand A=1 et B=1 ?","reponse_fausse_3":"Indeterminee"},{"intitule":"Quelle est la valeur de vérité de A XOR B quand A = 1 et B = 1 ?","reponse_fausse_3":"Indéterminée"}],
[3,{"intitule":"Quelle forme logique represente \"A implique B, et B implique C, donc A implique C\" ?","reponse_correcte":"Transitivite","reponse_fausse_1":"Symetrie","reponse_fausse_2":"Antisymetrie","reponse_fausse_3":"Reflexivite"},{"intitule":"Quelle propriété illustre le raisonnement « A implique B et B implique C, donc A implique C » ?","reponse_correcte":"Transitivité","reponse_fausse_1":"Symétrie","reponse_fausse_2":"Antisymétrie","reponse_fausse_3":"Réflexivité"}],
[3,{"intitule":"Dans une implication logique \"Si A alors B\", si A est faux, l implication est vraie."},{"intitule":"En logique classique, l’implication « si A, alors B » est vraie lorsque A est faux."}],
[3,{"intitule":"La proposition \"Il pleut OU il fait beau\" est vraie si au moins une des deux conditions est vraie."},{"intitule":"La proposition « Il pleut OU il fait beau » est vraie si au moins l’une des deux conditions est vraie."}],
[3,{"intitule":"Quel connecteur logique signifie \"ET\" ?","reponse_fausse_2":"Negation"},{"intitule":"Quel connecteur logique correspond à « ET » ?","reponse_fausse_2":"Négation"}],
[3,{"intitule":"Quelle est la negation de \"Tous les oiseaux volent\" ?"},{"intitule":"Quelle est la négation de « Tous les oiseaux volent » ?"}],
[3,{"intitule":"Dans un syllogisme, combien y a-t-il de premisses ?"},{"intitule":"Dans un syllogisme classique, combien y a-t-il de prémisses ?"}],
[3,{"intitule":"L operateur logique OU inclusif est vrai si au moins l une des propositions est vraie."},{"intitule":"L’opérateur logique OU inclusif donne un résultat vrai si au moins l’une des propositions est vraie."}],
[3,{"intitule":"La contraposee de \"Si A alors B\" est \"Si non B alors non A\"."},{"intitule":"La contraposée de « Si A, alors B » est « Si non B, alors non A »."}],
[3,{"intitule":"Quelle est la valeur de verite de \"Vrai ET Faux\" ?","reponse_fausse_2":"Indetermine"},{"intitule":"Quelle est la valeur de vérité de « Vrai ET Faux » ?","reponse_fausse_2":"Indéterminé"}],
[3,{"intitule":"Une contradiction est une affirmation qui ne peut jamais etre vraie."},{"intitule":"Une contradiction est une affirmation qui ne peut jamais être vraie."}],
[4,{"intitule":"La Grande Muraille de Chine est visible depuis l espace a l oeil nu."},{"intitule":"La Grande Muraille de Chine est visible à l’œil nu depuis la Lune."}],
[4,{"intitule":"Le film \"Le Parrain\" a ete realise par Francis Ford Coppola."},{"intitule":"Le film « Le Parrain » a été réalisé par Francis Ford Coppola."}],
[4,{"intitule":"Quelle annee a vu sortir le premier iPhone ?"},{"intitule":"En quelle année le premier iPhone est-il sorti ?"}],
[4,{"intitule":"Quelle langue est la plus parlee au monde (nombre de locuteurs natifs) ?"},{"intitule":"Quelle langue compte le plus de locuteurs natifs au monde ?"}],
[4,{"intitule":"Qui a ecrit \"1984\" ?"},{"intitule":"Qui a écrit le roman « 1984 » ?"}],
[4,{"intitule":"Le premier ordinateur electronique programmable etait l ENIAC."},{"intitule":"L’ENIAC était l’un des premiers ordinateurs électroniques programmables à usage général."}],
[4,{"intitule":"Le theoreme de Fermat est reste non prouve pendant plus de 350 ans."},{"intitule":"Le dernier théorème de Fermat est resté sans démonstration pendant plus de 350 ans."}],
[4,{"intitule":"Quel compositeur a ecrit la 9e Symphonie avec \"L Ode a la Joie\" ?"},{"intitule":"Quel compositeur a écrit la Neuvième Symphonie qui inclut « L’Ode à la joie » ?"}],
[4,{"intitule":"Quel jeu video est considere comme le plus vendu de l histoire ?"},{"intitule":"Quel jeu vidéo est considéré comme le plus vendu de l’histoire ?"}],
[4,{"intitule":"Quelle civilisation a construit Machu Picchu ?"},{"intitule":"Quelle civilisation a construit le Machu Picchu ?"}],
[4,{"intitule":"Combien y a-t-il de continents sur Terre ?"},{"intitule":"Combien de continents compte-t-on si l’on distingue l’Europe de l’Asie et l’Amérique du Nord de l’Amérique du Sud, en incluant l’Antarctique ?"}],
[4,{"intitule":"La Tour Eiffel se trouve a Paris."},{"intitule":"La tour Eiffel se trouve à Paris."}],
[4,{"intitule":"Mozart etait un compositeur de musique classique."},{"intitule":"Mozart était un compositeur de musique classique."}],
[4,{"intitule":"Quel studio a cree le film Toy Story ?"},{"intitule":"Quel studio a créé le film « Toy Story » ?"}],
[4,{"intitule":"Victor Hugo a ecrit Les Miserables."},{"intitule":"Victor Hugo a écrit « Les Misérables »."}],
[4,{"intitule":"L Empire romain d Occident a chu te en 476 apres J.-C."},{"intitule":"L’Empire romain d’Occident est tombé en 476 apr. J.-C."}],
[4,{"intitule":"La photosynthese permet aux plantes de produire de l oxygene."},{"intitule":"La photosynthèse permet aux plantes de produire de l’oxygène."}],
[4,{"intitule":"Le Louvre est le musee le plus visite au monde."},{"intitule":"Le Louvre est le musée le plus visité au monde."}],
[4,{"intitule":"Quelle planete est la plus proche du Soleil ?","reponse_fausse_3":"Venus"},{"intitule":"Quelle planète est la plus proche du Soleil ?","reponse_fausse_3":"Vénus"}],
[4,{"intitule":"Qui a peint La Joconde ?","reponse_correcte":"Leonard de Vinci","reponse_fausse_1":"Raphael"},{"intitule":"Qui a peint « La Joconde » ?","reponse_correcte":"Léonard de Vinci","reponse_fausse_1":"Raphaël"}],
[5,{"intitule":"En anglais, les adjectifs se placent apres le nom."},{"intitule":"En anglais, les adjectifs épithètes se placent généralement après le nom."}],
[5,{"intitule":"Le mot \"Sensible\" en anglais signifie \"sense, raisonnable\", pas \"sensible\"."},{"intitule":"En anglais, le mot « sensible » signifie « sensé » ou « raisonnable », et non « sensible »."}],
[5,{"intitule":"Le past perfect se forme avec \"had\" + participe passe."},{"intitule":"Le past perfect se forme avec « had » suivi du participe passé."}],
[5,{"intitule":"Quel est le superlatif de \"far\" ?"},{"intitule":"Parmi ces formes, laquelle est un superlatif de « far » ?"}],
[5,{"intitule":"Les \"phrasal verbs\" sont des expressions idiomatiques composees d un verbe et d une particule."},{"intitule":"Les « phrasal verbs » associent un verbe à une ou plusieurs particules et peuvent avoir un sens idiomatique."}],
[5,{"intitule":"Quel mot complete correctement : \"If I ____ rich, I would travel the world\" ?"},{"intitule":"En anglais soutenu, quel mot complète la phrase « If I ____ rich, I would travel the world » ?"}],
[5,{"intitule":"Un verbe irregulier en anglais ne suit pas la regle -ed au passe."},{"intitule":"En anglais, un verbe irrégulier ne suit pas le modèle habituel en « -ed » au prétérit ou au participe passé."}],
[5,{"intitule":"\"I am 18 years\" est grammaticalement correct."},{"intitule":"Pour donner son âge en anglais, « I am 18 years » est une phrase grammaticalement correcte."}],
[5,{"intitule":"Apple signifie pomme."},{"intitule":"En anglais, « apple » signifie « pomme »."}],
[5,{"intitule":"Comment dit-on \"Bonjour\" en anglais ?"},{"intitule":"Comment dit-on « bonjour » en anglais ?"}],
[5,{"intitule":"Le mot \"Cat\" signifie chat en anglais."},{"intitule":"Le mot anglais « cat » signifie « chat »."}],
[5,{"intitule":"Que signifie \"Thank you\" ?","reponse_fausse_2":"S il vous plait"},{"intitule":"Que signifie « Thank you » ?","reponse_fausse_2":"S’il vous plaît"}],
[5,{"intitule":"Comment forme-t-on le comparatif de \"good\" ?"},{"intitule":"Quel est le comparatif de « good » ?"}],
[5,{"intitule":"L auxiliaire \"do\" est utilise pour former des questions au present simple."},{"intitule":"L’auxiliaire « do » est utilisé pour former des questions au présent simple."}],
[5,{"intitule":"Le mot \"Actually\" signifie \"actuellement\" en francais."},{"intitule":"Le mot anglais « actually » signifie « actuellement » en français."}],
[5,{"intitule":"Quelle phrase est correcte ?","reponse_correcte":"She doesn t like coffee","reponse_fausse_2":"She don t like coffee","reponse_fausse_3":"She doesn t likes coffee"},{"intitule":"Quelle phrase est correcte ?","reponse_correcte":"She doesn’t like coffee","reponse_fausse_2":"She don’t like coffee","reponse_fausse_3":"She doesn’t likes coffee"}],
[5,{"intitule":"Their, they re et there signifient la meme chose."},{"intitule":"« Their », « they’re » et « there » signifient la même chose."}],
[6,{"intitule":"CSS signifie Cascading Style Sheets."},{"intitule":"CSS signifie « Cascading Style Sheets »."}],
[6,{"intitule":"En base de donnees, que signifie le \"S\" de SQL ?"},{"intitule":"Dans le domaine des bases de données, que signifie le « S » de SQL ?"}],
[6,{"intitule":"En securite informatique, le chiffrement protege les donnees contre...","reponse_correcte":"Les acces non autorises","reponse_fausse_2":"Les pertes de courant"},{"intitule":"En sécurité informatique, contre quoi le chiffrement protège-t-il les données ?","reponse_correcte":"Les accès non autorisés","reponse_fausse_2":"Les coupures de courant"}],
[6,{"intitule":"Le format .png permet de stocker des images avec transparence."},{"intitule":"Le format PNG permet de stocker des images avec transparence."}],
[6,{"intitule":"Les balises <h1> a <h6> en HTML servent a :","reponse_correcte":"Structurer des titres et sous-titres","reponse_fausse_2":"Ecrire des liens","reponse_fausse_3":"Creer des tableaux"},{"intitule":"À quoi servent les balises HTML <h1> à <h6> ?","reponse_correcte":"Structurer les titres et les sous-titres","reponse_fausse_2":"Écrire des liens","reponse_fausse_3":"Créer des tableaux"}],
[6,{"intitule":"Pour trier une liste croissante en Python, on utilise la methode :"},{"intitule":"Quelle méthode permet de trier une liste par ordre croissant en Python ?"}],
[6,{"intitule":"Python est un langage apprecie pour ses nombreuses bibliotheques."},{"intitule":"Python est un langage apprécié pour ses nombreuses bibliothèques."}],
[6,{"intitule":"Quel protocole est souvent utilise pour etablir une connexion securisee a distance a un serveur ?"},{"intitule":"Quel protocole utilise-t-on couramment pour se connecter à distance à un serveur de manière sécurisée ?"}],
[6,{"intitule":"Quelle attaque informatique consiste a dupliquer un site pour voler des informations d un utilisateur ?"},{"intitule":"Quelle attaque consiste à attirer un utilisateur sur une copie d’un site pour lui dérober des informations ?"}],
[6,{"intitule":"Quelle est la technique de sauvegarde qui ne copie QUE les nouvelles donnees depuis la derniere sauvegarde complete ?","reponse_correcte":"Sauvegarde incrementielle","reponse_fausse_1":"Sauvegarde complete","reponse_fausse_2":"Sauvegarde partitionnee","reponse_fausse_3":"Sauvegarde differentielle"},{"intitule":"Quelle technique de sauvegarde ne copie que les données ajoutées ou modifiées depuis la dernière sauvegarde, qu’elle soit complète ou incrémentielle ?","reponse_correcte":"Sauvegarde incrémentielle","reponse_fausse_1":"Sauvegarde complète","reponse_fausse_2":"Sauvegarde partitionnée","reponse_fausse_3":"Sauvegarde différentielle"}],
[6,{"intitule":"Docker est surtout utilise pour...","reponse_correcte":"Isoler des applications et leurs dependances","reponse_fausse_1":"Tester les performances reseau","reponse_fausse_2":"Coder des jeux video","reponse_fausse_3":"Gerer l interface utilisateur"},{"intitule":"À quoi sert principalement Docker ?","reponse_correcte":"Isoler des applications et leurs dépendances","reponse_fausse_1":"Tester les performances réseau","reponse_fausse_2":"Coder des jeux vidéo","reponse_fausse_3":"Gérer l’interface utilisateur"}],
[6,{"intitule":"En SQL, le mot-cle \"JOIN\" permet de :","reponse_fausse_2":"Trier des donnees"},{"intitule":"En SQL, que permet le mot-clé « JOIN » ?","reponse_fausse_2":"Trier des données"}],
[6,{"intitule":"Le DNS fait la correspondance entre un nom de domaine et une adresse IP."},{"intitule":"Le DNS permet d’associer un nom de domaine à une adresse IP."}],
[6,{"intitule":"Le HTTPS chiffre les echanges entre...","reponse_fausse_3":"Votre ecran et votre souris"},{"intitule":"Entre quels éléments le protocole HTTPS chiffre-t-il les échanges lors de la consultation d’un site web ?","reponse_fausse_3":"Votre écran et votre souris"}],
[6,{"intitule":"Le Machine Learning supervise necessite des donnees etiquetees"},{"intitule":"L’apprentissage supervisé nécessite des données étiquetées."}],
[6,{"intitule":"Si un site web n est pas \"responsive\", il...","reponse_correcte":"S affiche mal sur mobile","reponse_fausse_1":"N utilise pas JavaScript","reponse_fausse_2":"N a pas d images","reponse_fausse_3":"A une mauvaise securite"},{"intitule":"Que risque-t-il de se produire si un site web n’est pas « responsive » ?","reponse_correcte":"Il s’affiche mal sur mobile","reponse_fausse_1":"Il n’utilise pas JavaScript","reponse_fausse_2":"Il n’a pas d’images","reponse_fausse_3":"Il présente une faille de sécurité"}],
[6,{"intitule":"Sur Internet, quel protocole utilise le port 443 par defaut ?"},{"intitule":"Sur Internet, quel protocole utilise le port 443 par défaut ?"}],
[6,{"intitule":"Un algorithme \"greedy\" (glouton) prend...","reponse_correcte":"La meilleure decision a chaque etape","reponse_fausse_1":"Toujours la premiere solution","reponse_fausse_2":"La methode la plus gourmande en memoire"},{"intitule":"Quel choix effectue un algorithme glouton (« greedy ») à chaque étape ?","reponse_correcte":"La meilleure décision à l’étape en cours","reponse_fausse_1":"Toujours la première solution","reponse_fausse_2":"La méthode la plus gourmande en mémoire"}],
[6,{"intitule":"Un pare-feu sert principalement a...","reponse_correcte":"Bloquer les echanges non autorises","reponse_fausse_1":"Creer des virus","reponse_fausse_2":"Illustrer une page Web","reponse_fausse_3":"Ameliorer la vitesse d Internet"},{"intitule":"À quoi sert principalement un pare-feu ?","reponse_correcte":"Bloquer les échanges non autorisés","reponse_fausse_1":"Créer des virus","reponse_fausse_2":"Illustrer une page web","reponse_fausse_3":"Améliorer la vitesse d’Internet"}],
[6,{"intitule":"Une API permet a deux applications de...","reponse_fausse_2":"Encoder une video"},{"intitule":"Grâce à une API, que peuvent faire deux applications ?","reponse_fausse_2":"Encoder une vidéo"}],
[6,{"intitule":"Combien d octets contient un kilooctet ?"},{"intitule":"Combien d’octets contient un kibioctet (Kio) ?"}],
[6,{"intitule":"HTML signifie HyperText Markup Language."},{"intitule":"HTML signifie « HyperText Markup Language »."}],
[6,{"intitule":"Le langage CSS est utilise pour styliser les pages web."},{"intitule":"Le langage CSS est utilisé pour définir le style des pages web."}],
[6,{"intitule":"Quel format de fichier est typique pour une image ?"},{"intitule":"Quelle extension de fichier correspond à une image ?"}],
[6,{"intitule":"Quel protocole est utilise pour envoyer des e-mails ?"},{"intitule":"Quel protocole est utilisé pour envoyer des e-mails ?"}],
[6,{"intitule":"Quel symbole est utilise pour les commentaires en Python ?"},{"intitule":"Quel symbole introduit un commentaire en Python ?"}],
[6,{"intitule":"Quelle touche permet de copier du texte sur Windows ?"},{"intitule":"Quel raccourci clavier permet de copier du texte sous Windows ?"}],
[6,{"intitule":"RAM signifie Random Access Memory."},{"intitule":"RAM signifie « Random Access Memory »."}],
[6,{"intitule":"URL signifie Uniform Resource Locator."},{"intitule":"URL signifie « Uniform Resource Locator »."}],
[6,{"intitule":"Un bit peut avoir deux valeurs : 0 ou 1."},{"intitule":"Un bit peut prendre deux valeurs : 0 ou 1."}],
[6,{"intitule":"En SQL, quelle commande sert a selectionner des donnees ?"},{"intitule":"En SQL, quelle commande sert à sélectionner des données ?"}],
[6,{"intitule":"Git permet de conserver differentes versions de vos fichiers."},{"intitule":"Git permet de conserver différentes versions de fichiers."}],
[6,{"intitule":"HTTPS est plus securise que HTTP car il chiffre les echanges."},{"intitule":"HTTPS est plus sécurisé que HTTP, car il chiffre les échanges."}],
[6,{"intitule":"JSON est souvent utilise pour transmettre des donnees via Internet."},{"intitule":"JSON est souvent utilisé pour transmettre des données sur Internet."}],
[6,{"intitule":"Le Cloud signifie stocker des donnees sur Internet."},{"intitule":"Le stockage dans le cloud permet de conserver des données sur des serveurs accessibles par Internet."}],
[6,{"intitule":"Le moteur de recherche Google a ete fonde fin des annees 1990."},{"intitule":"Le moteur de recherche Google a été lancé à la fin des années 1990."}],
[6,{"intitule":"Quel design pattern garantit qu une classe n a qu une seule instance ?"},{"intitule":"Quel patron de conception (design pattern) garantit qu’une classe n’a qu’une seule instance ?"}],
[6,{"intitule":"Quelle methode HTTP est utilisee pour recuperer des donnees d un site web ?"},{"intitule":"Quelle méthode HTTP est utilisée pour récupérer des données d’un site web ?"}],
[6,{"intitule":"Quelle structure de donnees retire en premier l element insere en dernier ?"},{"intitule":"Quelle structure de données retire en premier le dernier élément inséré ?"}],
[6,{"intitule":"TCP/IP sert a gerer les connexions sur Internet."},{"intitule":"La suite de protocoles TCP/IP permet aux appareils de communiquer sur Internet."}]
]
JSON;

        return json_decode($json, true, 512, JSON_THROW_ON_ERROR);
    }
};
