(() => {
    // Only verified canonical product URLs belong here.
    const stores = {
        zhaket: { host: 'zhaket.com', name: 'ژاکت', url: 'https://www.zhaket.com/' },
        rtl: { host: 'rtl-theme.com', name: 'راست‌چین', url: '' },
    };
    const params = new URLSearchParams(location.search);
    const requested = params.get('market') ?? params.get('utm_source');
    const referringPage = document.referrer ? new URL(document.referrer) : null;
    const host = referringPage?.hostname || '';
    const matches = (value, domain) => value === domain || value.endsWith('.' + domain);
    const key = Object.keys(stores).find(id =>
        requested === id || requested === stores[id].host ||
        (id === 'rtl' && requested === 'rtl-theme')
    ) ?? Object.keys(stores).find(id => matches(host, stores[id].host));
    const productPage = referringPage?.protocol === 'https:' &&
        ['www.zhaket.com', 'zhaket.com'].includes(host) &&
        /^\/web\/(?:[a-z0-9]+-)*garanti(?:n)?o(?:-[a-z0-9]+)*\/?$/i.test(referringPage.pathname);
    if (!key && !stores.zhaket.url) return;

    const guide = document.querySelector('a[href="service-guide.html"]');
    if (guide && key) guide.search = '?market=' + key;
    const back = document.querySelector('a[href="index.html#features"]');
    if (back && key) back.search = '?market=' + key;

    const store = stores[key || 'zhaket'];
    const target = store.url || (key === 'zhaket' && productPage ? referringPage.origin + referringPage.pathname : '');
    if (!target) return;
    const destination = new URL(target);
    if (destination.protocol !== 'https:' || !matches(destination.hostname, store.host)) return;
    document.querySelectorAll('[data-buy]').forEach(link => {
        link.href = destination.href;
        link.textContent = 'خرید از ' + store.name;
    });
})();
