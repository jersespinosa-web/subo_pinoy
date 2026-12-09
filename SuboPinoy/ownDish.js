document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('newDishForm');

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('dishName').value.trim();
    const difficulty = document.getElementById('difficulty').value;
    const time = document.getElementById('cookTime').value.trim();
    const category = document.getElementById('category').value;
    const author = document.getElementById('authorName').value.trim() || 'Community Chef';

    // Default Filipino platter photo since Photo URL input was removed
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

    const newDish = {
      id: `dish-${Date.now()}`,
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

    alert(`"${name}" has been published to Subo Pinoy!`);
    window.location.href = 'homepage.html';
  });
});

// =========================================================================
// ADDED BY DAVID: Optional Auto-Classify + Bullet Cleanup + Edit Dish Mode
// below existing ownDish.js code without modifying original lines.
// =========================================================================
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('newDishForm');
  const categorySelect = document.getElementById('category');
  const params = new URLSearchParams(window.location.search);
  const editDishId = params.get('edit');
  if (!form || !categorySelect) return;

  // 1. Add "Auto-Detect" as the default first option so category selection is optional
  if (!categorySelect.querySelector('option[value="auto"]')) {
    const autoOpt = document.createElement('option');
    autoOpt.value = 'auto';
    autoOpt.textContent = 'Auto-Detect from Dish Name & Ingredients (Optional)';
    categorySelect.insertBefore(autoOpt, categorySelect.firstChild);
    categorySelect.value = 'auto';
  }

  // 2. Simple if / else if classifier checking dish title and ingredients
  function autoClassifyDish(dishName, ingredientsText) {
    const title = dishName.toLowerCase();
    const ing = ingredientsText.toLowerCase();

    if (
      title.includes('chicken') ||
      title.includes('manok') ||
      title.includes('inasal') ||
      title.includes('tinola') ||
      ing.includes('chicken')
    ) {
      return 'chicken';
    } else if (
      title.includes('pork') ||
      title.includes('baboy') ||
      title.includes('lechon') ||
      title.includes('sisig') ||
      title.includes('bagnet') ||
      title.includes('liempo') ||
      ing.includes('pork')
    ) {
      return 'pork';
    } else if (
      title.includes('beef') ||
      title.includes('baka') ||
      title.includes('bulalo') ||
      title.includes('kare-kare') ||
      title.includes('tapa') ||
      title.includes('caldereta') ||
      ing.includes('beef')
    ) {
      return 'beef';
    } else if (
      title.includes('soup') ||
      title.includes('sinigang') ||
      title.includes('nilaga') ||
      title.includes('sabaw') ||
      title.includes('mami') ||
      title.includes('batchoy')
    ) {
      return 'soup';
    } else if (
      title.includes('appetizer') ||
      title.includes('lumpia') ||
      title.includes('pulutan') ||
      title.includes('chicharon') ||
      title.includes('ukoy') ||
      title.includes('halo-halo')
    ) {
      return 'appetizer';
    }

    return 'appetizer';
  }

  // 3. Capture-phase listener cleans pasted bullets and resolves "auto" category before saving
  form.addEventListener(
    'submit',
    () => {
      const ingBox = document.getElementById('ingredients');
      if (ingBox) {
        ingBox.value = ingBox.value
          .split('\n')
          .map((line) => line.replace(/^[\s•·▪▫◦‣⁃\-*]+/, '').trim())
          .filter((line) => line !== '')
          .join('\n');
      }

      if (categorySelect.value === 'auto') {
        const dishName = document.getElementById('dishName').value.trim();
        const ingredientsText = ingBox ? ingBox.value : '';
        categorySelect.value = autoClassifyDish(dishName, ingredientsText);
      }
    },
    true
  );

  // 4. Edit Dish mode when ?edit=<dishId> is present in the URL
  if (!editDishId) return;

  const savedDishes = JSON.parse(localStorage.getItem('suboCustomDishes')) || [];
  const dishToEdit = savedDishes.find((d) => d.id === editDishId);
  if (!dishToEdit) return;

  const heading = document.querySelector('.form-header h2');
  const subtitle = document.querySelector('.form-header .subtitle');
  const submitBtn = document.querySelector('.submit-btn');
  const backBtn = document.querySelector('.back-btn');
  const cancelBtn = document.querySelector('.cancel-btn');

  if (heading) heading.textContent = 'Edit Pinoy Dish';
  if (subtitle) subtitle.textContent = 'Update the details of your published dish.';
  if (submitBtn) submitBtn.textContent = 'Save Dish Changes';
  if (backBtn) backBtn.href = `infopage.html?id=${encodeURIComponent(editDishId)}`;
  if (cancelBtn) cancelBtn.href = `infopage.html?id=${encodeURIComponent(editDishId)}`;

  document.getElementById('dishName').value = dishToEdit.name;
  categorySelect.value = dishToEdit.category || 'auto';
  document.getElementById('difficulty').value = dishToEdit.difficulty;
  document.getElementById('cookTime').value = dishToEdit.time;
  document.getElementById('authorName').value = dishToEdit.author || '';
  document.getElementById('ingredients').value = dishToEdit.ingredients.join('\n');
  document.getElementById('instructions').value = dishToEdit.steps
    .map((s) => (typeof s === 'object' ? s.paragraphs.join(' ') : s))
    .join('\n');

  form.addEventListener(
    'submit',
    (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();

      const name = document.getElementById('dishName').value.trim();
      const difficulty = document.getElementById('difficulty').value;
      const time = document.getElementById('cookTime').value.trim();
      const author = document.getElementById('authorName').value.trim() || 'Community Chef';

      const ingredients = document
        .getElementById('ingredients')
        .value.split('\n')
        .map((item) => item.replace(/^[\s•·▪▫◦‣⁃\-*]+/, '').trim())
        .filter((item) => item !== '');

      const steps = document
        .getElementById('instructions')
        .value.split('\n')
        .map((step) => step.trim())
        .filter((step) => step !== '');

      const chosenCategory =
        categorySelect.value === 'auto'
          ? autoClassifyDish(name, ingredients.join(' '))
          : categorySelect.value;

      const index = savedDishes.findIndex((d) => d.id === editDishId);
      if (index !== -1) {
        savedDishes[index] = {
          ...savedDishes[index],
          name,
          difficulty,
          time,
          category: chosenCategory,
          author,
          ingredients,
          steps: steps.map((text, idx) => ({
            title: `Step ${idx + 1}`,
            paragraphs: [text]
          }))
        };
        localStorage.setItem('suboCustomDishes', JSON.stringify(savedDishes));
      }

      alert(`"${name}" has been updated!`);
      window.location.href = `infopage.html?id=${encodeURIComponent(editDishId)}`;
    },
    true
  );
});