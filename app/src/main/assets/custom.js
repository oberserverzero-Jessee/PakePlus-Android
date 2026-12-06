const hookClick = (e) => {
    const origin = e.target.closest('a');
    const isBaseTargetBlank = document.querySelector('head base[target="_blank"]');
    if ((origin && origin.href && origin.target === '_blank') || (origin && origin.href && isBaseTargetBlank)) {
        e.preventDefault();
        location.href = origin.href;
    }
};

window.open = function (url) {
    location.href = url;
};

document.addEventListener('click', hookClick, { capture: true });

;(function() {
  const injectStyle = () => {
    if (document.getElementById('custom-clean-style')) return;
    const style = document.createElement('style');
    style.id = 'custom-clean-style';
    style.textContent = `
      .m-top-bar-wrapper,
      .lite-topbar .nav-right,
      .m-tips-bar,
      .wrap-download,
      [class*="download"],
      [class*="open-app"],
      [class*="openApp"],
      [class*="callApp"],
      [class*="app-bar"],
      .bottom-banner,
      .ad-box {
        display: none !important;
        height: 0 !important;
        visibility: hidden !important;
      }
      body, #app {
        padding-top: 0 !important;
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  };

  injectStyle();
  window.addEventListener('DOMContentLoaded', injectStyle);
})();
