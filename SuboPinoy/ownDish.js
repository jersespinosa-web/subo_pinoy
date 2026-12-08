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
