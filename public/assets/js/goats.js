async function loadTemplate(path) {
  const res = await fetch(path);
  return res.text();
}

function renderCard(template, obj, modifier = '') {
  if (!obj || !obj.name) return '';

  let html = template;

  // conditional image block
  html = html.replace(/{{#if\s+image}}([\s\S]*?){{\/if}}/g, obj.image ? '$1' : '');

  // tokens (whitespace-safe, global)
  html = html.replace(/{{\s*card_modifier\s*}}/g, modifier);
  html = html.replace(/{{\s*relationship\s*}}/g, obj.relationship || '');
  html = html.replace(/{{\s*name\s*}}/g, obj.name || '');
  html = html.replace(/{{\s*image\s*}}/g, obj.image || '');

  return html;
}

function safeCard(obj) {
  return obj && obj.name ? obj : null;
}

async function initGoatPage() {
  const slug = new URLSearchParams(window.location.search).get('goat');
  if (!slug) {
    document.getElementById('goat-title').textContent = 'No goat specified';
    return;
  }

  try {
    const goat = await fetch(`/data/goats/${slug}.json`).then(r => r.json());
    const cardTemplate = await loadTemplate('/public/components/pedigree-card.html');

    // Set title
    document.getElementById('page-title').textContent = goat.title;
    document.getElementById('goat-title').textContent = goat.title;

    // Set hero image
    if (goat.hero_image) {
      const heroImg = document.getElementById('goat-hero-image');
      heroImg.src = goat.hero_image;
      heroImg.alt = goat.title;
      heroImg.style.display = 'block';
    }

    // Populate pedigree cards
    const sireCard = safeCard(goat.pedigree?.sire);
    const damCard = safeCard(goat.pedigree?.dam);

    if (sireCard) {
      document.getElementById('sire-card').innerHTML = renderCard(
        cardTemplate,
        sireCard,
        'primary'
      );
      document.getElementById('sire-sire-card').innerHTML = renderCard(
        cardTemplate,
        safeCard(goat.pedigree?.sire_sire)
      );
      document.getElementById('sire-dam-card').innerHTML = renderCard(
        cardTemplate,
        safeCard(goat.pedigree?.sire_dam)
      );
    }

    if (damCard) {
      document.getElementById('dam-card').innerHTML = renderCard(
        cardTemplate,
        damCard,
        'primary dam'
      );
      document.getElementById('dam-sire-card').innerHTML = renderCard(
        cardTemplate,
        safeCard(goat.pedigree?.dam_sire)
      );
      document.getElementById('dam-dam-card').innerHTML = renderCard(
        cardTemplate,
        safeCard(goat.pedigree?.dam_dam)
      );
    }

    // Populate gallery
    if (goat.gallery && goat.gallery.length > 0) {
      document.getElementById('gallery-images').innerHTML = goat.gallery
        .map((src, index) => `<img src="${src}" alt="${goat.title} - Gallery image ${index + 1}">`)
        .join('');
    }

    // Populate notes - use textContent for security to prevent XSS
    const notesElement = document.getElementById('goat-notes');
    if (goat.notes) {
      // Create a paragraph element and set text content safely
      const notesParagraph = document.createElement('p');
      notesParagraph.textContent = goat.notes;
      notesElement.appendChild(notesParagraph);
    } else {
      const notesParagraph = document.createElement('p');
      notesParagraph.textContent = 'No notes available.';
      notesElement.appendChild(notesParagraph);
    }
  } catch (err) {
    console.error('Error loading goat data:', err);
    document.getElementById('goat-title').textContent = 'Error loading goat data';
  }
}

document.addEventListener('DOMContentLoaded', initGoatPage);
