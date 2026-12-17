(() => {
    // Only verified canonical product URLs belong here.
    const stores = {
        zhaket: { host: 'zhaket.com', name: 'ژاکت', url: '' },
        rtl: { host: 'rtl-theme.com', name: 'راست‌چین', url: '' },
    };
    const params = new URLSearchParams(location.search);
    const requested = params.get('market') ?? params.get('utm_source');
    const host = document.referrer ? new URL(document.referrer).hostname : '';
    const matches = (value, domain) => value === domain || value.endsWith('.' + domain);
    const key = Object.keys(stores).find(id =>
        requested === id || requested === stores[id].host ||
        (id === 'rtl' && requested === 'rtl-theme')
    ) ?? Object.keys(stores).find(id => matches(host, stores[id].host));
    if (!key) return;

    const guide = document.querySelector('a[href="service-guide.html"]');
    if (guide) guide.search = '?market=' + key;
    const back = document.querySelector('a[href="index.html#features"]');
    if (back) back.search = '?market=' + key;

    const store = stores[key];
    if (!store.url) return;
    const destination = new URL(store.url);
    if (destination.protocol !== 'https:' || !matches(destination.hostname, store.host)) return;
    document.querySelectorAll('[data-buy]').forEach(link => {
        link.href = destination.href;
        link.textContent = 'خرید از ' + store.name;
    });
})();
