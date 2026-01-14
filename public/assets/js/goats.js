async function loadTemplate(path) {
  const res = await fetch(path);
  return res.text();
}

function render(template, data) {
  return template.replace(/{{(.*?)}}/g, (_, key) => {
    return data[key.trim()] ?? "";
  });
}
function safeCard(obj) {
  return obj ?? { relationship: "", name: "", image: null };
}
function renderCard(template, obj, modifier = "") {
  if (!obj) return "";

  let html = template;

  // conditional image block
  html = html.replace(
    /{{#if\s+image}}([\s\S]*?){{\/if}}/g,
    obj.image ? "$1" : ""
  );

  // tokens (whitespace-safe, global)
  html = html.replace(/{{\s*card_modifier\s*}}/g, modifier);
  html = html.replace(/{{\s*relationship\s*}}/g, obj.relationship || "");
  html = html.replace(/{{\s*name\s*}}/g, obj.name || "");
  html = html.replace(/{{\s*image\s*}}/g, obj.image || "");

  return html;
}
async function initGoatPage() {
  const slug = new URLSearchParams(window.location.search).get("goat");
  if (!slug) return;

  const goat = await fetch(`/data/goats/${slug}.json`).then(r => r.json());
  const pageTemplate = await loadTemplate("/public/goats.html");
  const cardTemplate = await loadTemplate("/public/components/pedigree-card.html");

  const html = pageTemplate
    .replace(/{{\s*title\s*}}/g, goat.title)
    .replace(/{{\s*hero_image\s*}}/g, goat.hero_image || "")
    .replace(/{{\s*sire_card\s*}}/g,
      renderCard(cardTemplate, safeCard(goat.pedigree.sire)))
    .replace(/{{\s*sire_sire_card\s*}}/g,
      renderCard(cardTemplate, safeCard(goat.pedigree.sire_sire)))
    .replace(/{{\s*sire_dam_card\s*}}/g,
      renderCard(cardTemplate, safeCard(goat.pedigree.sire_dam)))
    .replace(/{{\s*dam_card\s*}}/g,
      renderCard(cardTemplate, safeCard(goat.pedigree.dam), "dam"))
    .replace(/{{\s*dam_sire_card\s*}}/g,
      renderCard(cardTemplate, safeCard(goat.pedigree.dam_sire)))
    .replace(/{{\s*dam_dam_card\s*}}/g,
      renderCard(cardTemplate, safeCard(goat.pedigree.dam_dam)))
    .replace(/{{\s*gallery_images\s*}}/g,
      (goat.gallery || [])
        .map(src => `<img src="${src}">`)
        .join(""))
    .replace(/{{\s*notes\s*}}/g, goat.notes || "");

document.getElementById("goat-page").innerHTML = html;
}

document.addEventListener("DOMContentLoaded", initGoatPage);
