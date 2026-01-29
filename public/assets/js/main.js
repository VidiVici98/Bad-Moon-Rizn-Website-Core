document.addEventListener('DOMContentLoaded', async () => {
  async function loadComponent(containerId, fileName) {
    const container = document.getElementById(containerId);
    if (!container) return console.error(`No container with ID "${containerId}"`);

    const path = `/public/components/${fileName}`;

    try {
      const res = await fetch(path);
      if (!res.ok) throw new Error(`Failed to fetch ${path} (${res.status})`);
      container.innerHTML = await res.text();

      // Attach mobile menu toggle AFTER header loads
      if (containerId === 'header-embed-container') {
        const toggle = container.querySelector('.mobile-menu-toggle');
        const nav = container.querySelector('.minimal-nav');

        if (toggle && nav) {
          toggle.addEventListener('click', () => {
            toggle.classList.toggle('open');
            nav.classList.toggle('open');
          });
        } else {
          console.error('Toggle button or nav not found in loaded header.');
        }
      }

    } catch (err) {
      console.error(err);
    }
  }

  await loadComponent('header-embed-container', 'header.html');
  await loadComponent('footer-embed-container', 'footer.html');
});