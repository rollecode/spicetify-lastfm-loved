(function lastfmLoved() {
    if (!Spicetify?.Platform || !Spicetify?.Menu || !Spicetify?.showNotification) {
        setTimeout(lastfmLoved, 300);
        return;
    }

    const CONFIG_KEY = 'lastfm-loved-config';
    const CONFIG_FILE = 'extensions/lastfm-loved-config.json';
    const DB_NAME = 'lastfm-loved';
    const STORE = 'cache';
    const CACHE_ID = 'library';
    const API = 'https://ws.audioscrobbler.com/2.0/';
    const AUTH_URL = 'https://www.last.fm/api/auth/';

    const PAGE_SIZE = 1000;
    const REQUEST_SPACING_MS = 200;
    const MAX_ATTEMPTS = 4;
    const RETRY_BASE_MS = 600;
    const MAX_SKIPPED_PAGES = 10;
    const REPAINT_EVERY_PAGES = 10;
    const FULL_SYNC_MAX_AGE_MS = 24 * 60 * 60 * 1000;
    const SCROBBLE_POLL_MS = 60 * 1000;
    const LOVED_POLL_MS = 5 * 60 * 1000;
    const AUTH_POLL_MS = 3000;
    const AUTH_TIMEOUT_MS = 180 * 1000;
    const REPAINT_DEBOUNCE_MS = 60;
    const STARTUP_SYNC_DELAY_MS = 30 * 1000;
    const LOVED_COLUMN = '60px';
    const PLAYS_COLUMN = 'minmax(80px, 0.6fr)';
    const SEP = '␟';

    let config = { apiKey: '', sharedSecret: '', username: '', sessionKey: '' };

    const plays = new Map();
    const loved = new Set();
    let lastScrobbleTs = 0;
    let syncedAt = 0;
    let syncing = false;

    async function md5(str) {
        // JavaScript MD5 implementation since Web Crypto API doesn't support MD5
        function md5cycle(x, k) {
            var a = x[0], b = x[1], c = x[2], d = x[3];

            a = ff(a, b, c, d, k[0], 7, -680876936);
            d = ff(d, a, b, c, k[1], 12, -389564586);
            c = ff(c, d, a, b, k[2], 17, 606105819);
            b = ff(b, c, d, a, k[3], 22, -1044525330);
            a = ff(a, b, c, d, k[4], 7, -176418897);
            d = ff(d, a, b, c, k[5], 12, 1200080426);
            c = ff(c, d, a, b, k[6], 17, -1473231341);
            b = ff(b, c, d, a, k[7], 22, -45705983);
            a = ff(a, b, c, d, k[8], 7, 1770035416);
            d = ff(d, a, b, c, k[9], 12, -1958414417);
            c = ff(c, d, a, b, k[10], 17, -42063);
            b = ff(b, c, d, a, k[11], 22, -1990404162);
            a = ff(a, b, c, d, k[12], 7, 1804603682);
            d = ff(d, a, b, c, k[13], 12, -40341101);
            c = ff(c, d, a, b, k[14], 17, -1502002290);
            b = ff(b, c, d, a, k[15], 22, 1236535329);

            a = gg(a, b, c, d, k[1], 5, -165796510);
            d = gg(d, a, b, c, k[6], 9, -1069501632);
            c = gg(c, d, a, b, k[11], 14, 643717713);
            b = gg(b, c, d, a, k[0], 20, -373897302);
            a = gg(a, b, c, d, k[5], 5, -701558691);
            d = gg(d, a, b, c, k[10], 9, 38016083);
            c = gg(c, d, a, b, k[15], 14, -660478335);
            b = gg(b, c, d, a, k[4], 20, -405537848);
            a = gg(a, b, c, d, k[9], 5, 568446438);
            d = gg(d, a, b, c, k[14], 9, -1019803690);
            c = gg(c, d, a, b, k[3], 14, -187363961);
            b = gg(b, c, d, a, k[8], 20, 1163531501);
            a = gg(a, b, c, d, k[13], 5, -1444681467);
            d = gg(d, a, b, c, k[2], 9, -51403784);
            c = gg(c, d, a, b, k[7], 14, 1735328473);
            b = gg(b, c, d, a, k[12], 20, -1926607734);

            a = hh(a, b, c, d, k[5], 4, -378558);
            d = hh(d, a, b, c, k[8], 11, -2022574463);
            c = hh(c, d, a, b, k[11], 16, 1839030562);
            b = hh(b, c, d, a, k[14], 23, -35309556);
            a = hh(a, b, c, d, k[1], 4, -1530992060);
            d = hh(d, a, b, c, k[4], 11, 1272893353);
            c = hh(c, d, a, b, k[7], 16, -155497632);
            b = hh(b, c, d, a, k[10], 23, -1094730640);
            a = hh(a, b, c, d, k[13], 4, 681279174);
            d = hh(d, a, b, c, k[0], 11, -358537222);
            c = hh(c, d, a, b, k[3], 16, -722521979);
            b = hh(b, c, d, a, k[6], 23, 76029189);
            a = hh(a, b, c, d, k[9], 4, -640364487);
            d = hh(d, a, b, c, k[12], 11, -421815835);
            c = hh(c, d, a, b, k[15], 16, 530742520);
            b = hh(b, c, d, a, k[2], 23, -995338651);

            a = ii(a, b, c, d, k[0], 6, -198630844);
            d = ii(d, a, b, c, k[7], 10, 1126891415);
            c = ii(c, d, a, b, k[14], 15, -1416354905);
            b = ii(b, c, d, a, k[5], 21, -57434055);
            a = ii(a, b, c, d, k[12], 6, 1700485571);
            d = ii(d, a, b, c, k[3], 10, -1894986606);
            c = ii(c, d, a, b, k[10], 15, -1051523);
            b = ii(b, c, d, a, k[1], 21, -2054922799);
            a = ii(a, b, c, d, k[8], 6, 1873313359);
            d = ii(d, a, b, c, k[15], 10, -30611744);
            c = ii(c, d, a, b, k[6], 15, -1560198380);
            b = ii(b, c, d, a, k[13], 21, 1309151649);
            a = ii(a, b, c, d, k[4], 6, -145523070);
            d = ii(d, a, b, c, k[11], 10, -1120210379);
            c = ii(c, d, a, b, k[2], 15, 718787259);
            b = ii(b, c, d, a, k[9], 21, -343485551);

            x[0] = add32(a, x[0]);
            x[1] = add32(b, x[1]);
            x[2] = add32(c, x[2]);
            x[3] = add32(d, x[3]);
        }

        function cmn(q, a, b, x, s, t) {
            a = add32(add32(a, q), add32(x, t));
            return add32((a << s) | (a >>> (32 - s)), b);
        }

        function ff(a, b, c, d, x, s, t) {
            return cmn((b & c) | ((~b) & d), a, b, x, s, t);
        }

        function gg(a, b, c, d, x, s, t) {
            return cmn((b & d) | (c & (~d)), a, b, x, s, t);
        }

        function hh(a, b, c, d, x, s, t) {
            return cmn(b ^ c ^ d, a, b, x, s, t);
        }

        function ii(a, b, c, d, x, s, t) {
            return cmn(c ^ (b | (~d)), a, b, x, s, t);
        }

        function md51(s) {
            var n = s.length,
                state = [1732584193, -271733879, -1732584194, 271733878],
                i;
            for (i = 64; i <= s.length; i += 64) {
                md5cycle(state, md5blk(s.substring(i - 64, i)));
            }
            s = s.substring(i - 64);
            var tail = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
            for (i = 0; i < s.length; i++)
                tail[i >> 2] |= s.charCodeAt(i) << ((i % 4) << 3);
            tail[i >> 2] |= 0x80 << ((i % 4) << 3);
            if (i > 55) {
                md5cycle(state, tail);
                for (i = 0; i < 16; i++) tail[i] = 0;
            }
            tail[14] = n * 8;
            md5cycle(state, tail);
            return state;
        }

        function md5blk(s) {
            var md5blks = [],
                i;
            for (i = 0; i < 64; i += 4) {
                md5blks[i >> 2] = s.charCodeAt(i) +
                    (s.charCodeAt(i + 1) << 8) +
                    (s.charCodeAt(i + 2) << 16) +
                    (s.charCodeAt(i + 3) << 24);
            }
            return md5blks;
        }

        function rhex(n) {
            var hex_chr = '0123456789abcdef'.split('');
            var s = '',
                j = 0;
            for (; j < 4; j++)
                s += hex_chr[(n >> (j * 8 + 4)) & 0x0F] +
                hex_chr[(n >> (j * 8)) & 0x0F];
            return s;
        }

        function hex(x) {
            for (var i = 0; i < x.length; i++)
                x[i] = rhex(x[i]);
            return x.join('');
        }

        function add32(a, b) {
            return (a + b) & 0xFFFFFFFF;
        }

        return hex(md51(str));
    }

    const sleep = ms => new Promise(r => setTimeout(r, ms));

    // Last.fm collapses a one-item list into a bare object instead of an array.
    const asArray = value => (Array.isArray(value) ? value : value ? [value] : []);

    // Spotify resets its profile now and then, taking local storage with it.
    // A copy beside the extension survives that, and every Spotify update.
    async function loadConfig() {
        try {
            const raw = localStorage.getItem(CONFIG_KEY);
            if (raw) {
                Object.assign(config, JSON.parse(raw));
                return;
            }
        } catch (e) {
            console.error('[lastfm] config unreadable', e);
        }

        try {
            const res = await fetch(CONFIG_FILE);
            if (!res.ok) {
                return;
            }
            Object.assign(config, await res.json());
            saveConfig();
            console.info('[lastfm] config restored from', CONFIG_FILE);
        } catch (e) {
            console.error('[lastfm] config file unreadable', e);
        }
    }

    function saveConfig() {
        localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
    }

    function configured() {
        return !!(config.apiKey && config.username);
    }

    function canWrite() {
        return !!(config.apiKey && config.sharedSecret && config.sessionKey);
    }

    function openDb() {
        return new Promise((resolve, reject) => {
            const req = indexedDB.open(DB_NAME, 1);
            req.onupgradeneeded = () => req.result.createObjectStore(STORE);
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }

    async function cacheRead() {
        const db = await openDb();
        return new Promise(resolve => {
            const req = db.transaction(STORE, 'readonly').objectStore(STORE).get(CACHE_ID);
            req.onsuccess = () => resolve(req.result || null);
            req.onerror = () => resolve(null);
        });
    }

    async function cacheWrite() {
        const db = await openDb();
        const payload = {
            plays: [...plays],
            loved: [...loved],
            lastScrobbleTs,
            syncedAt,
            username: config.username
        };
        return new Promise(resolve => {
            const tx = db.transaction(STORE, 'readwrite');
            tx.objectStore(STORE).put(payload, CACHE_ID);
            tx.oncomplete = () => resolve(true);
            tx.onerror = () => resolve(false);
        });
    }

    // Feat markers and punctuation differ between Spotify and Last.fm for the same track.
    function norm(value) {
        return (value || '')
            .toLowerCase()
            .replace(/[‘’‛]/g, "'")
            .replace(/[“”]/g, '"')
            .replace(/\s*[([][^)\]]*\b(feat|ft|featuring|with)\b[^)\]]*[)\]]/g, ' ')
            .replace(/[^\p{L}\p{N}\s]/gu, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    // Fallback only: "Song - 2011 Remaster" and "Song" are separate tracks on Last.fm.
    function stripSuffix(title) {
        return (title || '').replace(/\s+-\s+.*$/, '');
    }

    function makeKey(artist, title) {
        return norm(artist) + SEP + norm(title);
    }

    function lookup(artist, title) {
        const key = makeKey(artist, title);
        if (plays.has(key) || loved.has(key)) {
            return { key, plays: plays.get(key) || 0, loved: loved.has(key) };
        }

        const fallback = makeKey(artist, stripSuffix(title));
        if (fallback !== key && (plays.has(fallback) || loved.has(fallback))) {
            return { key: fallback, plays: plays.get(fallback) || 0, loved: loved.has(fallback) };
        }

        return { key, plays: 0, loved: false };
    }

    // 8 backend hiccup, 11/16 service down, 29 rate limited: all worth another go.
    const RETRYABLE = new Set([8, 11, 16, 29]);

    async function apiGet(params, attempts = MAX_ATTEMPTS) {
        const query = new URLSearchParams({ ...params, api_key: config.apiKey, format: 'json' });

        for (let attempt = 1; ; attempt++) {
            let data;
            try {
                const res = await fetch(`${API}?${query}`);
                data = await res.json();
            } catch (e) {
                if (attempt >= attempts) {
                    throw e;
                }
                await sleep(RETRY_BASE_MS * 2 ** (attempt - 1));
                continue;
            }

            if (!data.error) {
                return data;
            }
            if (!RETRYABLE.has(data.error) || attempt >= attempts) {
                throw new Error(`last.fm ${data.error}: ${data.message}`);
            }
            await sleep(RETRY_BASE_MS * 2 ** (attempt - 1));
        }
    }

    async function apiWrite(method, params) {
        const signed = { ...params, api_key: config.apiKey, method, sk: config.sessionKey };
        const sigBase = Object.keys(signed).sort().map(k => k + signed[k]).join('') + config.sharedSecret;
        const api_sig = await md5(unescape(encodeURIComponent(sigBase)));

        const res = await fetch(API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({ ...signed, api_sig, format: 'json' })
        });
        const data = await res.json();
        if (data.error) {
            throw new Error(`last.fm ${data.error}: ${data.message}`);
        }
        return data;
    }

    // A single bad page must not lose the other 80. Skip it and keep going.
    async function fetchAllPages(method, extract) {
        let page = 1;
        let totalPages = 1;
        let skipped = 0;

        do {
            try {
                const data = await apiGet({ method, user: config.username, limit: PAGE_SIZE, page });
                totalPages = extract(data, page);
            } catch (e) {
                skipped += 1;
                console.error(`[lastfm] ${method} page ${page} skipped`, e.message);
                if (skipped > MAX_SKIPPED_PAGES) {
                    throw new Error(`${method}: ${skipped} pages failed, giving up`);
                }
            }

            page += 1;
            if (page <= totalPages) {
                await sleep(REQUEST_SPACING_MS);
            }
        } while (page <= totalPages);

        return skipped;
    }

    async function fullSync(reason) {
        if (syncing || !configured()) {
            return;
        }
        syncing = true;

        try {
            plays.clear();
            loved.clear();

            // Loves are a few pages, plays can be a hundred: hearts first.
            const skippedLoved = await fetchAllPages('user.getLovedTracks', data => {
                const list = data.lovedtracks;
                for (const track of asArray(list.track)) {
                    loved.add(makeKey(track.artist.name, track.name));
                }
                return Number(list['@attr'].totalPages) || 1;
            });
            repaint(true);

            const skippedPlays = await fetchAllPages('user.getTopTracks', (data, page) => {
                const top = data.toptracks;
                for (const track of asArray(top.track)) {
                    plays.set(makeKey(track.artist.name, track.name), Number(track.playcount) || 0);
                }
                if (page === 1) {
                    Spicetify.showNotification(`Last.fm sync: ${top['@attr'].total} tracks (${reason})`);
                }
                if (page % REPAINT_EVERY_PAGES === 0) {
                    repaint(true);
                }
                return Number(top['@attr'].totalPages) || 1;
            });

            lastScrobbleTs = Math.floor(Date.now() / 1000);
            syncedAt = Date.now();
            await cacheWrite();
            repaint(true);

            const skipped = skippedPlays + skippedLoved;
            Spicetify.showNotification(
                `Last.fm ready: ${plays.size} tracks, ${loved.size} loved${skipped ? `, ${skipped} pages skipped` : ''}`
            );
        } catch (e) {
            console.error('[lastfm] full sync failed', e);
            Spicetify.showNotification(`Last.fm sync failed: ${e.message}`, true);
        } finally {
            syncing = false;
        }
    }

    async function scrobbleDelta() {
        if (syncing || !configured() || !lastScrobbleTs) {
            return;
        }

        try {
            const data = await apiGet({
                method: 'user.getRecentTracks',
                user: config.username,
                limit: 200,
                from: lastScrobbleTs + 1
            });

            const tracks = asArray(data.recenttracks?.track);
            let newest = lastScrobbleTs;
            let changed = false;

            for (const track of tracks) {
                if (track['@attr']?.nowplaying || !track.date) {
                    continue;
                }
                const key = makeKey(track.artist['#text'] || track.artist.name, track.name);
                plays.set(key, (plays.get(key) || 0) + 1);
                newest = Math.max(newest, Number(track.date.uts) || 0);
                changed = true;
            }

            if (changed) {
                lastScrobbleTs = newest;
                await cacheWrite();
                repaint(true);
            }
        } catch (e) {
            console.error('[lastfm] scrobble delta failed', e);
        }
    }

    async function lovedDelta() {
        if (syncing || !configured()) {
            return;
        }

        try {
            const data = await apiGet({ method: 'user.getLovedTracks', user: config.username, limit: 200, page: 1 });
            let changed = false;

            for (const track of asArray(data.lovedtracks?.track)) {
                const key = makeKey(track.artist.name, track.name);
                if (!loved.has(key)) {
                    loved.add(key);
                    changed = true;
                }
            }

            if (changed) {
                await cacheWrite();
                repaint(true);
            }
        } catch (e) {
            console.error('[lastfm] loved delta failed', e);
        }
    }

    async function toggleLove(artist, title, badge) {
        if (!canWrite()) {
            Spicetify.showNotification('Last.fm not connected, open the config first', true);
            return;
        }

        const state = lookup(artist, title);
        const method = state.loved ? 'track.unlove' : 'track.love';
        badge.dataset.busy = '1';

        try {
            await apiWrite(method, { artist: artist.trim(), track: title.trim() });
            if (state.loved) {
                loved.delete(state.key);
            } else {
                loved.add(state.key);
            }
            await cacheWrite();
            repaint(true);
        } catch (e) {
            console.error('[lastfm] love toggle failed', e);
            Spicetify.showNotification(`Last.fm: ${e.message}`, true);
        } finally {
            delete badge.dataset.busy;
        }
    }

    const HEART = '<svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true"><path d="M8 14.5 1.9 8.2A3.8 3.8 0 0 1 8 3.6a3.8 3.8 0 0 1 6.1 4.6z"/></svg>';

    function injectStyles() {
        if (document.getElementById('lastfm-loved-style')) {
            return;
        }

        const style = document.createElement('style');
        style.id = 'lastfm-loved-style';
        style.textContent = `
        .lastfm-loved-badge {
            display: inline-flex;
            align-items: center;
            color: var(--spice-subtext, #b3b3b3);
            opacity: .7;
            cursor: pointer;
            background: none;
            border: 0;
            padding: 0;
        }
        .lastfm-loved-badge:hover { opacity: 1; color: var(--spice-text, #fff); }
        .lastfm-loved-badge svg { fill: currentColor; }
        .lastfm-loved-badge[data-loved="1"] { color: var(--spice-button-active, #1ed760); opacity: 1; }
        .lastfm-loved-badge[data-busy="1"] { opacity: .4; pointer-events: none; }

        /* Unloved rows stay bare until hover, the way Spotify's own add button behaves. */
        .lastfm-loved-badge[data-loved="0"]:not(.lastfm-loved-nowplaying) {
            opacity: 0;
            pointer-events: none;
        }
        [role="row"]:hover .lastfm-loved-badge[data-loved="0"],
        [role="row"]:focus-within .lastfm-loved-badge[data-loved="0"] {
            opacity: .7;
            pointer-events: auto;
        }
        [role="row"]:hover .lastfm-loved-badge[data-loved="0"]:hover {
            opacity: 1;
            color: var(--spice-text, #fff);
        }
        .lastfm-loved-cell { display: flex; align-items: center; justify-content: center; }
        .lastfm-plays-cell {
            display: flex;
            align-items: center;
            justify-content: center;
            color: var(--spice-subtext, #b3b3b3);
            font-variant-numeric: tabular-nums;
        }
        .lastfm-column-head { justify-content: center; background: none; }
        .lastfm-column-head > div { display: flex; justify-content: center; width: 100%; background: none; }
        .lastfm-column-head span { background: none; color: inherit; padding: 0; margin: 0; }
        .lastfm-plays-cell > span { padding: 0; margin: 0; }
        .lastfm-loved-nowplaying { position: relative; top: -1px; left: -1px; }

        /* Spotify 1.2.98 ships no rules for the generic modal classes any more,
           so the config popup renders unpadded. Style it here rather than
           relying on the client. */
        .GenericModal > .main-embedWidgetGenerator-container {
            padding: 24px 32px 32px;
            border-radius: 8px;
            max-width: 520px;
            background: var(--spice-card, #282828);
        }
        .GenericModal .main-trackCreditsModal-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
            margin-bottom: 24px;
        }
        .GenericModal .main-trackCreditsModal-header h1 {
            margin: 0;
            font-size: 24px;
            line-height: 1.2;
        }
        .GenericModal .main-trackCreditsModal-closeBtn {
            flex: 0 0 auto;
            width: 32px;
            height: 32px;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 0;
            border: 0;
            border-radius: 50%;
            background: none;
            color: var(--spice-subtext, #b3b3b3);
            cursor: pointer;
        }
        .GenericModal .main-trackCreditsModal-closeBtn:hover {
            color: var(--spice-text, #fff);
            background: var(--spice-button-disabled, #535353);
        }
        .GenericModal .main-trackCreditsModal-closeBtn svg { fill: currentColor; }
        .GenericModal .main-trackCreditsModal-mainSection { overflow: visible; }
        `;
        document.head.appendChild(style);
    }

    // Album pages print the artist once, beside the album title.
    function pageArtist() {
        const path = Spicetify.Platform?.History?.location?.pathname || '';
        if (!/^\/(album|artist)\//.test(path)) {
            return '';
        }

        for (let el = document.querySelector('main h1'); el; el = el.parentElement) {
            const link = el.querySelector?.('a[href^="/artist/"]');
            if (link) {
                return link.textContent.trim();
            }
        }
        return '';
    }

    // Artist pages carry no per-row link and no usable heading, but every row has
    // a "Play <title> by <artist>" control to read the artist back out of.
    function rowArtistFromLabel(row, title) {
        const label = [...row.querySelectorAll('button')]
            .map(button => button.getAttribute('aria-label'))
            .find(value => value && value.includes(title));
        if (!label) {
            return '';
        }

        const tail = label.slice(label.indexOf(title) + title.length).trim();
        return tail.replace(/^\S+\s+/, '').trim();
    }

    function readRow(row) {
        const cells = [...row.querySelectorAll('[role="gridcell"]')];
        if (cells.length < 2) {
            return null;
        }

        const titleCell = row.querySelector('[role="gridcell"][aria-colindex="2"]') || cells[1];
        const titleNode = titleCell.querySelector('div[data-encore-id="text"]');
        if (!titleNode) {
            return null;
        }

        const title = titleNode.textContent.trim();
        const artistLink = titleCell.querySelector('a[href^="/artist/"]');
        const artist = (artistLink?.textContent || rowArtistFromLabel(row, title) || pageArtist() || '')
            .split(/\s*,\s*/)[0]
            .trim();

        if (!artist || !title) {
            return null;
        }

        const durationCell = cells.filter(c => !c.classList.contains('lastfm-loved-cell') && !c.classList.contains('lastfm-plays-cell')).pop();

        // Match whatever encore text class the duration uses, so the count tracks Spotify's own sizing.
        const sibling = durationCell.querySelector('[data-encore-id="text"]');

        return { artist, title, durationCell, textClass: sibling ? sibling.className : '' };
    }

    // Spotify keeps the track list layout in an inline custom property, so two extra
    // tracks before [last] give real columns without touching any obfuscated class.
    function ensureColumns(grid) {
        const template = grid.style.getPropertyValue('--grid-template-columns');
        if (!template || !template.includes('[last]')) {
            return false;
        }
        if (!template.includes('[lfmLoved]')) {
            grid.style.setProperty(
                '--grid-template-columns',
                template.replace('[last]', `[lfmLoved] ${LOVED_COLUMN} [lfmPlays] ${PLAYS_COLUMN} [last]`)
            );
        }
        return true;
    }

    // Plain text, no button: these columns do not sort, and an unstyled button
    // renders with the browser's default chrome whenever the model has none to copy.
    function makeHeaderCell(model, label) {
        const cell = document.createElement('div');
        cell.className = `${model.className} lastfm-column-head`;
        cell.setAttribute('role', 'columnheader');
        cell.setAttribute('aria-sort', 'none');
        cell.tabIndex = -1;

        const inner = document.createElement('div');
        const text = document.createElement('span');
        const modelText = model.querySelector('span[data-encore-id="text"]');
        text.className = modelText ? modelText.className : '';
        text.setAttribute('data-encore-id', 'text');
        text.textContent = label;

        inner.appendChild(text);
        cell.appendChild(inner);
        return cell;
    }

    function ensureHeader(grid) {
        const headers = [...grid.querySelectorAll('[role="columnheader"]')];
        if (!headers.length || headers.some(h => h.classList.contains('lastfm-column-head'))) {
            return;
        }

        const last = headers[headers.length - 1];
        const model = headers.find(h => h.querySelector('span[data-encore-id="text"]')) || last;

        last.before(makeHeaderCell(model, 'Loved'));
        last.before(makeHeaderCell(model, 'Your plays'));

        const columns = headers.length + 2;
        grid.setAttribute('aria-colcount', String(columns));
        [...grid.querySelectorAll('[role="columnheader"]')].forEach((cell, index) => {
            cell.setAttribute('aria-colindex', String(index + 1));
        });
    }

    function makeHeart(className) {
        const button = document.createElement('button');
        button.className = className;
        button.innerHTML = HEART;
        return button;
    }

    function decorate(row) {
        const info = readRow(row);
        if (!info) {
            return;
        }

        const state = lookup(info.artist, info.title);
        const stamp = `${state.key}|${state.plays}|${state.loved ? 1 : 0}`;
        if (row.dataset.lastfmStamp === stamp) {
            return;
        }
        row.dataset.lastfmStamp = stamp;

        let lovedCell = row.querySelector('.lastfm-loved-cell');
        let playsCell = row.querySelector('.lastfm-plays-cell');

        if (!lovedCell) {
            lovedCell = document.createElement('div');
            lovedCell.className = 'lastfm-loved-cell';
            lovedCell.setAttribute('role', 'gridcell');
            lovedCell.appendChild(makeHeart('lastfm-loved-badge'));

            playsCell = document.createElement('div');
            playsCell.className = 'lastfm-plays-cell';
            playsCell.setAttribute('role', 'gridcell');

            info.durationCell.before(lovedCell);
            info.durationCell.before(playsCell);
        }

        const badge = lovedCell.querySelector('.lastfm-loved-badge');
        badge.onclick = event => {
            event.stopPropagation();
            event.preventDefault();
            toggleLove(info.artist, info.title, badge);
        };
        badge.dataset.loved = state.loved ? '1' : '0';
        badge.title = state.loved ? 'Loved on Last.fm, click to unlove' : 'Not loved on Last.fm, click to love';

        // The encore class carries its own padding, so it goes on the span, not the cell.
        let count = playsCell.querySelector('span');
        if (!count) {
            count = document.createElement('span');
            playsCell.appendChild(count);
        }
        count.className = info.textClass;
        count.textContent = state.plays || '';
        playsCell.title = `${state.plays} plays on Last.fm`;
    }

    function nowPlayingTrack() {
        const item = Spicetify.Player?.data?.item;
        if (!item) {
            return null;
        }
        const artist = item.metadata?.artist_name || item.artists?.[0]?.name;
        const title = item.metadata?.title || item.name;
        return artist && title ? { artist, title } : null;
    }

    function decorateNowPlaying() {
        // Spotify 1.3.8 renamed it to now-playing-widget-v2.
        const bar = document.querySelector('[data-testid^="now-playing-widget"]');
        const track = nowPlayingTrack();
        if (!bar || !track) {
            return;
        }

        const plus = [...bar.querySelectorAll('button')]
            .find(b => /add to playlist|save to your library|liked songs/i.test(b.getAttribute('aria-label') || ''));
        if (!plus) {
            return;
        }

        const badge = bar.querySelector('.lastfm-loved-nowplaying')
            || makeHeart('lastfm-loved-badge lastfm-loved-nowplaying');

        // Spotify re-renders the button row and leaves the heart in front, so re-anchor it every scan.
        const row = plus.closest('[data-npb-secondary]') || plus.parentElement;
        let anchor = plus;
        while (anchor.parentElement !== row) {
            anchor = anchor.parentElement;
        }
        if (anchor.nextElementSibling !== badge) {
            anchor.after(badge);
        }

        const state = lookup(track.artist, track.title);
        badge.onclick = event => {
            event.stopPropagation();
            event.preventDefault();
            toggleLove(track.artist, track.title, badge);
        };
        badge.dataset.loved = state.loved ? '1' : '0';
        badge.title = `${state.plays} plays on Last.fm, click to ${state.loved ? 'unlove' : 'love'}`;
    }

    function scan() {
        if (!configured()) {
            return;
        }

        for (const grid of document.querySelectorAll('[role="grid"]')) {
            if (ensureColumns(grid)) {
                ensureHeader(grid);
            }
        }

        for (const row of document.querySelectorAll('div[role="row"][aria-rowindex]')) {
            decorate(row);
        }

        decorateNowPlaying();
    }

    let queued = 0;

    // A timer, not requestAnimationFrame: Chromium pauses rAF while the window is
    // hidden or occluded, which left every row undecorated in the background.
    function repaint(force) {
        if (force) {
            for (const row of document.querySelectorAll('[data-lastfm-stamp]')) {
                delete row.dataset.lastfmStamp;
            }
        }
        if (queued) {
            return;
        }
        queued = setTimeout(() => {
            queued = 0;
            scan();
        }, REPAINT_DEBOUNCE_MS);
    }

    async function connect(apiKey, sharedSecret) {
        config.apiKey = apiKey;
        config.sharedSecret = sharedSecret;

        const token = (await apiGet({ method: 'auth.getToken' })).token;
        const url = `${AUTH_URL}?api_key=${apiKey}&token=${token}`;

        window.open(url, '_blank');
        Spicetify.showNotification('Approve the extension on last.fm, waiting...');

        const deadline = Date.now() + AUTH_TIMEOUT_MS;
        const sigBase = `api_key${apiKey}methodauth.getSessiontoken${token}${sharedSecret}`;
        const api_sig = await md5(unescape(encodeURIComponent(sigBase)));

        while (Date.now() < deadline) {
            await sleep(AUTH_POLL_MS);
            try {
                const data = await apiGet({ method: 'auth.getSession', token, api_sig });
                config.username = data.session.name;
                config.sessionKey = data.session.key;
                saveConfig();
                Spicetify.showNotification(`Last.fm connected as ${config.username}`);
                fullSync('first run');
                return true;
            } catch (e) {
                // Token stays unauthorized until the browser approval lands.
            }
        }

        Spicetify.showNotification('Last.fm authorization timed out', true);
        return false;
    }

    function field(label, value, type = 'text') {
        return `
        <label style="display:block;margin-bottom:12px">
            <span style="display:block;margin-bottom:4px;color:var(--spice-subtext)">${label}</span>
            <input type="${type}" value="${value}" data-lastfm-field="${label}"
                style="width:100%;padding:8px;background:var(--spice-card,#282828);border:1px solid var(--spice-button-disabled,#535353);color:var(--spice-text,#fff);border-radius:4px">
        </label>`;
    }

    function openConfig() {
        const content = document.createElement('div');
        content.innerHTML = `
        ${field('API key', config.apiKey)}
        ${field('Shared secret', config.sharedSecret, 'password')}
        <div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap">
            <button data-lastfm-action="connect" class="main-buttons-button" style="padding:8px 16px;border-radius:16px;border:0;background:var(--spice-button,#1ed760);color:#000;cursor:pointer">Connect</button>
            <button data-lastfm-action="resync" style="padding:8px 16px;border-radius:16px;border:1px solid var(--spice-button-disabled,#535353);background:none;color:var(--spice-text,#fff);cursor:pointer">Full resync</button>
        </div>
        <p data-lastfm-status style="margin-top:16px;color:var(--spice-subtext)"></p>`;

        const status = content.querySelector('[data-lastfm-status]');
        const inputs = [...content.querySelectorAll('input')];

        const describe = () => {
            status.textContent = configured()
                ? `${config.username}: ${plays.size} tracks cached, ${loved.size} loved, synced ${syncedAt ? new Date(syncedAt).toLocaleString() : 'never'}`
                : 'Not connected. Create an API account at last.fm/api/account/create, paste the key and secret, then press Connect.';
        };
        describe();

        content.querySelector('[data-lastfm-action="connect"]').onclick = async () => {
            status.textContent = 'Opening last.fm for approval...';
            await connect(inputs[0].value.trim(), inputs[1].value.trim());
            describe();
        };

        content.querySelector('[data-lastfm-action="resync"]').onclick = async () => {
            status.textContent = 'Syncing...';
            await fullSync('manual');
            describe();
        };

        Spicetify.PopupModal.display({ title: 'Last.fm loved', content, isLarge: true });
    }

    async function init() {
        await loadConfig();
        injectStyles();

        const cached = await cacheRead();
        if (cached && cached.username === config.username) {
            for (const [k, v] of cached.plays) {
                plays.set(k, v);
            }
            for (const k of cached.loved) {
                loved.add(k);
            }
            lastScrobbleTs = cached.lastScrobbleTs || 0;
            syncedAt = cached.syncedAt || 0;
        }

        new Spicetify.Menu.Item('Last.fm loved', false, openConfig).register();

        Spicetify.lastfmLoved = { plays, loved, lookup, pageArtist, readRow, fullSync, repaint };

        new MutationObserver(() => repaint(false)).observe(document.body, { childList: true, subtree: true });
        Spicetify.Player.addEventListener('songchange', () => repaint(false));
        repaint(true);

        // Cached rows are already on screen, so the refresh can wait until
        // Spotify has finished starting rather than firing 80+ requests into it.
        if (configured() && (!plays.size || Date.now() - syncedAt > FULL_SYNC_MAX_AGE_MS)) {
            setTimeout(() => fullSync(plays.size ? 'cache stale' : 'first run'), STARTUP_SYNC_DELAY_MS);
        }

        setTimeout(() => {
            setInterval(scrobbleDelta, SCROBBLE_POLL_MS);
            setInterval(lovedDelta, LOVED_POLL_MS);
        }, STARTUP_SYNC_DELAY_MS);
    }

    init();
})();
