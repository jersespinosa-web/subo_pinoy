document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const currentRecipeId = params.get('id') || params.get('dish') || 'chicken-adobo';
  const selectedVersionId = params.get('version') || 'original';

  // 1. Load Dish (built-in from RECIPES_DATA in sharedjava.js or user-added from suboCustomDishes)
  const userDishes = JSON.parse(localStorage.getItem('suboCustomDishes')) || [];
  const customDish = userDishes.find((d) => d.id === currentRecipeId);
  const builtInRecipes = typeof RECIPES_DATA !== 'undefined' ? RECIPES_DATA : {};
  const baseDish =
    builtInRecipes[currentRecipeId] ||
    customDish ||
    builtInRecipes['chicken-adobo'];

  if (!baseDish) return;

  // Point "+ Add own recipe" to attach variations specifically to THIS dish
  const addOwnRecipeLink =
    document.getElementById('addOwnRecipeLink') || document.querySelector('.add-recipe-btn');
  if (addOwnRecipeLink) {
    addOwnRecipeLink.href = `ownRecipe.html?dish=${encodeURIComponent(baseDish.id)}`;
  }

  // ================= 2. FAVORITES (LOCALSTORAGE) =================
  const favBtn = document.getElementById('favBtn');
  if (favBtn) {
    const getFavorites = () => JSON.parse(localStorage.getItem('suboFavorites')) || [];
    const saveFavorites = (list) => localStorage.setItem('suboFavorites', JSON.stringify(list));

    function updateHeartUI() {
      const favorites = getFavorites();
      const isFav = favorites.includes(baseDish.id);
      favBtn.innerHTML = isFav ? '♥' : '♡';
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
    if (metaItems[0]) metaItems[0].innerHTML = `<span class="meta-icon">🍲</span> ${version.difficulty}`;
    if (metaItems[1]) metaItems[1].innerHTML = `<span class="meta-icon">🕓</span> ${version.time}`;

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

    if (!choicesContainer.querySelector('.version-choice-btn.active') && choicesContainer.firstChild) {
      displayRecipeVersion(originalVersion, choicesContainer.firstChild);
    }
  }

  // ================= 4. GUEST COMMENTS & DYNAMIC STAR RATING =================
  const commentForm = document.getElementById('commentForm');
  const commentsList = document.getElementById('commentsList');
  const addReviewBtn = document.getElementById('addReviewBtn');
  const commenterNameInput = document.getElementById('commenterName');

  const starsEl = document.querySelector('.reviews-box .stars');
  const ratingSummaryEl = document.querySelector('.reviews-box .rating-row span:first-child');

  if (commentForm && commentsList) {
    const storageKey = `suboComments_${baseDish.id}`;

    const getComments = () => {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    };

    const saveComments = (list) => {
      localStorage.setItem(storageKey, JSON.stringify(list));
    };

    function updateRatingSummary(comments) {
      if (!starsEl || !ratingSummaryEl) return;

      if (comments.length === 0) {
        starsEl.setAttribute('aria-label', 'No ratings yet');
        starsEl.innerHTML = '☆☆☆☆☆';
        ratingSummaryEl.innerHTML = '<span class="review-count">No reviews yet</span>';
        return;
      }

      const totalStars = comments.reduce((sum, c) => sum + Number(c.rating || 0), 0);
      const avgRating = totalStars / comments.length;
      const roundedStars = Math.round(avgRating);

      starsEl.setAttribute('aria-label', `${avgRating.toFixed(1)} out of 5 stars`);
      starsEl.innerHTML =
        '★'.repeat(roundedStars) + '☆'.repeat(5 - roundedStars);

      ratingSummaryEl.innerHTML = `<strong>${avgRating.toFixed(1)}</strong> <span class="review-count">(${comments.length})</span>`;
    }

    function renderComments() {
      const comments = getComments();
      updateRatingSummary(comments);
      commentsList.innerHTML = '';

      if (comments.length === 0) {
        commentsList.innerHTML =
          '<p style="color:#666; font-size:14px;">No reviews yet. Be the first to rate and review this dish!</p>';
        return;
      }

      comments.forEach((c) => {
        const stars = '★'.repeat(c.rating) + '☆'.repeat(5 - c.rating);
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

// =========================================================================
// ADDED BY DAVID: Bullet Cleanup + Full CRUD Controls (Dishes, Versions, Reviews)
// =========================================================================
document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const currentRecipeId = params.get('id') || params.get('dish') || 'chicken-adobo';

  const userDishes = JSON.parse(localStorage.getItem('suboCustomDishes')) || [];
  const customDish = userDishes.find((d) => d.id === currentRecipeId);
  const builtInRecipes = typeof RECIPES_DATA !== 'undefined' ? RECIPES_DATA : {};
  const baseDish =
    builtInRecipes[currentRecipeId] ||
    customDish ||
    builtInRecipes['chicken-adobo'];

  if (!baseDish) return;

  // 1. Strip pasted leading bullet points from rendered ingredients list
  const ingredientsEl = document.querySelector('.ingredients-list');
  function cleanRenderedBullets() {
    if (!ingredientsEl) return;
    ingredientsEl.querySelectorAll('li').forEach((li) => {
      li.textContent = li.textContent.replace(/^[\s•·▪▫◦‣⁃\-*]+/, '').trim();
    });
  }
  cleanRenderedBullets();
  if (ingredientsEl) {
    new MutationObserver(cleanRenderedBullets).observe(ingredientsEl, { childList: true });
  }

  // 2. Add Edit & Delete buttons for user-created dishes
  const metaList = document.querySelector('.meta-list');
  if (customDish && metaList) {
    const dishActions = document.createElement('div');
    dishActions.style.cssText = 'display:flex;gap:8px;margin-top:4px;flex-wrap:wrap;';

    const editDishLink = document.createElement('a');
    editDishLink.href = `ownDish.html?edit=${encodeURIComponent(baseDish.id)}`;
    editDishLink.textContent = 'Edit Dish';
    editDishLink.style.cssText =
      'padding:5px 12px;border-radius:999px;background:#ece5de;color:#1a1a1a;font-size:12px;font-weight:700;text-decoration:none;';

    const deleteDishBtn = document.createElement('button');
    deleteDishBtn.type = 'button';
    deleteDishBtn.textContent = 'Delete Dish';
    deleteDishBtn.style.cssText =
      'padding:5px 12px;border-radius:999px;border:none;background:#1a1a1a;color:#fff;font-size:12px;font-weight:700;cursor:pointer;';

    deleteDishBtn.addEventListener('click', () => {
      if (!confirm(`Delete "${baseDish.name}" from Subo Pinoy?`)) return;

      const updatedDishes = userDishes.filter((d) => d.id !== baseDish.id);
      localStorage.setItem('suboCustomDishes', JSON.stringify(updatedDishes));

      const favs = (JSON.parse(localStorage.getItem('suboFavorites')) || []).filter(
        (id) => id !== baseDish.id
      );
      localStorage.setItem('suboFavorites', JSON.stringify(favs));

      const versions = (JSON.parse(localStorage.getItem('suboCustomVersions')) || []).filter(
        (v) => v.dishId !== baseDish.id
      );
      localStorage.setItem('suboCustomVersions', JSON.stringify(versions));

      localStorage.removeItem(`suboComments_${baseDish.id}`);
      window.location.href = 'homepage.html';
    });

    dishActions.appendChild(editDishLink);
    dishActions.appendChild(deleteDishBtn);
    metaList.appendChild(dishActions);
  }

  // 3. Add Edit & Delete controls whenever a custom recipe version tab is active
  const choicesContainer = document.getElementById('versionChoicesList');
  function syncVersionManageButtons() {
    const oldBar = document.getElementById('versionManageBar');
    if (oldBar) oldBar.remove();
    if (!choicesContainer) return;

    const buttons = Array.from(choicesContainer.querySelectorAll('.version-choice-btn'));
    const activeIndex = buttons.findIndex((b) => b.classList.contains('active'));
    if (activeIndex <= 0) return;

    const allSavedVersions = JSON.parse(localStorage.getItem('suboCustomVersions')) || [];
    const dishVariations = allSavedVersions.filter((v) => v.dishId === baseDish.id);
    const activeVersion = dishVariations[activeIndex - 1];
    if (!activeVersion) return;

    const manageBar = document.createElement('div');
    manageBar.id = 'versionManageBar';
    manageBar.style.cssText = 'display:flex;gap:8px;margin-top:8px;';

    const editVerLink = document.createElement('a');
    editVerLink.href = `ownRecipe.html?dish=${encodeURIComponent(baseDish.id)}&editVersion=${encodeURIComponent(activeVersion.id)}`;
    editVerLink.textContent = 'Edit Version';
    editVerLink.style.cssText =
      'padding:5px 12px;border-radius:999px;background:#ece5de;color:#1a1a1a;font-size:12px;font-weight:700;text-decoration:none;';

    const delVerBtn = document.createElement('button');
    delVerBtn.type = 'button';
    delVerBtn.textContent = 'Delete Version';
    delVerBtn.style.cssText =
      'padding:5px 12px;border-radius:999px;border:none;background:#1a1a1a;color:#fff;font-size:12px;font-weight:700;cursor:pointer;';

    delVerBtn.addEventListener('click', () => {
      if (!confirm(`Delete "${activeVersion.name}"?`)) return;
      const remaining = allSavedVersions.filter((v) => v.id !== activeVersion.id);
      localStorage.setItem('suboCustomVersions', JSON.stringify(remaining));
      window.location.href = `infopage.html?id=${encodeURIComponent(baseDish.id)}`;
    });

    manageBar.appendChild(editVerLink);
    manageBar.appendChild(delVerBtn);
    choicesContainer.parentElement.appendChild(manageBar);
  }

  if (choicesContainer) {
    syncVersionManageButtons();
    choicesContainer.addEventListener('click', () => {
      setTimeout(syncVersionManageButtons, 0);
    });
  }

  // 4. Attach Edit & Delete buttons to every comment card & keep top star summary synced
  const commentsList = document.getElementById('commentsList');
  const storageKey = `suboComments_${baseDish.id}`;

  function refreshTopStars() {
    const comments = JSON.parse(localStorage.getItem(storageKey)) || [];
    const starsEl = document.querySelector('.reviews-box .stars');
    const ratingSummaryEl = document.querySelector('.reviews-box .rating-row span:first-child');
    if (!starsEl || !ratingSummaryEl) return;

    if (comments.length === 0) {
      starsEl.innerHTML = '☆☆☆☆☆';
      ratingSummaryEl.innerHTML = '<span class="review-count">No reviews yet</span>';
      return;
    }

    const total = comments.reduce((sum, c) => sum + Number(c.rating || 0), 0);
    const avg = total / comments.length;
    const rounded = Math.round(avg);
    starsEl.innerHTML = '★'.repeat(rounded) + '☆'.repeat(5 - rounded);
    ratingSummaryEl.innerHTML = `<strong>${avg.toFixed(1)}</strong> <span class="review-count">(${comments.length})</span>`;
  }

  function attachCommentCrudButtons() {
    if (!commentsList) return;
    const cards = commentsList.querySelectorAll('.comment-card');
    cards.forEach((card, index) => {
      const meta = card.querySelector('.comment-meta');
      if (!meta || meta.querySelector('.edit-comment-btn')) return;

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'edit-comment-btn';
      editBtn.textContent = 'Edit';
      editBtn.style.cssText =
        'margin-left:10px;background:none;border:none;color:#1e62d0;font-weight:700;cursor:pointer;font-size:12px;';

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'del-comment-btn';
      delBtn.textContent = 'Delete';
      delBtn.style.cssText =
        'margin-left:6px;background:none;border:none;color:#e02828;font-weight:700;cursor:pointer;font-size:12px;';

      editBtn.addEventListener('click', () => {
        const list = JSON.parse(localStorage.getItem(storageKey)) || [];
        if (!list[index]) return;

        const updatedText = prompt('Edit your review comment:', list[index].text);
        if (updatedText === null || updatedText.trim() === '') return;

        const updatedRatingInput = prompt(
          'Edit your star rating (1 to 5):',
          String(list[index].rating || 5)
        );
        const parsedRating = parseInt(updatedRatingInput, 10);
        if (parsedRating >= 1 && parsedRating <= 5) {
          list[index].rating = parsedRating;
        }

        list[index].text = updatedText.trim();
        localStorage.setItem(storageKey, JSON.stringify(list));

        card.querySelector('.comment-body').textContent = list[index].text;
        const starsSpan = card.querySelector('.comment-stars');
        if (starsSpan) {
          starsSpan.innerHTML =
            '★'.repeat(list[index].rating) + '☆'.repeat(5 - list[index].rating);
        }
        refreshTopStars();
      });

      delBtn.addEventListener('click', () => {
        if (!confirm('Delete this review?')) return;
        const list = JSON.parse(localStorage.getItem(storageKey)) || [];
        list.splice(index, 1);
        localStorage.setItem(storageKey, JSON.stringify(list));
        card.remove();
        refreshTopStars();
        if (list.length === 0) {
          commentsList.innerHTML =
            '<p style="color:#666; font-size:14px;">No reviews yet. Be the first to rate and review this dish!</p>';
        }
      });

      meta.appendChild(editBtn);
      meta.appendChild(delBtn);
    });
  }

  if (commentsList) {
    attachCommentCrudButtons();
    new MutationObserver(attachCommentCrudButtons).observe(commentsList, { childList: true });
  }
});