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
  // 1. 清理 LocalStorage 残留的广告缓存键名与 Service Worker
  try {
    Object.keys(localStorage).forEach((k) => {
      if (/baidu|ad|ssp|cpro|u6731129/i.test(k)) localStorage.removeItem(k);
    });
  } catch (e) {}

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then((regs) => {
      regs.forEach((reg) => reg.unregister());
    });
  }

  // 2. 全局 CSS 核弹级隐藏横幅、iframe 及百度联盟动态容器
  const injectStyle = () => {
    if (document.getElementById('custom-clean-style')) return;
    const style = document.createElement('style');
    style.id = 'custom-clean-style';
    style.textContent = `
      .m-top-bar-wrapper,
      .lite-topbar .nav-right,
      .m-tips-bar,
      .wrap-download,
      .ad-box,
      .card-ad,
      iframe,
      [id*="iframeu"],
      [id*="u6731129"],
      [id*="cpro_"],
      [id*="BAIDU"],
      [id*="baidu"],
      [id*="gdt_"],
      [class*="baidu"],
      [class*="download"],
      [class*="open-app"],
      [class*="openApp"],
      [class*="callApp"],
      [class*="app-bar"],
      .bottom-banner,
      [data-ad] {
        display: none !important;
        width: 0 !important;
        height: 0 !important;
        max-height: 0 !important;
        min-height: 0 !important;
        margin: 0 !important;
        padding: 0 !important;
        border: none !important;
        overflow: hidden !important;
        visibility: hidden !important;
        pointer-events: none !important;
      }
      body, #app {
        padding-top: 0 !important;
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  };

  // 3. 物理移除广告节点及独立空外层容器（折叠白边）
  const purgeAds = () => {
    injectStyle();
    document.querySelectorAll('iframe, [id*="iframeu"], [id*="BAIDU"], [id*="cpro_"], [id*="u6731129"]').forEach((el) => {
      let target = el;
      while (target.parentElement && target.parentElement !== document.body && target.parentElement.id !== 'app' && target.parentElement.children.length === 1) {
        target = target.parentElement;
      }
      target.remove();
    });
    document.querySelectorAll('.wb-item-wrap, .card, .comment-content, [class*="feed-item"]').forEach((card) => {
      const tags = card.querySelectorAll('span, i, em, a, div');
      for (const tag of tags) {
        if (tag.children.length === 0 && /^(广告|推广|商业推广)$/.test(tag.textContent.trim())) {
          card.style.setProperty('display', 'none', 'important');
          break;
        }
      }
    });
  };

  injectStyle();
  purgeAds();

  if (!window.__adPurgeInitialized) {
    window.__adPurgeInitialized = true;

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) purgeAds();
    });

    setInterval(purgeAds, 600);

    const startObserver = () => {
      purgeAds();
      if (document.body && !window.__adObserverStarted) {
        window.__adObserverStarted = true;
        new MutationObserver(purgeAds).observe(document.body, { childList: true, subtree: true });
      }
    };

    if (document.readyState === 'loading') {
      window.addEventListener('DOMContentLoaded', startObserver);
    } else {
      startObserver();
    }
  }
})();
