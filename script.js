// on crée une structure de données initiale pour pouvoir démarrer avec un exemple de liste et de tâche 
let tableauKanban = [
    {
        id: "list_1",          // identifiant unique de la liste
        nomListe: "À faire",   // titre affiché en en-tête
        taches: [
            {                    // une carte
                id: "task_1",      // identifiant unique de la tâche
                titre: "Tâche 1",  // texte visible sur la carte
                dueDate: null,     // échéance (string YYYY-MM-DD) ou null
                color: "#F9E2AF"   // couleur de fond de la carte
            }
        ]
    }
];

// ----------------------------Fonctions clés à implementer-----------------------------------------
// Enregistrer dans le LocalStorage : 
function sauvegarderDonnees() {
    localStorage.setItem('tableauKanban', JSON.stringify(tableauKanban));
}

// Charger depuis le LocalStorage : 
function chargerDonnees() {
    tableauKanban = JSON.parse(localStorage.getItem('tableauKanban')) || [];
    if (tableauKanban.length === 0) {
        // on met une valeur par défaut pour pouvoir éviter un tableau vide au premier lancement
        tableauKanban = [{ id: crypto.randomUUID(), nomListe: "To Do", taches: [] }];
        sauvegarderDonnees();
    }
}

// on va tout regrouper dans encadrement pour pouvoir structurer la page
const encadrement = document.createElement('div');
encadrement.className = 'encadrement';
document.body.appendChild(encadrement);

// on attend que le DOM soit prêt pour pouvoir manipuler la page en toute sécurité
document.addEventListener('DOMContentLoaded', () => {

    // -------------------------------HEADER---------------------------------------------- 
    //  header avec le titre et le bouton Add List
    const headerBlue = document.createElement('div');
    headerBlue.className = 'headerBlue';
    encadrement.appendChild(headerBlue);

    // titre Kanban Board
    const titreKanbanBoard = document.createElement('h1');
    titreKanbanBoard.textContent = 'Kanban Board';
    headerBlue.appendChild(titreKanbanBoard);

    // Creation du bouton creer une liste 
    const monBoutonAddList = document.createElement('button');
    monBoutonAddList.textContent = 'Add List';
    monBoutonAddList.type = 'button';
    monBoutonAddList.className = 'monBoutonAddList';
    headerBlue.appendChild(monBoutonAddList);

    // -------------------------------boiteDesListes---------------------------------------------- 
    // Conteneur des listes 
    const boiteDesListes = document.createElement('main');
    boiteDesListes.id = 'boiteDesListes';
    encadrement.appendChild(boiteDesListes);

    // ------------------------------Mettre la carte ou on veut ---------------------------------- 
    function uid() {
        return (crypto.randomUUID?.() || (Date.now() + '_' + Math.random().toString(16).slice(2))).replace(/-/g, '');
    }

    //  pour réordonner
    function mettreLaCarteAvantElement(container, mouseY) {
        const cards = [...container.querySelectorAll('.task:not(.dragging)')];
        let closest = { offset: Number.NEGATIVE_INFINITY, element: null };
        for (const c of cards) {
            const box = c.getBoundingClientRect();
            const offset = mouseY - (box.top + box.height / 2);
            if (offset < 0 && offset > closest.offset) {
                closest = { offset, element: c };
            }
        }
        return closest.element;
    }

    // Activer le drag sur une carte 
    function activerDragSurCarte(card) {

        card.draggable = true; // rendre la carte déplaçable
        card.id = 'card-' + uid(); // lui donner un id unique 

        card.addEventListener('dragstart', (event) => {
            event.dataTransfer.setData('text/plain', event.target.id); // mémoriser l'id de la carte qu'on déplace

            card.classList.add('dragging'); // ajouter une classe pour styliser/indiquer qu'on la déplace


        });
        card.addEventListener('dragend', () => {
            card.classList.remove('dragging'); // enlever la classe quand on a fini de déplacer
        });
    }

    // Dropzone
    function activerDropSurContainer(tasksContainer) {
        tasksContainer.addEventListener('dragover', (event) => {
            event.preventDefault(); // autorise le drop
        });

        // on gère le drop pour pouvoir déplacer ET réordonner les cartes
        tasksContainer.addEventListener('drop', (event) => {
            event.preventDefault(); // recommandé
            const idTache = event.dataTransfer.getData('text/plain');
            const tache = document.getElementById(idTache);
            if (!tache) return;

            // réordonnancement : on calcule la carte de référence pour pouvoir insérer au bon endroit
            const before = mettreLaCarteAvantElement(tasksContainer, event.clientY);
            if (before == null) {
                tasksContainer.appendChild(tache);          // en fin de liste
            } else {
                tasksContainer.insertBefore(tache, before); // avant la carte ciblée
            }
        });
    }

//-----------------permettre de lâcher sur n'importe quelle zone de la section liste---------------------
    function activerDropSurSection(list, tasksContainer) {
        // on capte aussi le drop sur la section pour pouvoir rediriger les cartes vers le bon container
        list.addEventListener('dragover', (event) => event.preventDefault());
        list.addEventListener('drop', (event) => {
            event.preventDefault();
            const idTache = event.dataTransfer.getData('text/plain');
            const tache = document.getElementById(idTache);
            if (!tache) return;
            const before = mettreLaCarteAvantElement(tasksContainer, event.clientY);
            if (before == null) tasksContainer.appendChild(tache);
            else tasksContainer.insertBefore(tache, before);
        });
    }



    // ------------------------------fonction ajout de carte pour  générer une nouvelle tâche dans une liste-----------------
    function ajouterCarteDans(tasksContainer) {
        // ---- Carte  ----
        const card = document.createElement('div');
        card.className = 'task';

        // Contenu de la carte 
        const contenuCarte = document.createElement('div');
        contenuCarte.className = 'contenuCarte';

        // input pour le nom de la tâche
        const input = document.createElement('input');
        input.type = 'text';
        input.placeholder = 'Titre de la tâche';
        contenuCarte.appendChild(input);

        // --- Couleur de la carte ---
        // ecriture pour signaler qu'on peut changer la couleur
        const nomDeLaCouleur = document.createElement('small');
        nomDeLaCouleur.textContent = 'Couleur :';
        contenuCarte.appendChild(nomDeLaCouleur);

        // Input couleur pour pouvoir changer la couleur de la carte
        const inputCouleur = document.createElement('input');
        inputCouleur.type = 'color';
        inputCouleur.value = card.dataset.color;
        contenuCarte.appendChild(inputCouleur);

        //  addEventListener de input Couleur
        inputCouleur.addEventListener('input', () => {
            card.dataset.color = inputCouleur.value;
            card.style.backgroundColor = inputCouleur.value;
        });

        // -------------------le bouton × pour supprimer la carte -------------------
        const boutonX = document.createElement('button');
        boutonX.type = 'button';
        boutonX.textContent = '×';
        contenuCarte.appendChild(boutonX);

        // addEventListener du bouton x pour supprimer 
        boutonX.addEventListener('click', () => card.remove());

        // contenuCarte dans la carte
        card.appendChild(contenuCarte);

        // (DnD) activer le drag sur la carte via le bloc centralisé
        activerDragSurCarte(card);

        // on ajoute la carte au conteneur
        tasksContainer.appendChild(card);
        input.focus();
        // on place le curseur dans le titre pour pouvoir saisir directement
    }

    // addEventListener du monBoutonAddList
    monBoutonAddList.addEventListener('click', () => {
        const name = prompt('Nom de la liste ?');
        if (!name || !name.trim()) return;

        // si il y a pas name ou si name est une chaîne vide, on arrête la fonction.

        // on crée la section liste pour pouvoir regrouper titre, bouton et cartes
        const list = document.createElement('section');
        list.className = 'list';

        // on ajoute le titre de la liste
        const h2 = document.createElement('h2');
        h2.textContent = name.trim();
        list.appendChild(h2);

        // on crée le conteneur de cartes pour pouvoir empiler les tâches de cette liste
        const tasksContainer = document.createElement('div');
        tasksContainer.className = 'tasks';

        // (DnD) activer les drops via le bloc centralisé
        activerDropSurContainer(tasksContainer);
        activerDropSurSection(list, tasksContainer);

        // on crée le bouton Add Task pour pouvoir ajouter des cartes dans CETTE liste
        const boutonAddTask = document.createElement('button');
        boutonAddTask.type = 'button';
        boutonAddTask.textContent = 'Add Task';
        list.appendChild(boutonAddTask);
        // addEventListener du boutonAddTask
        boutonAddTask.addEventListener('click', () => {
            ajouterCarteDans(tasksContainer); // ← crée UNE nouvelle carte à chaque clic
        });

        // on ajoute le container de cartes à la liste pour pouvoir afficher les tâches
        list.appendChild(tasksContainer);

        // on insère la liste dans la boiteDesListes 
        boiteDesListes.appendChild(list);
    });

});
