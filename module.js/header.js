// modules/header.js
export function header(encadrement) {
  // conteneur header
  const headerBlue = document.createElement('div');
  headerBlue.className = 'headerBlue';
  encadrement.appendChild(headerBlue);

  // titre Kanban Board
  const titreKanbanBoard = document.createElement('h1');
  titreKanbanBoard.textContent = 'Kanban Board';
  headerBlue.appendChild(titreKanbanBoard);

  // bouton Add List
  const monBoutonAddList = document.createElement('button');
  monBoutonAddList.textContent = 'Add List';
  monBoutonAddList.type = 'button';
  monBoutonAddList.className = 'monBoutonAddList';
  headerBlue.appendChild(monBoutonAddList);

  // on retourne les refs utiles
  return { headerBlue, monBoutonAddList };
}
