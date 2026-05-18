(function () {
  const storage = window.schoolSiteStorage;
  if (!storage) return;

  const siteData = storage.loadSiteData();
  const noticeList = document.getElementById("noticeList");

  if (noticeList) {
    const notices = Array.isArray(siteData.notices) ? siteData.notices : [];
    noticeList.innerHTML = notices
      .map((notice) => {
        const parts = String(notice).split(":");
        if (parts.length > 1) {
          const heading = parts.shift();
          return `<li><strong>${heading}:</strong> ${parts.join(":").trim()}</li>`;
        }
        return `<li>${notice}</li>`;
      })
      .join("");
  }
})();
