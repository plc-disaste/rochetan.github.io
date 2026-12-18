const header = document.getElementById('site-header');
const toggle = document.getElementById('navToggle');
const navList = document.getElementById('navList');

// sur l'accueil le header reste transparent tant qu'on est en haut de la page
function majHeader() {
  const enHaut = window.scrollY < 40;
  if (document.querySelector('.hero') && enHaut) {
    header.classList.remove('scrolled');
  } else {
    header.classList.add('scrolled');
  }
}
majHeader();
window.addEventListener('scroll', majHeader);

// menu mobile
toggle.addEventListener('click', () => navList.classList.toggle('open'));

// menu Formulaire (le menu du wiki n'en a pas)
const dropdown = document.querySelector('.nav-dropdown');

if (dropdown) {
  const dropdownBtn = dropdown.querySelector('button');

  function ouvrirMenu(ouvert) {
    dropdown.classList.toggle('open', ouvert);
    dropdownBtn.setAttribute('aria-expanded', ouvert);
  }

  dropdownBtn.addEventListener('click', () => ouvrirMenu(!dropdown.classList.contains('open')));

  document.addEventListener('click', (e) => {
    if (!dropdown.contains(e.target)) ouvrirMenu(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') ouvrirMenu(false);
  });
}

// message après l'envoi d'un formulaire (envoyer.php renvoie ?envoi=...)
const statut = document.getElementById('formStatus');
const envoi = new URLSearchParams(location.search).get('envoi');
const messages = {
  ok: 'Merci, tes réponses ont bien été envoyées !',
  invalide: 'Il manque des réponses obligatoires, vérifie le formulaire.',
  erreur: "L'envoi n'a pas marché, réessaie un peu plus tard."
};

// typeof : ?envoi=constructor ou toString tomberait sinon sur une fonction cachée de l'objet
if (statut && typeof messages[envoi] === 'string') {
  statut.textContent = messages[envoi];
  if (envoi !== 'ok') statut.classList.add('erreur');
  statut.hidden = false;
}

// brouillon : les réponses sont gardées dans l'onglet tant que l'envoi n'a pas réussi,
// pour ne rien perdre si envoyer.php renvoie une erreur.
// try/catch : le stockage peut être bloqué (navigation privée, cookies désactivés)
const formulaire = document.querySelector('form.formulaire');
const cleBrouillon = 'brouillon:' + location.pathname;
const pasGarder = ['piege', 'consentement']; // le consentement doit être redonné à chaque envoi

if (formulaire) {
  if (envoi === 'ok') {
    try { sessionStorage.removeItem(cleBrouillon); } catch (e) {}
  } else {
    let brouillon = {};
    try { brouillon = JSON.parse(sessionStorage.getItem(cleBrouillon)) || {}; } catch (e) {}
    for (const champ of formulaire.elements) {
      if (!champ.name || pasGarder.includes(champ.name) || typeof brouillon[champ.name] !== 'string') continue;
      if (champ.type === 'radio') champ.checked = champ.value === brouillon[champ.name];
      else champ.value = brouillon[champ.name];
    }
  }

  formulaire.addEventListener('input', () => {
    const brouillon = {};
    for (const [nom, valeur] of new FormData(formulaire)) {
      if (!pasGarder.includes(nom)) brouillon[nom] = valeur;
    }
    try { sessionStorage.setItem(cleBrouillon, JSON.stringify(brouillon)); } catch (e) {}
  });
}
