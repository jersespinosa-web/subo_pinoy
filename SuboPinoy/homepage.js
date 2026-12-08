document.addEventListener('DOMContentLoaded', () => {
  const recipeGrid = document.getElementById('recipeGrid');
  const searchInput = document.getElementById('searchInput');
  const categoryBtns = document.querySelectorAll('button.category-btn');

  let activeCategory = '';
  let searchQuery = '';

  function getAllDishes() {
    const builtInDishes = typeof RECIPES_DATA !== 'undefined' ? Object.values(RECIPES_DATA) : [];
    const customDishes = JSON.parse(localStorage.getItem('suboCustomDishes')) || [];
    return [...customDishes, ...builtInDishes];
  }

  function getFavorites() {
    return JSON.parse(localStorage.getItem('suboFavorites')) || [];
  }

  function renderCards() {
    const allDishes = getAllDishes();
    const favorites = getFavorites();

    const filtered = allDishes.filter((dish) => {
      const matchesSearch = dish.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFilter =
        !activeCategory ||
        (activeCategory === 'favorites'
          ? favorites.includes(dish.id)
          : dish.category === activeCategory);
      return matchesSearch && matchesFilter;
    });

    recipeGrid.innerHTML = '';

    if (filtered.length === 0) {
      recipeGrid.innerHTML = `<p class="empty-state">${
        activeCategory === 'favorites'
          ? 'No favorite dishes yet! Open any dish and tap the heart icon to save it here.'
          : 'No matching Pinoy recipes found.'
      }</p>`;
      return;
    }

    filtered.forEach((dish) => {
      const isFav = favorites.includes(dish.id);
      const dishUrl = `infopage.html?id=${encodeURIComponent(dish.id)}`;

      const card = document.createElement('article');
      card.className = 'recipe-card';
      card.style.cursor = 'pointer';

      card.innerHTML = `
        <div class="card-img-wrap">
          <img src="${dish.image}" alt="${dish.name}" class="card-img" />
          ${isFav ? '<span class="card-fav-badge" title="Favorited">&#9829;</span>' : ''}
        </div>
        <h2 class="card-title"></h2>
        <div class="card-footer">
          <div class="card-meta">
            <span><i class="fa-solid fa-fire-burner" style="color:#e02828;"></i> ${dish.difficulty}</span>
            <span><i class="fa-regular fa-clock" style="color:#e02828;"></i> ${dish.time}</span>
          </div>
          <a href="${dishUrl}" class="card-go-btn" title="View ${dish.name}">
            <i class="fa-solid fa-arrow-right"></i>
          </a>
        </div>
      `;

      card.querySelector('.card-title').textContent = dish.name;

      // Allow clicking anywhere on the card to open infopage.html
      card.addEventListener('click', () => {
        window.location.href = dishUrl;
      });

      recipeGrid.appendChild(card);
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim();
      renderCards();
    });
  }

  categoryBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosen = btn.dataset.category;
      if (activeCategory === chosen) {
        activeCategory = '';
        btn.classList.remove('active');
      } else {
        categoryBtns.forEach((b) => b.classList.remove('active'));
        activeCategory = chosen;
        btn.classList.add('active');
      }
      renderCards();
    });
  });

  renderCards();
});
