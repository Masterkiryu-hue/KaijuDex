"use strict";
(() => {
  const entries = window.KAIJUDEX_ENTRIES || [];
  const $ = (id) => document.getElementById(id);
  const normalize = (value) => String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es").trim();
  const allText = (entry) => [entry.id, entry.name, entry.jp, entry.category, entry.desc, ...(entry.tags || []), ...(entry.sections || []).map(section => section.join(" "))].join(" ");
  const catalog = $("catalog"), detail = $("detail"), cards = $("cards"), profile = $("profile");
  let currentEntry = null;
  let visibleGalleryItems = [];
  const imagesById = {
    "001": { file: "godzilla-1954.jpg", alt: "Godzilla en una imagen de la película japonesa de 1954" },
    "002": { file: "mothra-1961.png", alt: "Mothra volando en una imagen de la película japonesa de 1961" },
    "003": { file: "anguirus-1955.jpg", alt: "Anguirus en una imagen promocional de Godzilla Raids Again, 1955" },
    "004": { file: "rodan-1956.png", alt: "Rodan en una imagen de la película japonesa de 1956" }
  };
  const imagePath = (image) => `assets/images/kaiju/${image.file}`;

  function renderCards() {
    const query = normalize($("search").value), category = normalize($("category-filter").value), era = normalize($("era-filter").value);
    const visible = entries.filter(entry => (!query || normalize(allText(entry)).includes(query)) && (!category || normalize(entry.category) === category) && (!era || (entry.eras || []).some(entryEra => normalize(entryEra) === era)));
    $("result-count").textContent = `${visible.length} ${visible.length === 1 ? "expediente" : "expedientes"}`;
    cards.innerHTML = visible.map(entry => { const image = imagesById[entry.id]; return `<button class="card" type="button" data-entry="${escapeHtml(entry.id)}" aria-label="Abrir expediente de ${escapeHtml(entry.name)}"><span class="art">${image ? `<img src="${imagePath(image)}" alt="${escapeHtml(image.alt)}" loading="eager">` : escapeHtml(entry.icon)}<small>ARCHIVO ${escapeHtml(entry.id)}</small></span><span class="cardbody"><span class="number">REGISTRO Nº ${escapeHtml(entry.id)}</span><strong class="card-title">${escapeHtml(entry.name)}</strong><span class="card-description">${escapeHtml(entry.desc)}</span><span class="tags">${entry.tags.map(tag => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}</span></span></button>`; }).join("") || '<p class="empty">No se encontraron registros. Prueba con otro nombre, era o habilidad.</p>';
  }
  function escapeHtml(value) { return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]); }
  function isApprovedLocalImage(item) {
    const src = String(item?.src || "");
    return item?.status === "approved" && item?.rightsVerified === true &&
      /^assets\/images\/(?:gallery|kaiju)\/[A-Za-z0-9._/-]+\.(?:png|jpe?g|webp|avif|svg)$/i.test(src) &&
      !src.split("/").includes("..") &&
      /^https:\/\//i.test(String(item.sourcePage || "")) && /^https:\/\//i.test(String(item.directSourceUrl || "")) &&
      [item.alt, item.caption, item.creator, item.rightsHolder, item.license, item.sourcePage, item.accessed].every(value => String(value || "").trim());
  }
  function renderArchiveGallery() {
    const records = window.KAIJUDEX_GALLERY || [];
    visibleGalleryItems = [];
    $("gallery").innerHTML = entries.map(entry => {
      const record = records.find(item => item.kaijuId === entry.id);
      const groups = (record?.groups || []).map(group => ({
        category: group.category,
        items: (group.items || []).filter(isApprovedLocalImage)
      })).filter(group => group.items.length);
      const content = groups.length ? groups.map(group => {
        const cardsHtml = group.items.map(item => {
          const index = visibleGalleryItems.push(item) - 1;
          const credit = `${item.creator} · ${item.rightsHolder} · ${item.license} · Consultado: ${item.accessed}`;
          return `<article class="gallery-card"><button class="gallery-image-button" type="button" data-gallery-open="${index}" aria-label="Ampliar ${escapeHtml(item.caption)}"><img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.alt)}" loading="lazy"><span class="gallery-card-copy"><strong>${escapeHtml(item.caption)}</strong></span></button><div class="gallery-attribution"><small>${escapeHtml(credit)}</small><a class="gallery-source" href="${escapeHtml(item.sourcePage)}" target="_blank" rel="noopener noreferrer">Ver fuente y contexto</a></div></article>`;
        }).join("");
        return `<section class="gallery-category"><h4>${escapeHtml(group.category)}</h4><div class="gallery-grid">${cardsHtml}</div></section>`;
      }).join("") : '<p class="gallery-empty">Aún no hay imágenes locales con derechos y permisos documentados para esta ficha.</p>';
      return `<section class="gallery-kaiju" aria-labelledby="gallery-kaiju-${escapeHtml(entry.id)}"><h3 id="gallery-kaiju-${escapeHtml(entry.id)}">${escapeHtml(entry.name)}</h3>${content}</section>`;
    }).join("");
  }
  function openGalleryImage(index) {
    const item = visibleGalleryItems[index];
    if (!item) return;
    $("lightbox-image").src = item.src;
    $("lightbox-image").alt = item.alt;
    $("lightbox-caption").textContent = item.caption;
    $("lightbox-credit").textContent = `${item.creator} · ${item.rightsHolder} · ${item.license} · Consultado: ${item.accessed}`;
    $("lightbox-source").href = item.sourcePage;
    $("gallery-lightbox").showModal();
  }
  function sectionHtml(section) { return `<section class="section"><h3>${escapeHtml(section[0])}</h3><p>${escapeHtml(section[1])}</p></section>`; }
  function showSection(index) {
    if (!currentEntry) return;
    document.querySelectorAll(".tabs button").forEach((button, i) => { button.classList.toggle("active", i === index); button.setAttribute("aria-selected", String(i === index)); });
    $("section-content").innerHTML = sectionHtml(currentEntry.sections[index]);
  }
  function openEntry(id) {
    const entry = entries.find(item => item.id === id); if (!entry) return;
    currentEntry = entry;
    const image = imagesById[entry.id];
    profile.innerHTML = `<div class="profilehead"><div class="portrait">${image ? `<img src="${imagePath(image)}" alt="${escapeHtml(image.alt)}" loading="eager">` : escapeHtml(entry.icon)}</div><div class="profiletitle"><div class="eyebrow">EXPEDIENTE MONARCH · REGISTRO ${escapeHtml(entry.id)}</div><h2>${escapeHtml(entry.name)}</h2><p>${escapeHtml(entry.jp)} · ${escapeHtml(entry.category)}</p><div class="tags">${entry.tags.map(tag => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}</div><p class="profile-desc">${escapeHtml(entry.desc)}</p><div class="note">Ficha basada en el documento original aportado. Los modelos 3D se incorporarán en una fase posterior.</div></div></div><div class="tabs" role="tablist" aria-label="Secciones del expediente">${entry.sections.map((section, index) => `<button type="button" role="tab" aria-selected="${index === 0}" class="${index === 0 ? "active" : ""}" data-section="${index}">${escapeHtml(section[0])}</button>`).join("")}</div><div id="section-content">${sectionHtml(entry.sections[0])}</div>`;
    catalog.classList.add("hidden"); detail.classList.add("active"); history.replaceState(null, "", `#kaiju-${entry.id}`); window.scrollTo(0, 0);
  }
  function showCatalog() { catalog.classList.remove("hidden"); detail.classList.remove("active"); currentEntry = null; history.replaceState(null, "", "#catalog"); window.scrollTo(0, 0); }
  renderArchiveGallery();
  $("gallery").addEventListener("click", event => {
    const button = event.target.closest("[data-gallery-open]");
    if (button) openGalleryImage(Number(button.dataset.galleryOpen));
  });
  $("lightbox-close").addEventListener("click", () => $("gallery-lightbox").close());
  $("gallery-lightbox").addEventListener("click", event => { if (event.target === $("gallery-lightbox")) $("gallery-lightbox").close(); });
  $("search").addEventListener("input", renderCards); $("category-filter").addEventListener("change", renderCards); $("era-filter").addEventListener("change", renderCards);
  cards.addEventListener("click", event => { const button = event.target.closest("[data-entry]"); if (button) openEntry(button.dataset.entry); });
  profile.addEventListener("click", event => { const button = event.target.closest("[data-section]"); if (button) showSection(Number(button.dataset.section)); });
  $("back-button").addEventListener("click", showCatalog);
  window.addEventListener("hashchange", () => { const match = location.hash.match(/^#kaiju-(\d{3})$/); if (match) openEntry(match[1]); else if (detail.classList.contains("active")) showCatalog(); });
  renderCards();
  const connection = $("connection"); const updateConnection = () => { connection.textContent = navigator.onLine ? "ARCHIVO LOCAL · ONLINE" : "ARCHIVO LOCAL · SIN CONEXIÓN"; }; window.addEventListener("online", updateConnection); window.addEventListener("offline", updateConnection); updateConnection();
})();
