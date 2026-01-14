// assets/js/embed-layout.js
document.addEventListener('DOMContentLoaded', async () => {
    async function loadComponent(containerId, fileName) {
        const container = document.getElementById(containerId);
        if (!container) return console.error(`No container with ID "${containerId}"`);

        // Construct absolute path relative to the server root
        const path = `components/${fileName}`;

        try {
            const res = await fetch(path);
            if (!res.ok) throw new Error(`Failed to fetch ${path} (${res.status})`);
            container.innerHTML = await res.text();
        } catch (err) {
            console.error(err);
        }
    }

    await loadComponent('header-embed-container', 'header.html');
    await loadComponent('footer-embed-container', 'footer.html');
});
