const dropdown = document.getElementById('guidesDropdown');
const toggleBtn = dropdown.querySelector('.dropdown-toggle');

// Ouvrir / fermer au clic
toggleBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const isOpen = dropdown.classList.toggle('open');
  toggleBtn.setAttribute('aria-expanded', String(isOpen));
});

// Fermer si on clique ailleurs sur la page
document.addEventListener('click', (e) => {
  if (!dropdown.contains(e.target)) {
    dropdown.classList.remove('open');
    toggleBtn.setAttribute('aria-expanded', 'false');
  }
});

// Fermer avec la touche Échap
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    dropdown.classList.remove('open');
    toggleBtn.setAttribute('aria-expanded', 'false');
  }
});
