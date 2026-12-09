document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('newRecipeForm');
  const params = new URLSearchParams(window.location.search);
  const isNewDish = params.get('mode') === 'new';
  const parentDishId = params.get('dish') || 'chicken-adobo';

  const heading = document.querySelector('.form-header h2');
  const subtitle = document.querySelector('.form-header .subtitle');
  const backBtn = document.querySelector('.back-btn');
  const cancelBtn = document.querySelector('.cancel-btn');

  if (isNewDish) {
    if (heading) heading.textContent = 'Add a New Pinoy Dish';
    if (subtitle) subtitle.textContent = 'Publish a new Filipino dish to the Subo Pinoy home page.';
    if (backBtn) backBtn.href = 'homepage.html';
    if (cancelBtn) cancelBtn.href = 'homepage.html';
  } else {
    const returnUrl = `../info_page.html?id=${encodeURIComponent(parentDishId)}`;
    if (heading) heading.textContent = 'Add Your Recipe Version';
    if (subtitle) subtitle.textContent = 'Share your own twist or family version of this dish.';
    if (backBtn) backBtn.href = returnUrl;
    if (cancelBtn) cancelBtn.href = returnUrl;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('dishName').value.trim();
    const difficulty = document.getElementById('difficulty').value;
    const time = document.getElementById('cookTime').value.trim();
    const category = document.getElementById('category').value;
    const author = document.getElementById('authorName').value.trim() || 'Community Chef';
    const defaultImage =
      'https://res.cloudinary.com/jerrick/image/upload/d_642250b563292b35f27461a7.png,f_jpg,fl_progressive,q_auto,w_1024/64805aa4ab39d1001d4bb832.jpg';

    const ingredients = document
      .getElementById('ingredients')
      .value.split('\n')
      .map((item) => item.trim())
      .filter((item) => item !== '');

    const steps = document
      .getElementById('instructions')
      .value.split('\n')
      .map((step) => step.trim())
      .filter((step) => step !== '');

    if (isNewDish) {
      const newDishId = `dish-${Date.now()}`;
      const newDish = {
        id: newDishId,
        name,
        difficulty,
        time,
        category,
        author,
        image: defaultImage,
        ingredients,
        steps: steps.map((text, idx) => ({
          title: `Step ${idx + 1}`,
          paragraphs: [text]
        }))
      };

      const savedDishes = JSON.parse(localStorage.getItem('suboCustomDishes')) || [];
      savedDishes.unshift(newDish);
      localStorage.setItem('suboCustomDishes', JSON.stringify(savedDishes));

      alert(`"${name}" has been added to Subo Pinoy!`);
      window.location.href = `infopage.html?id=${encodeURIComponent(newDishId)}`;
    } else {
      const newVersionId = `ver-${Date.now()}`;
      const newVersion = {
        id: newVersionId,
        dishId: parentDishId,
        name,
        difficulty,
        time,
        author,
        ingredients,
        steps
      };

      const savedVersions = JSON.parse(localStorage.getItem('suboCustomVersions')) || [];
      savedVersions.unshift(newVersion);
      localStorage.setItem('suboCustomVersions', JSON.stringify(savedVersions));

      alert(`Your "${name}" recipe version has been added!`);
      window.location.href = `infopage.html?id=${encodeURIComponent(parentDishId)}&version=${encodeURIComponent(newVersionId)}`;
    }
// =========================================================================
// ADDED BY DAVID: Fix Back/Cancel URL (infopage.html), Strip Pasted Bullets,
// and Support Edit Version Mode 
// =========================================================================
document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const isNewDish = params.get('mode') === 'new';
  const parentDishId = params.get('dish') || 'chicken-adobo';
  const editVersionId = params.get('editVersion');

  const form = document.getElementById('newRecipeForm');
  const backBtn = document.querySelector('.back-btn');
  const cancelBtn = document.querySelector('.cancel-btn');
  const ingredientsBox = document.getElementById('ingredients');

  // Fix Back and Cancel links so they always load the correct dish on infopage.html
  if (!isNewDish) {
    const fixedReturnUrl = `infopage.html?id=${encodeURIComponent(parentDishId)}`;
    if (backBtn) backBtn.href = fixedReturnUrl;
    if (cancelBtn) cancelBtn.href = fixedReturnUrl;
  }

  // Strip pasted bullet symbols (•, -, *, ·) automatically on paste or blur
  function cleanPastedIngredients() {
    if (!ingredientsBox) return;
    ingredientsBox.value = ingredientsBox.value
      .split('\n')
      .map((line) => line.replace(/^[\s•\-\*·▪◦]+/, '').trim())
      .join('\n');
  }
  if (ingredientsBox) {
    ingredientsBox.addEventListener('paste', () => setTimeout(cleanPastedIngredients, 0));
    ingredientsBox.addEventListener('blur', cleanPastedIngredients);
  }

  if (!editVersionId || !form) return;

  const savedVersions = JSON.parse(localStorage.getItem('suboCustomVersions')) || [];
  const versionToEdit = savedVersions.find((v) => v.id === editVersionId);
  if (!versionToEdit) return;

  const heading = document.querySelector('.form-header h2');
  const subtitle = document.querySelector('.form-header .subtitle');
  const submitBtn = document.querySelector('.submit-btn');

  if (heading) heading.textContent = 'Edit Your Recipe Version';
  if (subtitle) subtitle.textContent = 'Update your ingredients, steps, or cooking time.';
  if (submitBtn) submitBtn.textContent = 'Save Changes';

  document.getElementById('dishName').value = versionToEdit.name;
  document.getElementById('difficulty').value = versionToEdit.difficulty;
  document.getElementById('cookTime').value = versionToEdit.time;
  document.getElementById('authorName').value = versionToEdit.author;
  document.getElementById('ingredients').value = versionToEdit.ingredients.join('\n');
  document.getElementById('instructions').value = versionToEdit.steps.join('\n');

  form.addEventListener(
    'submit',
    (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      cleanPastedIngredients();

      const name = document.getElementById('dishName').value.trim();
      const difficulty = document.getElementById('difficulty').value;
      const time = document.getElementById('cookTime').value.trim();
      const author = document.getElementById('authorName').value.trim() || 'Community Chef';

      const ingredients = document
        .getElementById('ingredients')
        .value.split('\n')
        .map((item) => item.replace(/^[\s•\-\*·▪◦]+/, '').trim())
        .filter((item) => item !== '');

      const steps = document
        .getElementById('instructions')
        .value.split('\n')
        .map((step) => step.trim())
        .filter((step) => step !== '');

      const index = savedVersions.findIndex((v) => v.id === editVersionId);
      if (index !== -1) {
        savedVersions[index] = {
          ...savedVersions[index],
          name,
          difficulty,
          time,
          author,
          ingredients,
          steps
        };
        localStorage.setItem('suboCustomVersions', JSON.stringify(savedVersions));
      }

      alert(`"${name}" has been updated!`);
      window.location.href = `infopage.html?id=${encodeURIComponent(parentDishId)}&version=${encodeURIComponent(editVersionId)}`;
    },
    true
  );
});
});
