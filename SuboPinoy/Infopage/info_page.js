document.addEventListener('DOMContentLoaded', () => {
  const favBtn = document.getElementById('favBtn');
  const addRecipeBtn = document.getElementById('addRecipeBtn');
  const addReviewBtn = document.getElementById('addReviewBtn');

  // Toggle favorite heart
  favBtn.addEventListener('click', () => {
    favBtn.classList.toggle('liked');
    favBtn.innerHTML = favBtn.classList.contains('liked') ? '&#9829;' : '&#9825;';
  });

  // Placeholder action for "+ Add own recipe"
  addRecipeBtn.addEventListener('click', () => {
    alert('Opening "Add Your Own Adobo Variation" form!');
  });

  // Placeholder action for "Add own review"
  addReviewBtn.addEventListener('click', () => {
    const rating = prompt('Rate this Chicken Adobo recipe (1 to 5 stars):');
    if (rating) {
      alert(`Thank you for rating Chicken Adobo ${rating}/5 stars!`);
    }
  });
});

document.addEventListener('DOMContentLoaded', () => {
  const favBtn = document.getElementById('favBtn');
  if (!favBtn) return;

  // Get current recipe ID from URL (e.g., info_page.html?id=chicken-adobo)
  const params = new URLSearchParams(window.location.search);
  const currentRecipeId = params.get('id') || 'chicken-adobo';

  // Helper to read/write favorites list in localStorage
  const getFavorites = () => JSON.parse(localStorage.getItem('suboFavorites')) || [];
  const saveFavorites = (list) => localStorage.setItem('suboFavorites', JSON.stringify(list));

  // Set initial heart appearance on page load
  function updateHeartUI() {
    const favorites = getFavorites();
    const isFav = favorites.includes(currentRecipeId);
    favBtn.innerHTML = isFav ? '&#9829;' : '&#9825;'; // ♥ vs ♡
    favBtn.style.color = isFav ? '#e02828' : '#1a1a1a';
    favBtn.classList.toggle('favorited', isFav);
  }

  // Toggle favorite on click
  favBtn.addEventListener('click', () => {
    let favorites = getFavorites();
    if (favorites.includes(currentRecipeId)) {
      favorites = favorites.filter((id) => id !== currentRecipeId);
    } else {
      favorites.push(currentRecipeId);
    }
    saveFavorites(favorites);
    updateHeartUI();
  });

  updateHeartUI();
});