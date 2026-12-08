document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const currentRecipeId = params.get('id') || 'chicken-adobo';
  const selectedVersionId = params.get('version') || 'original';

  // 1. Load Dish (built-in from RECIPES_DATA or user-added from suboCustomDishes)
  const userDishes = JSON.parse(localStorage.getItem('suboCustomDishes')) || [];
  const baseDish =
    (typeof RECIPES_DATA !== 'undefined' && RECIPES_DATA[currentRecipeId]) ||
    userDishes.find((d) => d.id === currentRecipeId) ||
    RECIPES_DATA['chicken-adobo'];

  // Point "+ Add own recipe" to attach variations specifically to THIS dish
  addOwnRecipeLink.href = `ownRecipe.html?dish=${encodeURIComponent(baseDish.id)}`;
  if (addOwnRecipeLink) {
    addOwnRecipeLink.href = `addRecipe/ownRecipe.html?dish=${encodeURIComponent(baseDish.id)}`;
  }

  // ================= 2. FAVORITES (LOCALSTORAGE) =================
  const favBtn = document.getElementById('favBtn');
  if (favBtn) {
    const getFavorites = () => JSON.parse(localStorage.getItem('suboFavorites')) || [];
    const saveFavorites = (list) => localStorage.setItem('suboFavorites', JSON.stringify(list));

    function updateHeartUI() {
      const favorites = getFavorites();
      const isFav = favorites.includes(baseDish.id);
      favBtn.innerHTML = isFav ? '&#9829;' : '&#9825;';
      favBtn.style.color = isFav ? '#e02828' : '#1a1a1a';
    }

    favBtn.addEventListener('click', () => {
      let favorites = getFavorites();
      if (favorites.includes(baseDish.id)) {
        favorites = favorites.filter((id) => id !== baseDish.id);
      } else {
        favorites.push(baseDish.id);
      }
      saveFavorites(favorites);
      updateHeartUI();
    });

    updateHeartUI();
  }

  // ================= 3. RECIPE VERSIONS (ORIGINAL + USER VARIATIONS) =================
  const choicesContainer = document.getElementById('versionChoicesList');
  const titleEl = document.querySelector('.dish-title');
  const photoEl = document.querySelector('.dish-photo');
  const metaItems = document.querySelectorAll('.meta-item');
  const ingredientsEl = document.querySelector('.ingredients-list');
  const stepsGridEl = document.querySelector('.steps-grid');

  const allSavedVersions = JSON.parse(localStorage.getItem('suboCustomVersions')) || [];
  const dishVariations = allSavedVersions.filter((v) => v.dishId === baseDish.id);

  const originalVersion = {
    id: 'original',
    name: baseDish.name,
    author: baseDish.author || 'Subo Pinoy Original',
    difficulty: baseDish.difficulty,
    time: baseDish.time,
    image: baseDish.image,
    ingredients: baseDish.ingredients,
    steps: baseDish.steps,
    isStructuredSteps: true
  };

  const allVersions = [originalVersion, ...dishVariations];

  function displayRecipeVersion(version, activeBtn) {
    document.title = `Subo Pinoy - ${version.name}`;
    if (titleEl) titleEl.textContent = version.name;
    if (photoEl && version.image) {
      photoEl.src = version.image;
      photoEl.alt = version.name;
    }
    if (metaItems[0]) metaItems[0].innerHTML = `<span class="meta-icon">&#127858;</span> ${version.difficulty}`;
    if (metaItems[1]) metaItems[1].innerHTML = `<span class="meta-icon">&#128339;</span> ${version.time}`;

    if (ingredientsEl) {
      ingredientsEl.innerHTML = '';
      version.ingredients.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        ingredientsEl.appendChild(li);
      });
    }

    if (stepsGridEl) {
      stepsGridEl.innerHTML = '';
      version.steps.forEach((step, idx) => {
        const card = document.createElement('div');
        card.className = 'step-card';

        if (version.isStructuredSteps && typeof step === 'object') {
          const h4 = document.createElement('h4');
          h4.textContent = step.title;
          card.appendChild(h4);
          step.paragraphs.forEach((text) => {
            const p = document.createElement('p');
            p.textContent = text;
            card.appendChild(p);
          });
        } else {
          const h4 = document.createElement('h4');
          h4.textContent = `Step ${idx + 1}`;
          const p = document.createElement('p');
          p.textContent = step;
          card.appendChild(h4);
          card.appendChild(p);
        }

        stepsGridEl.appendChild(card);
      });
    }

    document.querySelectorAll('.version-choice-btn').forEach((b) => b.classList.remove('active'));
    if (activeBtn) activeBtn.classList.add('active');
  }

  if (choicesContainer) {
    choicesContainer.innerHTML = '';
    allVersions.forEach((version) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'version-choice-btn';

      const titleSpan = document.createElement('span');
      titleSpan.className = 'choice-title';
      titleSpan.textContent = version.name;

      const authorSpan = document.createElement('span');
      authorSpan.className = 'choice-author';
      authorSpan.textContent = `by ${version.author}`;

      btn.appendChild(titleSpan);
      btn.appendChild(authorSpan);

      btn.addEventListener('click', () => displayRecipeVersion(version, btn));
      choicesContainer.appendChild(btn);

      if (version.id === selectedVersionId) {
        displayRecipeVersion(version, btn);
      }
    });

    // Fallback to Original if selectedVersionId wasn't found
    if (!choicesContainer.querySelector('.version-choice-btn.active') && choicesContainer.firstChild) {
      displayRecipeVersion(originalVersion, choicesContainer.firstChild);
    }
  }

  // ================= 4. GUEST COMMENTS & REVIEWS =================
  const commentForm = document.getElementById('commentForm');
  const commentsList = document.getElementById('commentsList');
  const addReviewBtn = document.getElementById('addReviewBtn');
  const commenterNameInput = document.getElementById('commenterName');

  if (commentForm && commentsList) {
    const storageKey = `suboComments_${baseDish.id}`;

    const defaultComments = [
      {
        author: 'Maria S.',
        rating: 5,
        date: '2 days ago',
        text: 'Followed this recipe for family lunch and everyone asked for seconds!'
      }
    ];

    const getComments = () => {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : defaultComments;
    };

    const saveComments = (list) => {
      localStorage.setItem(storageKey, JSON.stringify(list));
    };

    function renderComments() {
      const comments = getComments();
      commentsList.innerHTML = '';

      comments.forEach((c) => {
        const stars = '&#9733;'.repeat(c.rating) + '&#9734;'.repeat(5 - c.rating);
        const card = document.createElement('div');
        card.className = 'comment-card';
        card.innerHTML = `
          <div class="comment-header">
            <span class="comment-author"></span>
            <div class="comment-meta">
              <span class="comment-stars">${stars}</span>
              <span>${c.date}</span>
            </div>
          </div>
          <p class="comment-body"></p>
        `;
        card.querySelector('.comment-author').textContent = c.author;
        card.querySelector('.comment-body').textContent = c.text;
        commentsList.appendChild(card);
      });
    }

    commentForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const author = commenterNameInput.value.trim() || 'Anonymous';
      const rating = parseInt(document.getElementById('commentRating').value, 10);
      const text = document.getElementById('commentText').value.trim();

      if (!text) return;

      const today = new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });

      const updatedComments = getComments();
      updatedComments.unshift({ author, rating, date: today, text });
      saveComments(updatedComments);

      commentForm.reset();
      renderComments();
    });

    if (addReviewBtn) {
      addReviewBtn.addEventListener('click', () => {
        document.getElementById('commentsSection').scrollIntoView({ behavior: 'smooth' });
        commenterNameInput.focus();
      });
    }

    renderComments();
  }
});