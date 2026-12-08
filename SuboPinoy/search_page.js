// Universal Search Widget for Subo Pinoy (Works across homepage, infopage, aboutpage, ownDish, and ownRecipe)
document.addEventListener("DOMContentLoaded", () => {
  // Combine built-in dishes (sharedjava.js) and user-added dishes (localStorage)
  function getUnifiedDishes() {
    const builtIn =
      typeof RECIPES_DATA !== "undefined" ? Object.values(RECIPES_DATA) : [];
    const custom =
      JSON.parse(localStorage.getItem("suboCustomDishes")) || [];
    return [...custom, ...builtIn];
  }

  function escapeRegExp(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function highlightMatch(text, query) {
    if (!query) return text;
    const regex = new RegExp(`(${escapeRegExp(query)})`, "gi");
    return text.replace(regex, `<span class="sp-highlight">$1</span>`);
  }

  // Match #recipeSearch (infopage/aboutpage) OR #searchInput (homepage)
  let searchInput =
    document.getElementById("recipeSearch") ||
    document.getElementById("searchInput");

  // If on ownDish.html or ownRecipe.html (no search bar in HTML), inject one above .form-card
  if (!searchInput) {
    const pageWrapper = document.querySelector(".page-wrapper");
    const formCard = document.querySelector(".form-card");
    if (pageWrapper && formCard) {
      const injectedBar = document.createElement("div");
      injectedBar.className = "search-bar";
      injectedBar.style.maxWidth = "560px";
      injectedBar.style.margin = "0 auto 22px auto";
      injectedBar.style.display = "flex";
      injectedBar.style.alignItems = "center";
      injectedBar.style.gap = "10px";
      injectedBar.style.backgroundColor = "#efefef";
      injectedBar.style.borderRadius = "999px";
      injectedBar.style.padding = "11px 20px";
      injectedBar.innerHTML = `
        <span class="search-icon">🔍</span>
        <input type="text" id="recipeSearch" placeholder="Search for a Pinoy recipe..." autocomplete="off" style="border:none;background:transparent;outline:none;width:100%;font-size:14px;" />
      `;
      pageWrapper.insertBefore(injectedBar, formCard);
      searchInput = document.getElementById("recipeSearch");
    }
  }

  if (!searchInput) return;

  const anchorContainer =
    searchInput.closest(".search-bar") || searchInput.parentElement;
  anchorContainer.classList.add("sp-search-anchor");

  // Prevent duplicate dropdowns if script is loaded twice
  if (anchorContainer.querySelector(".sp-search-dropdown")) return;

  const dropdown = document.createElement("div");
  dropdown.className = "sp-search-dropdown";
  dropdown.setAttribute("role", "listbox");
  anchorContainer.appendChild(dropdown);

  let activeFilter = "all";
  const categories = ["all", "chicken", "pork", "beef", "soup", "appetizer"];

  function renderDropdown() {
    const query = searchInput.value.trim().toLowerCase();
    const allDishes = getUnifiedDishes();

    const matches = allDishes.filter((dish) => {
      const nameMatch = dish.name.toLowerCase().includes(query);
      const ingredientMatch =
        Array.isArray(dish.ingredients) &&
        dish.ingredients.some((ing) => ing.toLowerCase().includes(query));
      const matchesText = query === "" || nameMatch || ingredientMatch;

      const matchesCategory =
        activeFilter === "all" ||
        (dish.category && dish.category.toLowerCase() === activeFilter);

      return matchesText && matchesCategory;
    });

    const chipsHtml = categories
      .map(
        (cat) =>
          `<button type="button" class="sp-filter-chip ${
            activeFilter === cat ? "active" : ""
          }" data-cat="${cat}">${cat.toUpperCase()}</button>`
      )
      .join("");

    let listHtml = "";
    if (matches.length === 0) {
      listHtml = `<li class="sp-empty-msg">No matching Pinoy recipes found.</li>`;
    } else {
      listHtml = matches
        .map((dish) => {
          const href = `infopage.html?id=${encodeURIComponent(dish.id)}`;
          return `
            <li>
              <a href="${href}" class="sp-result-item">
                <img src="${dish.image}" alt="${dish.name}" class="sp-result-thumb" />
                <div class="sp-result-info">
                  <div class="sp-result-title">${highlightMatch(dish.name, searchInput.value.trim())}</div>
                  <div class="sp-result-badges">
                    <span class="sp-badge-cat">${dish.category || "Filipino"}</span>
                    <span class="sp-badge-diff">🍲 ${dish.difficulty || "Easy"}</span>
                    <span class="sp-badge-time">🕓 ${dish.time || "45 mins"}</span>
                  </div>
                </div>
                <span class="sp-go-circle">→</span>
              </a>
            </li>
          `;
        })
        .join("");
    }

    dropdown.innerHTML = `
      <div class="sp-dropdown-header">
        <div class="sp-filter-row">${chipsHtml}</div>
        <span class="sp-count-label">${matches.length} ${
      matches.length === 1 ? "dish" : "dishes"
    }</span>
      </div>
      <ul class="sp-results-stack">${listHtml}</ul>
    `;

    dropdown.querySelectorAll(".sp-filter-chip").forEach((chip) => {
      chip.addEventListener("click", (e) => {
        e.stopPropagation();
        activeFilter = chip.dataset.cat;
        renderDropdown();
        searchInput.focus();
      });
    });
  }

  searchInput.addEventListener("focus", () => {
    renderDropdown();
    dropdown.classList.add("open");
  });

  searchInput.addEventListener("input", () => {
    renderDropdown();
    dropdown.classList.add("open");
  });

  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const firstResult = dropdown.querySelector(".sp-result-item");
      if (firstResult) {
        e.preventDefault();
        window.location.href = firstResult.getAttribute("href");
      }
    } else if (e.key === "Escape") {
      dropdown.classList.remove("open");
    }
  });

  document.addEventListener("click", (e) => {
    if (!anchorContainer.contains(e.target)) {
      dropdown.classList.remove("open");
    }
  });
});
