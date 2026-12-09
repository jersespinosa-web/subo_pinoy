// Top-Right Floating Cooking Pot Navigation (Home & About Us)
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("spPotNav")) return;

  const currentFile = window.location.pathname.split("/").pop() || "homepage.html";
  const isHome = currentFile === "homepage.html";
  const isAbout = currentFile === "aboutpage.html";

  const nav = document.createElement("nav");
  nav.id = "spPotNav";
  nav.className = "sp-pot-nav";
  nav.setAttribute("aria-label", "Quick page navigation");

  nav.innerHTML = `
    <button type="button" class="sp-pot-toggle" id="spPotToggle" aria-expanded="false" title="Open Menu">
      <svg class="sp-pot-svg" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <!-- Lifting Pot Lid -->
        <g class="sp-pot-lid">
          <rect x="13" y="4" width="6" height="2.6" rx="1.3" fill="#f6d54a" />
          <path d="M6 10.5C6 8.6 10.5 7 16 7C21.5 7 26 8.6 26 10.5H6Z" fill="#ffffff" />
        </g>
        <!-- Pot Handles -->
        <rect x="2.5" y="14" width="3.5" height="3" rx="1.5" fill="#f6d54a" />
        <rect x="26" y="14" width="3.5" height="3" rx="1.5" fill="#f6d54a" />
        <!-- Pot Body -->
        <path d="M6 13H26V22C26 24.8 23.8 27 21 27H11C8.2 27 6 24.8 6 22V13Z" fill="#ffffff" />
        <line x1="9" y1="17" x2="23" y2="17" stroke="#e02828" stroke-width="2" stroke-linecap="round" />
      </svg>
    </button>
    <div class="sp-pot-drawer" id="spPotDrawer">
      <a href="homepage.html" class="sp-pot-link ${isHome ? "active" : ""}">Home</a>
      <a href="aboutpage.html" class="sp-pot-link ${isAbout ? "active" : ""}">About Us</a>
    </div>
  `;

  document.body.appendChild(nav);

  const toggleBtn = document.getElementById("spPotToggle");
  toggleBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = nav.classList.toggle("open");
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
  });

  document.addEventListener("click", (e) => {
    if (!nav.contains(e.target)) {
      nav.classList.remove("open");
      toggleBtn.setAttribute("aria-expanded", "false");
    }
  });
});