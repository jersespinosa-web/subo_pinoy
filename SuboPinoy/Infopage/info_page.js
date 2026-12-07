document.addEventListener('DOMContentLoaded', () => {
  // Get current recipe ID from URL (defaults to 'chicken-adobo')
  const params = new URLSearchParams(window.location.search);
  const currentRecipeId = params.get('id') || 'chicken-adobo';

  // ================= 1. FAVORITES (LOCALSTORAGE) =================
  const favBtn = document.getElementById('favBtn');

  if (favBtn) {
    const getFavorites = () => JSON.parse(localStorage.getItem('suboFavorites')) || [];
    const saveFavorites = (list) => localStorage.setItem('suboFavorites', JSON.stringify(list));

    function updateHeartUI() {
      const favorites = getFavorites();
      const isFav = favorites.includes(currentRecipeId);
      favBtn.innerHTML = isFav ? '&#9829;' : '&#9825;'; // ♥ vs ♡
      favBtn.style.color = isFav ? '#e02828' : '#1a1a1a';
      favBtn.classList.toggle('favorited', isFav);
    }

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
  }

  // ================= 2. GUEST COMMENTS & REVIEWS =================
  const commentForm = document.getElementById('commentForm');
  const commentsList = document.getElementById('commentsList');
  const addReviewBtn = document.getElementById('addReviewBtn');
  const commenterNameInput = document.getElementById('commenterName');

  if (commentForm && commentsList) {
    const storageKey = `suboComments_${currentRecipeId}`;

    const defaultComments = [
      {
        author: 'Maria S.',
        rating: 5,
        date: '2 days ago',
        text: 'Marinating it overnight made the meat super tender and flavorful!'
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