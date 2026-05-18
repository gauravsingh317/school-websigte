(function () {
  const STORAGE_KEY = "schoolSiteData";

  const defaultData = {
    notices: [
      "Admission Open: Nursery to 8th for 2026-27 session.",
      "PTM: 20 April 2026, 9:00 AM - 12:00 PM.",
      "Sports Week: 1-5 May 2026. Register with class teacher.",
      "Smart Class: Two new smart rooms inaugurated."
    ],
    galleries: {}
  };

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function getDefaultSiteData() {
    const data = clone(defaultData);
    const manifestGalleries = window.schoolGalleryData || {};

    Object.keys(manifestGalleries).forEach((key) => {
      data.galleries[key] = Array.isArray(manifestGalleries[key]) ? [...manifestGalleries[key]] : [];
    });

    return data;
  }

  function loadSiteData() {
    const defaults = getDefaultSiteData();

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;

      const saved = JSON.parse(raw);
      return {
        notices: Array.isArray(saved.notices) && saved.notices.length ? saved.notices : defaults.notices,
        galleries: {
          ...defaults.galleries,
          ...(saved.galleries || {})
        }
      };
    } catch {
      return defaults;
    }
  }

  function saveSiteData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function resetSiteData() {
    localStorage.removeItem(STORAGE_KEY);
  }

  window.schoolSiteStorage = {
    STORAGE_KEY,
    getDefaultSiteData,
    loadSiteData,
    saveSiteData,
    resetSiteData
  };
})();
