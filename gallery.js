(function () {
  const storage = window.schoolSiteStorage;
  const siteData = storage ? storage.loadSiteData() : null;
  const galleryData = siteData?.galleries || window.schoolGalleryData || {};

  function prettifyFileName(src) {
    const fileName = String(src || "").split("/").pop() || "";
    const baseName = fileName.replace(/\.[^.]+$/, "");
    return baseName
      .replace(/[_-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function renderGalleryGrid() {
    const grid = document.querySelector("[data-gallery-grid]");
    if (!grid) return;

    const galleryKey = grid.dataset.galleryGrid || document.body.dataset.galleryKey;
    const labelPrefix = document.body.dataset.galleryLabel || "Gallery photo";
    const images = Array.isArray(galleryData[galleryKey]) ? galleryData[galleryKey] : [];

    if (!images.length) {
      grid.innerHTML = `
        <article class="card gallery-empty reveal">
          <p>No photos found yet. Add images to the <strong>${galleryKey}</strong> folder and refresh the gallery manifest.</p>
        </article>
      `;
      return;
    }

    grid.innerHTML = images
      .map((src, index) => {
        const label = `${labelPrefix} ${index + 1}`;
        return `
          <article class="gallery-tile reveal">
            <div class="gallery-media">
              <a href="${src}" target="_blank" rel="noopener" aria-label="Open ${label}">
                <img src="${src}" alt="${label}" loading="lazy" decoding="async" />
              </a>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function applyGalleryPreviews() {
    document.querySelectorAll("[data-gallery-preview]").forEach((card) => {
      const galleryKey = card.dataset.galleryPreview;
      const images = Array.isArray(galleryData[galleryKey]) ? galleryData[galleryKey] : [];

      if (!images.length) return;

      const previewImage = String(images[0]).replace(/"/g, '\\"');
      card.style.setProperty("--gallery-bg", `url("${previewImage}")`);
    });
  }

  renderGalleryGrid();
  applyGalleryPreviews();
})();
