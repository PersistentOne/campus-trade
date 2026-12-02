/**
 * 校园闲置 · 公共脚本（无第三方依赖）
 * 提供：接口请求、登录态、HTML 转义、图标、商品卡片渲染、toast / 确认弹窗、
 *       悬浮导航与底部标签栏（含玻璃"透镜"滑动）、指针高光
 */
(function (w) {
    'use strict';

    var LOGIN_KEY = 'trade_login_user';
    var LOGOUT_KEY = 'trade_logged_out';
    var WATERMARK = 'PersistentOne';
    var DEFAULT_USER = {id: 1, username: 'PersistentOne', studentId: null, phone: null};
    var DEMO = w.__DEMO__ || null;
    try {
        document.documentElement.setAttribute('data-watermark', WATERMARK);
        if (!Object.getOwnPropertyDescriptor(w, '__TRADE_WATERMARK__')) {
            Object.defineProperty(w, '__TRADE_WATERMARK__', {value: WATERMARK, writable: false, configurable: false});
        }
    } catch (e) {}          // 单文件演示版：页面内嵌、数据在浏览器里，地址用 #/页面.html?参数 表示

    /** 当前"虚拟地址"：正常部署时就是 location，演示版取自 hash */
    function loc() {
        if (!DEMO) return {pathname: location.pathname, search: location.search, href: location.href, origin: location.origin};
        var h = (location.hash || '').replace(/^#\/?/, '') || 'index.html';
        var u = new URL(h, 'http://demo.local/');
        return {pathname: u.pathname, search: u.search, href: u.href, origin: u.origin};
    }
    function resolveUrl(href, base) { return new URL(href, base || (DEMO ? 'http://demo.local/' : location.href)); }

    var CATEGORIES = {
        book: {name: '教材书籍', icon: '📚'},
        electronic: {name: '数码电子', icon: '🎧'},
        daily: {name: '生活用品', icon: '🛋️'},
        sport: {name: '运动器材', icon: '🏸'},
        clothes: {name: '服饰鞋包', icon: '👟'},
        appliance: {name: '小家电', icon: '🔌'},
        instrument: {name: '乐器文娱', icon: '🎸'},
        bike: {name: '出行代步', icon: '🚲'},
        game: {name: '游戏玩具', icon: '🎮'},
        other: {name: '其他', icon: '📦'}
    };

    var STATUS = {
        0: {text: '待审核', cls: 'chip-pending'},
        1: {text: '在售', cls: 'chip-on'},
        2: {text: '已成交', cls: 'chip-sold'},
        3: {text: '已下架', cls: 'chip-off'}
    };

    /* ---------- 图标（线性，风格接近 SF Symbols） ---------- */

    var ICONS = {
        home: '<path d="M4 11.2 12 4.5l8 6.7V19a1.5 1.5 0 0 1-1.5 1.5H15v-5.2H9v5.2H5.5A1.5 1.5 0 0 1 4 19z"/>',
        grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8"/>' +
            '<rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8"/>',
        plus: '<path d="M12 5v14M5 12h14"/>',
        person: '<circle cx="12" cy="8.2" r="3.8"/><path d="M4.5 20c.6-3.6 3.6-5.5 7.5-5.5s6.9 1.9 7.5 5.5"/>',
        search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="m20 20-4.7-4.7"/>',
        heart: '<path d="M12 19.8S4.2 15.2 4.2 9.6A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.8 2.3c0 5.6-7.8 10.2-7.8 10.2z"/>',
        back: '<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>',
        chevron: '<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>',
        check: '<circle cx="12" cy="12" r="9"/><path d="m8 12.4 2.8 2.8L16 9.6"/>',
        x: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6m0-6-6 6"/>',
        image: '<rect x="3.5" y="5" width="17" height="14" rx="3.5"/><circle cx="9" cy="10.5" r="1.6"/><path d="m4.5 17 4.8-4.3 3.4 3 2.6-2.2 4.2 3.5"/>',
        tag: '<path d="M12.4 4H19a1 1 0 0 1 1 1v6.6a1 1 0 0 1-.3.7l-7.4 7.4a1.5 1.5 0 0 1-2.1 0l-5.6-5.6a1.5 1.5 0 0 1 0-2.1l7.4-7.4a1 1 0 0 1 .7-.3z"/><circle cx="16" cy="8" r="1.2"/>'
    };

    function icon(name, cls) {
        return '<svg class="icon' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
    }

    /** 把页面里 <i data-icon="search"></i> 替换成对应的 SVG */
    function hydrate() {
        Array.prototype.forEach.call(document.querySelectorAll('[data-icon]'), function (el) {
            el.outerHTML = icon(el.getAttribute('data-icon'), el.getAttribute('class') || '');
        });
    }

    /* ---------- 基础工具 ---------- */

    /** 转义文本，所有拼进 HTML 的用户数据都必须经过它（防 XSS） */
    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c];
        });
    }

    function query(name) {
        return new URLSearchParams(loc().search).get(name) || '';
    }

    function pad(n) {
        return n < 10 ? '0' + n : n;
    }

    function fmtDate(str) {
        if (!str) return '-';
        var d = new Date(String(str).replace(' ', 'T'));
        if (isNaN(d.getTime())) return esc(str);
        return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
    }

    /** 相对时间：刚刚 / x 分钟前 / x 小时前 / x 天前 / 日期。服务端时间按 GMT+8 解析 */
    function timeAgo(str) {
        if (!str) return '';
        var s = String(str).replace(' ', 'T');
        if (!/[zZ]|[+-]\d\d:?\d\d$/.test(s)) s += '+08:00';
        var sec = (Date.now() - new Date(s).getTime()) / 1000;
        if (isNaN(sec)) return '';
        if (sec < 60) return '刚刚';
        if (sec < 3600) return Math.floor(sec / 60) + ' 分钟前';
        if (sec < 86400) return Math.floor(sec / 3600) + ' 小时前';
        if (sec < 86400 * 30) return Math.floor(sec / 86400) + ' 天前';
        return fmtDate(str).slice(0, 10);
    }

    /** 整数不带小数，否则保留两位 */
    function fmtPrice(p) {
        var n = Number(p);
        if (isNaN(n)) return '0';
        return n % 1 === 0 ? String(n) : n.toFixed(2);
    }

    /** 文本价格（列表行、详情页） */
    function priceTag(p, large) {
        return '<span class="price' + (large ? ' price-lg' : '') + '"><small>¥</small>' + fmtPrice(p) + '</span>';
    }

    /** 叠在商品图上的玻璃价格胶囊 */
    function pricePill(p) {
        return '<span class="price-pill glass"><small>¥</small>' + fmtPrice(p) + '</span>';
    }

    function category(key) {
        return CATEGORIES[key] || {name: '其他', icon: '📦'};
    }

    function statusChip(status) {
        var s = STATUS[status] || {text: '未知', cls: 'chip-off'};
        return '<span class="chip ' + s.cls + '">' + s.text + '</span>';
    }

    /** 用用户名生成稳定的头像渐变色（只含数字，可安全放进 style） */
    function avatarStyle(name) {
        var n = String(name || '?'), h = 0, i;
        for (i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) % 360;
        return 'background:linear-gradient(135deg,hsl(' + h + ' 85% 66%),hsl(' + ((h + 35) % 360) + ' 80% 50%))';
    }

    function initial(name) {
        return esc((Array.from(String(name || '?'))[0] || '?').toUpperCase());
    }

    /* ---------- 接口请求 ---------- */

    /**
     * api(path, { method, params, form, json, file })
     * 成功（code=200）resolve 完整响应 {code,msg,data}；业务失败 reject Error(msg)；网络失败 reject Error 且 err.network=true
     */
    function api(path, opt) {
        opt = opt || {};
        var url = path;
        var init = {method: opt.method || 'GET', headers: {}};
        if (opt.params) {
            var qs = new URLSearchParams();
            Object.keys(opt.params).forEach(function (k) {
                var v = opt.params[k];
                if (v !== undefined && v !== null && v !== '') qs.append(k, v);
            });
            if (qs.toString()) url += '?' + qs.toString();
        }
        if (opt.form) {
            init.body = new URLSearchParams(opt.form);
        } else if (opt.json) {
            init.headers['Content-Type'] = 'application/json;charset=UTF-8';
            init.body = JSON.stringify(opt.json);
        } else if (opt.file) {
            init.body = opt.file;
        }
        return fetch(url, init).then(function (r) { return r.json(); }).then(null, function () {
            var e = new Error('网络连接异常，请稍后再试');
            e.network = true;
            throw e;
        }).then(function (res) {
            if (res && res.code === 200) {
                // 任何商品写操作（发布 / 编辑 / 上下架 / 删除）成功后，标记数据已变：首页、列表缓存据此重新拉取
                if (init.method !== 'GET' && /^\/goods\//.test(path)) dataRev++;
                return res;
            }
            var e = new Error((res && res.msg) || '请求失败');
            e.code = res && res.code;
            throw e;
        });
    }

    /** 统一的失败提示 */
    function fail(err) {
        toast(err && err.message ? err.message : '操作失败', 'err');
    }

    /* ---------- 登录态 ---------- */

    var memUser = null, memLoggedOut = false, dataRev = 0;

    function getUser() {
        try {
            if (localStorage.getItem(LOGOUT_KEY) === '1') return null;
            var s = localStorage.getItem(LOGIN_KEY);
            if (s) {
                var u = JSON.parse(s);
                if (u && u.username === 'zhangsan') {
                    u.username = DEFAULT_USER.username;
                    u.studentId = DEFAULT_USER.studentId;
                    u.phone = DEFAULT_USER.phone;
                    localStorage.setItem(LOGIN_KEY, JSON.stringify(u));
                }
                return u;
            }
        } catch (e) {
            if (memLoggedOut) return null;
            if (memUser) return memUser;
        }
        if (memLoggedOut) return null;
        return memUser || {id: DEFAULT_USER.id, username: DEFAULT_USER.username, studentId: DEFAULT_USER.studentId, phone: DEFAULT_USER.phone};
    }

    function setUser(u) {
        memLoggedOut = false;
        memUser = {id: u.id, username: u.username, studentId: u.studentId || null, phone: u.phone || null};
        try {
            localStorage.removeItem(LOGOUT_KEY);
            localStorage.setItem(LOGIN_KEY, JSON.stringify(memUser));
        } catch (e) { /* ignore */ }
    }

    function logout() {
        memUser = null;
        memLoggedOut = true;
        try {
            localStorage.removeItem(LOGIN_KEY);
            localStorage.setItem(LOGOUT_KEY, '1');
        } catch (e) { /* ignore */ }
    }

    /** 页面需要登录：未登录则跳转登录页（登录后回到当前页），返回当前用户或 null */
    function requireLogin() {
        var u = getUser();
        if (!u) {
            var back = loc().pathname.split('/').pop() + loc().search;
            go('login.html?redirect=' + encodeURIComponent(back), {replace: true});
            return null;
        }
        return u;
    }

    /** 登录后的跳转地址只允许站内页面，防止开放重定向 */
    function safeRedirect(url) {
        return /^[\w-]+\.html(\?[\w=&%.-]*)?$/.test(url || '') ? url : 'index.html';
    }

    /* ---------- 商品展示 ---------- */

    function safeImg(url) {
        if (DEMO && /^data:image\/(png|jpe?g|gif|webp|bmp|svg\+xml)[;,]/.test(url || '')) return url;   // 演示版的图片存在浏览器里
        return url && (url.indexOf('/upload/') === 0 || /^https?:\/\//.test(url)) ? url : '';
    }

    /** 商品图：有图显示图片，无图或加载失败显示分类占位 */
    function mediaHtml(item) {
        var c = category(item.category);
        // 没有上传图片时的分类占位：按商品序号错开画幅 / 图标大小 / 倾角，列表不再是一排一模一样的方块
        var n = parseInt(item.id, 10) || 0;
        function rr(k, lo, hi) { var x = Math.sin((n + 1) * 12.9898 + k * 78.233) * 43758.5453; x -= Math.floor(x); return lo + (hi - lo) * x; }
        var ph = '<div class="ph-wrap cat-' + esc(item.category) + '" style="--ar:' + rr(1, 1, 1.6).toFixed(2) + ';--sc:' + rr(2, .8, 1.35).toFixed(2) +
            ';--rot:' + Math.round(rr(3, -12, 12)) + 'deg;--dx:' + Math.round(rr(4, -60, 60)) + "%;--dy:" + Math.round(rr(5, -40, 40)) + '%"><span class="ph">' + c.icon + '</span></div>';
        var src = safeImg(item.imgUrl);
        return src ? '<img src="' + esc(src) + '" alt="' + esc(item.title) + '" decoding="async" data-cat="' + esc(item.category) + '">' : ph;
    }

    function cardHtml(item) {
        var owner = item.ownerName || '匿名';
        return '<a class="card" href="goodsDetail.html?id=' + encodeURIComponent(item.id) + '">' +
            '<div class="card-media">' + mediaHtml(item) +
            '<span class="chip-glass glass">' + esc(category(item.category).name) + '</span>' + pricePill(item.price) + '</div>' +
            '<div class="card-body">' +
            '<h3 class="card-title" title="' + esc(item.title) + '">' + esc(item.title) + '</h3>' +
            '<p class="card-desc">' + esc(item.description || '暂未填写物品说明') + '</p>' +
            '<div class="card-foot"><span class="mini-avatar" style="' + avatarStyle(owner) + '">' + initial(owner) + '</span>' +
            '<span class="owner">' + esc(owner) + '</span><time>' + esc(timeAgo(item.createTime)) + '</time></div>' +
            '</div></a>';
    }

    function skeletons(n, cls) {
        return new Array(n + 1).join('<div class="skeleton' + (cls ? ' ' + cls : '') + '"></div>');
    }

    function emptyHtml(emoji, text, linkHtml) {
        return '<div class="empty"><span class="empty-icon glass">' + emoji + '</span><p>' + text + '</p>' + (linkHtml || '') + '</div>';
    }

    // 图片加载失败时换成分类占位（error 事件不冒泡，需在捕获阶段监听）
    document.addEventListener('error', function (e) {
        var t = e.target;
        if (t && t.tagName === 'IMG' && t.hasAttribute('data-cat')) {
            var c = category(t.getAttribute('data-cat'));
            var box = document.createElement('div');
            box.className = 'ph-wrap cat-' + t.getAttribute('data-cat');
            box.innerHTML = '<span class="ph">' + c.icon + '</span>';
            if (t.parentNode) t.parentNode.replaceChild(box, t);
        }
    }, true);

    /** 分页条：首页、末页、当前页前后各 2 页，其余用省略号 */
    /** 滑动高亮块：跟随 box 里满足 sel 的元素，位置变化时用弹簧动画滑过去（可横向滚动的容器会自动把目标滚到中间） */
    function pill(box, sel, prev) {
        var ind = document.createElement('span');
        ind.className = 'pill-ind';
        box.insertBefore(ind, box.firstChild);
        box.classList.add('has-pill');
        var cur = null;
        function geo(el) { return {x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight}; }
        function set(g, animate) {
            ind.style.transition = animate ? '' : 'none';
            ind.style.width = g.w + 'px';
            ind.style.height = g.h + 'px';
            ind.style.transform = 'translate(' + g.x + 'px,' + g.y + 'px)';
            ind.style.opacity = '1';
            if (!animate) { void ind.offsetWidth; ind.style.transition = ''; }
        }
        function update(animate, from) {
            var el = box.querySelector(sel);
            if (!el || !box.offsetWidth) { ind.style.opacity = '0'; cur = null; return; }
            var g = geo(el);
            if (from) { set(from, false); void ind.offsetWidth; }
            set(g, animate !== false && (!!cur || !!from));
            cur = g;
            if (box.scrollWidth > box.clientWidth + 2) {
                var left = Math.max(0, g.x - (box.clientWidth - g.w) / 2);
                if (animate !== false) box.scrollTo({left: left, behavior: 'smooth'});
                else box.scrollLeft = left;
            }
        }
        update(false, prev);
        if (prev) update(true, prev);
        if (document.fonts && document.fonts.status === 'loading') document.fonts.ready.then(function () { if (!ind.getAnimations().length) update(false); });
        if (w.ResizeObserver) {
            var lastW = box.offsetWidth;   // ResizeObserver 首次回调会立即触发，别让它打断刚开始的滑动动画
            new ResizeObserver(function () {
                if (box.offsetWidth !== lastW) { lastW = box.offsetWidth; update(false); }
            }).observe(box);
        }
        return {update: update, geo: function () { return cur; }};
    }

    function renderPager(el, page, onGo) {
        var oldInd = el.querySelector('.pill-ind'), prevCur = el.__cur || null;
        if (oldInd && el.__cur === undefined) prevCur = null;
        el.innerHTML = '';
        el.__cur = null;
        if (!page || page.pages <= 1) return;
        function btn(label, target, opts) {
            var b = document.createElement('button');
            b.type = 'button';
            b.textContent = label;
            opts = opts || {};
            if (opts.disabled) b.disabled = true;
            if (opts.current) b.setAttribute('aria-current', 'page');
            else b.addEventListener('click', function () { onGo(target); });
            el.appendChild(b);
        }
        function gap() {
            var s = document.createElement('span');
            s.className = 'gap';
            s.textContent = '…';
            el.appendChild(s);
        }
        var cur = page.pageNum, last = page.pages;
        btn('上一页', cur - 1, {disabled: cur <= 1});
        for (var i = 1; i <= last; i++) {
            if (i === 1 || i === last || Math.abs(i - cur) <= 2) {
                btn(String(i), i, {current: i === cur});
            } else if (i === cur - 3 || i === cur + 3) {
                gap();
            }
        }
        btn('下一页', cur + 1, {disabled: cur >= last});
        var pg = pill(el, '[aria-current="page"]', prevCur);
        el.__cur = pg.geo();
    }

    /* ---------- toast / 确认弹窗 ---------- */

    function toast(msg, type, key) {
        var box = document.getElementById('toasts');
        if (!box) {
            box = document.createElement('div');
            box.id = 'toasts';
            box.className = 'toasts';
            box.setAttribute('role', 'status');
            document.body.appendChild(box);
        }
        // 同一类提示只保留最新一条（如连续点收藏），相同文字也合并
        var k = key || (type + ':' + msg);
        Array.prototype.forEach.call(box.querySelectorAll('.toast'), function (old) {
            if (old.getAttribute('data-key') === k) { clearTimeout(old.__timer); old.remove(); }
        });
        var t = document.createElement('div');
        t.setAttribute('data-key', k);
        t.className = 'toast glass' + (type === 'err' ? ' toast-err' : type === 'ok' ? ' toast-ok' : '');
        t.innerHTML = (type === 'err' ? icon('x') : type === 'ok' ? icon('check') : '') + '<span></span>';
        t.lastChild.textContent = msg;
        box.appendChild(t);
        if (type === 'err') pulse(document.querySelector('.auth, .form-card'), 'shake');
        t.__timer = setTimeout(function () {
            t.classList.add('out');
            setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 300);
        }, type === 'err' ? 3800 : 2400);
    }

    /** confirmBox(标题, 说明, 确认按钮文字, 是否危险操作) -> Promise<boolean> */
    function confirmBox(title, text, okText, danger) {
        return new Promise(function (resolve) {
            var mask = document.createElement('div');
            mask.className = 'modal-mask';
            mask.innerHTML = '<div class="modal glass glass-thick" role="dialog" aria-modal="true"><h3>' + esc(title) + '</h3>' +
                (text ? '<p>' + esc(text) + '</p>' : '') +
                '<div class="actions"><button type="button" class="btn btn-glass" data-v="0">取消</button>' +
                '<button type="button" class="btn ' + (danger ? 'btn-danger' : '') + '" data-v="1">' + esc(okText || '确定') + '</button></div></div>';
            function done(v) {
                document.removeEventListener('keydown', onKey);
                mask.classList.add('out');
                setTimeout(function () { mask.remove(); }, 230);
                resolve(v);
            }
            function onKey(e) { if (e.key === 'Escape') done(false); }
            mask.addEventListener('click', function (e) {
                if (e.target === mask) done(false);
                var b = e.target.closest ? e.target.closest('[data-v]') : null;
                if (b) done(b.getAttribute('data-v') === '1');
            });
            document.addEventListener('keydown', onKey);
            document.body.appendChild(mask);
            mask.querySelector('[data-v="1"]').focus();
        });
    }

    /* ---------- 导航：悬浮玻璃胶囊 + 手机底部标签栏 ---------- */

    function ssGet(key) {
        try { return JSON.parse(sessionStorage.getItem(key)); } catch (e) { return null; }
    }

    function ssSet(key, val) {
        try {
            if (val) sessionStorage.setItem(key, JSON.stringify(val));
            else sessionStorage.removeItem(key);
        } catch (e) { /* ignore */ }
    }

    function setInd(ind, x, wd, animate) {
        ind.style.transition = animate ? '' : 'none';
        ind.style.width = wd + 'px';
        ind.style.transform = 'translateX(' + x + 'px)';
        ind.style.opacity = '1';
        if (!animate) {
            void ind.offsetWidth;
            ind.style.transition = '';
        }
    }

    /**
     * 把玻璃"透镜"放到当前页对应的菜单项上。
     * 跨页面跳转时，透镜先停在上一个页面的位置，再滑到新位置，保持视觉连续。
     */
    function placeInd(nav, fromStorage, animate) {
        var ind = nav.querySelector('.nav-ind');
        if (!ind || !nav.offsetWidth) return;       // 当前断点下该导航不可见
        var key = 'trade_ind_' + nav.getAttribute('data-nav');
        var cur = nav.querySelector('a[aria-current]');
        if (!cur) {
            ind.style.opacity = '0';
            ssSet(key, null);
            return;
        }
        var x = cur.offsetLeft, wd = cur.offsetWidth;
        if (animate !== false && !fromStorage) {
            // 站内跳转：从当前位置滑过去；若之前是隐藏的，直接出现在目标处
            setInd(ind, x, wd, ind.style.opacity !== '0' && ind.style.opacity !== '');
            ssSet(key, {x: x, w: wd});
            return;
        }
        var prev = fromStorage ? ssGet(key) : null;
        if (prev && prev.w && (prev.x !== x || prev.w !== wd)) {
            setInd(ind, prev.x, prev.w, false);
            void ind.offsetWidth;
            requestAnimationFrame(function () { setInd(ind, x, wd, true); });
        } else {
            setInd(ind, x, wd, false);
        }
        ssSet(key, {x: x, w: wd});
    }

    function placeAll(fromStorage, animate) {
        Array.prototype.forEach.call(document.querySelectorAll('[data-nav]'), function (nav) {
            placeInd(nav, fromStorage, animate);
        });
    }

    var NAV_TOP = [['home', 'index.html', '首页'], ['list', 'goodsList.html', '全部闲置'], ['publish', 'publish.html', '发布物品']];
    var NAV_TAB = [['home', 'index.html', '首页', 'home'], ['list', 'goodsList.html', '闲置', 'grid'],
        ['publish', 'publish.html', '发布', 'plus'], ['me', 'personal.html', '我的', 'person']];

    function userAreaHtml(u, active) {
        return u
            ? '<a class="user-chip" data-k="me" href="personal.html" title="个人中心"' + (active === 'me' ? ' aria-current="page"' : '') + '>' +
              '<span class="avatar" style="' + avatarStyle(u.username) + '">' + initial(u.username) + '</span><span>' + esc(u.username) + '</span></a>' +
              '<button type="button" class="btn btn-glass btn-sm" id="logoutBtn">退出</button>'
            : '<a class="btn btn-glass btn-sm" href="login.html">登录</a><a class="btn btn-sm" href="register.html">注册</a>';
    }

    function bindLogout() {
        var lo = document.getElementById('logoutBtn');
        if (lo) lo.addEventListener('click', function () {
            logout();
            var ua = document.querySelector('#siteHeader .user-area');
            if (ua) { ua.innerHTML = userAreaHtml(null, activeOf(loc())); bindLogout(); }
            go('index.html');
        });
    }
    w.addEventListener('storage', function (e) {
        if (e.key === LOGIN_KEY || e.key === LOGOUT_KEY) {
            var ua = document.querySelector('#siteHeader .user-area');
            if (ua) { ua.innerHTML = userAreaHtml(getUser(), activeOf(loc())); bindLogout(); }
        }
    });

    /** 只更新"当前页"高亮并让透镜滑过去（导航栏本身不重建，所以动画是连续的） */
    function markActive(active, animate) {
        Array.prototype.forEach.call(document.querySelectorAll('[data-nav] a[data-k], .user-chip'), function (a) {
            if (a.getAttribute('data-k') === active && active) a.setAttribute('aria-current', 'page');
            else a.removeAttribute('aria-current');
        });
        placeAll(false, animate !== false);
    }

    /** 在 #siteHeader / #siteFooter 中渲染公共导航与页脚。active：home / list / publish / me / 空。
     *  已渲染过时只刷新状态，不重建 —— 站内跳转因此不会闪烁。 */
    function mountLayout(active) {
        var u = getUser();
        var h = document.getElementById('siteHeader');
        var mounted = !!(h && h.querySelector('.bar'));

        if (h && !mounted) {
            h.className = 'site-header';
            h.innerHTML = '<div class="bar glass">' +
                '<a class="brand" href="index.html"><span class="logo">' + icon('tag') + '</span><span>校园闲置</span></a>' +
                '<nav class="nav" data-nav="top" aria-label="主导航"><span class="nav-ind"></span>' + NAV_TOP.map(function (n) {
                    return '<a data-k="' + n[0] + '" href="' + n[1] + '"' + (n[0] === active ? ' aria-current="page"' : '') + '>' + n[2] + '</a>';
                }).join('') + '</nav>' +
                '<div class="user-area">' + userAreaHtml(u, active) + '</div></div>';
            bindLogout();
        } else if (h) {
            // 登录状态可能变了：只重绘右侧用户区
            var ua = h.querySelector('.user-area');
            if (ua) { ua.innerHTML = userAreaHtml(u, active); bindLogout(); }
        }

        // 手机端底部标签栏
        if (!document.getElementById('siteTabbar')) {
            var tb = document.createElement('nav');
            tb.id = 'siteTabbar';
            tb.className = 'tabbar glass';
            tb.setAttribute('data-nav', 'tab');
            tb.setAttribute('aria-label', '标签栏');
            tb.innerHTML = '<span class="nav-ind"></span>' + NAV_TAB.map(function (n) {
                return '<a data-k="' + n[0] + '" href="' + n[1] + '"' + (n[0] === active ? ' aria-current="page"' : '') + '>' + icon(n[3]) + '<span>' + n[2] + '</span></a>';
            }).join('');
            document.body.appendChild(tb);
        }

        var f = document.getElementById('siteFooter');
        if (f && !f.firstChild) {
            f.className = 'site-footer';
            f.innerHTML = '<div class="wrap"><span>校园闲置 · 同校同学间的二手流转</span><span>当面验货、当面交易，留意人身与财物安全 · <a href="about.html">关于</a></span><span class="sr-only" aria-hidden="true" data-watermark="' + WATERMARK + '">唯一防伪标识：' + WATERMARK + '</span></div>';
        }

        hydrate();
        if (!layoutReady) {
            layoutReady = true;
            placeAll(true);
            w.addEventListener('resize', function () { placeAll(false, false); });
            initScrollState();
        } else {
            markActive(active);
        }
        initSegmented();
    }
    var layoutReady = false;

    /* ---------- 动画辅助 ---------- */

    /** 分段控件：一块玻璃滑块跟随选中项滑动 */
    function initSegmented() {
        Array.prototype.forEach.call(document.querySelectorAll('.segmented'), function (seg) {
            if (seg.querySelector('.seg-thumb')) return;
            var thumb = document.createElement('span');
            thumb.className = 'seg-thumb';
            seg.insertBefore(thumb, seg.firstChild);
            var first = true;
            function place() {
                var b = seg.querySelector('[aria-selected="true"]');
                if (!b) return;
                thumb.style.width = b.offsetWidth + 'px';
                if (first) thumb.style.transition = 'none';
                thumb.style.transform = 'translateX(' + b.offsetLeft + 'px)';
                if (first) { void thumb.offsetWidth; thumb.style.transition = ''; first = false; seg.classList.add('has-thumb'); }
            }
            function onPlace() {
                if (!seg.isConnected) { w.removeEventListener('resize', onPlace); return; }
                place();
                requestAnimationFrame(place);
            }
            place();
            new MutationObserver(onPlace).observe(seg, {attributes: true, subtree: true, attributeFilter: ['aria-selected'], childList: true, characterData: true});
            if (w.ResizeObserver) {
                var ro = new ResizeObserver(onPlace);
                ro.observe(seg);
                Array.prototype.forEach.call(seg.querySelectorAll('button, [role="tab"]'), function (b) { ro.observe(b); });
            }
            w.addEventListener('resize', onPlace);
        });
    }

    /* ---------- 站内路由：不整页刷新，导航栏常驻，页面以系统转场切换 ---------- */

    var pageCache = {}, navToken = 0, reduceMotion = false;
    try { reduceMotion = w.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* ignore */ }

    function fetchPage(url) {
        if (DEMO) {
            var f = resolveUrl(url).pathname.replace(/^\//, '');
            return DEMO.pages[f] ? Promise.resolve(DEMO.pages[f]) : Promise.reject(new Error('404'));
        }
        if (!pageCache[url]) {
            pageCache[url] = fetch(url, {credentials: 'same-origin'}).then(function (r) {
                if (!r.ok) throw new Error('http ' + r.status);
                return r.text();
            });
            pageCache[url].catch(function () { delete pageCache[url]; });
        }
        return pageCache[url];
    }

    function activeOf(u) {
        var f = (u.pathname.split('/').pop() || 'index.html').replace(/\.html?$/, '');
        // 商品详情属于“全部闲置”，编辑物品属于“发布”：打开卡片 / 点编辑时导航胶囊跟着滑过去，返回时再滑回来
        if (f === 'goodsDetail') return /[?&]edit=1/.test(u.search || '') ? 'publish' : 'list';
        var t = {index: 'home', goodsList: 'list', publish: 'publish', personal: 'me'}[f] || '';
        return t;
    }

    function eligible(a) {
        if (!a || a.target || a.hasAttribute('download')) return false;
        var h = a.getAttribute('href');
        if (!h || h.charAt(0) === '#' || /^(mailto|tel|javascript):/i.test(h)) return false;
        var u = resolveUrl(h);
        return u.origin === loc().origin && /(\.html?|\/)$/.test(u.pathname);
    }

    function waitFor(sel, ms) {
        return new Promise(function (resolve) {
            if (document.querySelector(sel)) return resolve();
            var done = function () { mo.disconnect(); clearTimeout(t); resolve(); };
            var mo = new MutationObserver(function () { if (document.querySelector(sel)) done(); });
            var t = setTimeout(done, ms);
            mo.observe(document.querySelector('main') || document.body, {childList: true, subtree: true});
        });
    }

    function runScripts(doc) {
        Array.prototype.forEach.call(doc.querySelectorAll('body script:not([src])'), function (old) {
            var sc = document.createElement('script');
            // 用函数包一层：避免页面脚本里的 let/const/function 在多次进入时重名冲突
            sc.textContent = '(function(){\n' + old.textContent + '\n})();';
            document.body.appendChild(sc);
            sc.remove();
        });
    }

    var navIdx = 0, paths = [loc().pathname + loc().search], navType = 'push', pageStates = {}, leaveHook = null;

    function swapPage(doc, u, mode, hero, y, idx) {
        if (leaveHook) { try { leaveHook(); } catch (e) {} leaveHook = null; }
        if (mode === 'push') {
            navIdx++; paths.length = navIdx; paths[navIdx] = u.pathname + u.search; navType = 'push';
        } else if (mode === 'replace') {
            paths[navIdx] = u.pathname + u.search;
        } else {
            if (typeof idx === 'number' && idx >= 0 && paths[idx] !== undefined) navIdx = idx;   // 按历史项里记的序号还原：多步后退 / 前进也不会错位
            else if (navIdx > 0) navIdx--;
            paths[navIdx] = u.pathname + u.search;
            navType = 'pop';
        }
        var cur = document.querySelector('main'), next = doc.querySelector('main');
        if (mode === 'push') {
            try { history.replaceState({y: w.scrollY, i: navIdx - 1}, ''); } catch (e) { /* ignore */ }
            history.pushState({y: 0, i: navIdx}, '', DEMO ? '#' + u.pathname + u.search : u.href);
        } else if (mode === 'replace') {
            history.replaceState({y: 0, i: navIdx}, '', DEMO ? '#' + u.pathname + u.search : u.href);
        }
        document.title = doc.title || document.title;
        if (document.body) document.body.classList.add('spa-nav');
        var imported = document.importNode(next, true);
        if (mode === 'none') imported.classList.add('is-restored');
        cur.replaceWith(imported);
        runScripts(doc);
        var targetY = typeof y === 'number' ? y : 0;
        w.scrollTo(0, targetY);
        if (targetY > 0) {
            requestAnimationFrame(function () {
                if (Math.abs(w.scrollY - targetY) > 2) w.scrollTo(0, targetY);
            });
        }
        return hero ? waitFor('.detail-media', 900) : null;      // 打开卡片：等详情大图出现，再让封面“长”过去
    }

    // 正在播放的系统转场：被新的跳转 / 滚动 / 按键打断时，直接跳到终态（不让动画按旧坐标继续“飞”）
    var activeVT = null;
    function skipVT() { if (activeVT) { try { activeVT.skipTransition(); } catch (e) { /* ignore */ } } }
    // 转场播放期间：新的跳转会让它直接落到终态（见 go()）；但滑动 / 按键不再打断它——
    // 转场用的是落页前拍下的坐标，边播边滚会让动画凭空消失或飞走，所以这段时间把页面“钉住”，动画照常播完（约 0.6s）
    var vtLockY = null;
    function vtBlock(e) { if (e.cancelable) e.preventDefault(); }
    function vtKey(e) {
        if (/^(PageUp|PageDown|Home|End|ArrowUp|ArrowDown| |Spacebar)$/.test(e.key) && !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) e.preventDefault();
    }
    function vtScroll() { if (vtLockY !== null && Math.abs((w.scrollY || 0) - vtLockY) > 1) w.scrollTo(0, vtLockY); }
    function vtLock(on) {
        var o = {passive: false, capture: true};
        ['wheel', 'touchmove'].forEach(function (n) { (on ? w.addEventListener : w.removeEventListener).call(w, n, vtBlock, o); });
        (on ? w.addEventListener : w.removeEventListener).call(w, 'keydown', vtKey, true);
        (on ? w.addEventListener : w.removeEventListener).call(w, 'scroll', vtScroll, {passive: true});
        if (!on) vtLockY = null;
    }

    function transition(apply, onDone, opt) {
        // 点卡片进详情 / 退出详情回到卡片、登录 <-> 注册：用系统转场（封面 / 卡片平滑变形）；其余页面走下面的淡入淡出
        if (opt && opt.vt && document.startViewTransition && !reduceMotion) {
            var root = document.documentElement;
            root.classList.add('vt');
            skipVT();
            var t = document.startViewTransition(apply);
            activeVT = t;
            vtLock(true);
            t.updateCallbackDone.then(function () { if (activeVT === t) vtLockY = w.scrollY || 0; }, function () {});
            // 被打断（skipTransition）时 ready / updateCallbackDone 会 reject，吞掉避免控制台报错
            t.ready.catch(function () {});
            t.updateCallbackDone.catch(function () {});
            var end = function () {
                // 已被后一次转场接管：交给它自己收尾，别把它的 vt 类 / 监听 / 命名清掉
                if (activeVT && activeVT !== t) { if (onDone) onDone(); return; }
                if (activeVT === t) activeVT = null;
                vtLock(false);
                root.classList.remove('vt');
                Array.prototype.forEach.call(document.querySelectorAll('[data-vt]'), function (el) {
                    el.style.viewTransitionName = ''; el.removeAttribute('data-vt');
                });
                if (onDone) onDone();
            };
            t.finished.then(end, end);
            return;
        }
        var main = document.querySelector('main');
        var isPop = !!(opt && opt.pop);
        if (reduceMotion || !main) { apply(); if (onDone) onDone(); return; }
        main.classList.add('page-out');
        setTimeout(function () {
            Promise.resolve(apply()).then(function () {
                var m = document.querySelector('main');
                var cls = isPop ? 'page-in-pop' : 'page-in';
                if (m) {
                    m.classList.add(cls);
                    setTimeout(function () { m.classList.remove(cls); if (onDone) onDone(); }, isPop ? 200 : 280);
                } else if (onDone) {
                    onDone();
                }
            });
        }, isPop ? 90 : 140);
    }

    /**
     * 退出详情：等目标卡片出现并排好位置，且在屏幕内，才让大图缩回去；
     * 等不到（列表换了内容 / 卡片在屏幕外 / 个人中心没有卡片）就返回 null，走普通淡入淡出，绝不硬等。
     */
    function landOnCard(id) {
        var sel = 'main a.card[href$="goodsDetail.html?id=' + id + '"] .card-media';
        // 注意：系统转场的更新回调执行期间渲染被挂起，requestAnimationFrame 不会触发——只能用定时器轮询，否则整个转场会卡死
        return new Promise(function (resolve) {
            var t0 = Date.now();
            (function poll() {
                var m = document.querySelector(sel);
                if (m) {
                    var r = m.getBoundingClientRect();
                    if (r.width > 20 && r.height > 20) {      // 瀑布流已经给卡片定了位
                        var ok = r.bottom > 60 && r.top < innerHeight - 20 && r.right > 0 && r.left < innerWidth;
                        return resolve(ok ? m : null);
                    }
                }
                if (Date.now() - t0 > 450) return resolve(null);
                setTimeout(poll, 16);
            })();
        });
    }

    /** go(url, {replace, src, pop, y})：站内跳转；失败时退回普通跳转 */
    function go(url, opt) {
        opt = opt || {};
        var u = resolveUrl(url, loc().href);
        if (u.origin !== loc().origin || !/(\.html?|\/)$/.test(u.pathname)) { if (!DEMO) location.href = u.href; return; }
        if (!opt.pop && !opt.boot && u.href === loc().href) { w.scrollTo({top: 0, behavior: 'smooth'}); return; }
        var token = ++navToken;
        skipVT();                                            // 上一个转场还没播完就又跳转：先让它直接落到终态
        var active = activeOf(u);
        markActive(active);                                  // 透镜立刻出发，不等页面加载
        var card = opt.src && opt.src.closest ? opt.src.closest('.card') : null;
        var hero = card && /goodsDetail/.test(u.pathname) ? card.querySelector('.card-media') : null;
        if (hero) { hero.style.viewTransitionName = 'hero'; hero.setAttribute('data-vt', '1'); }
        // 退出详情（后退 / 左上角返回）回到卡片列表：详情大图缩回刚才那张卡片，是打开动画的反向
        var closeId = null;
        if (opt.pop && !hero && /(^|\/)(index|goodsList)\.html$|\/$/.test(u.pathname)) {
            var dm0 = document.querySelector('main .detail-media');
            var mm = /goodsDetail\.html\?(?:[^#]*&)?id=([^&#]+)/.exec(paths[navIdx] || '');
            if (dm0 && mm) {
                closeId = mm[1];
                dm0.style.viewTransitionName = 'hero'; dm0.setAttribute('data-vt', '1');
            }
        }
        // 登录 <-> 注册：同一张玻璃卡片原地变形，而不是整页换掉
        var curAuth = document.querySelector('.auth');
        var authMorph = !!curAuth && /\/(login|register)\.html$/.test(u.pathname);
        if (authMorph) { curAuth.style.viewTransitionName = 'auth'; curAuth.setAttribute('data-vt', '1'); }

        fetchPage(u.href).then(function (html) {
            if (token !== navToken) return;
            delete pageCache[u.href];
            var doc = new DOMParser().parseFromString(html, 'text/html');
            if (!doc.querySelector('main')) throw new Error('no main');
            var apply = function () {
                var p = swapPage(doc, u, opt.pop ? 'none' : opt.replace || opt.boot ? 'replace' : 'push', hero, opt.y, opt.idx);
                if (authMorph) {
                    var na = document.querySelector('.auth');
                    if (na) { na.style.viewTransitionName = 'auth'; na.setAttribute('data-vt', '1'); na.classList.add('no-enter'); }
                }
                if (p) return p.then(function () {
                    var dm = document.querySelector('.detail-media');
                    if (dm) { dm.style.viewTransitionName = 'hero'; dm.setAttribute('data-vt', '1'); }
                });
                if (closeId) return landOnCard(closeId).then(function (cm) {
                    if (cm) { cm.style.viewTransitionName = 'hero'; cm.setAttribute('data-vt', '1'); }
                });
            };
            if (opt.boot) apply(); else transition(apply, null, {pop: !!opt.pop, vt: !!(hero || authMorph || closeId)});
        }).catch(function () {
            if (token === navToken && !DEMO) location.href = u.href;
        });
    }

    document.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var a = e.target.closest ? e.target.closest('a[href]') : null;
        if (!eligible(a)) return;
        e.preventDefault();
        if (a.hasAttribute('data-history-back') && navIdx > 0) {
            var n = parseInt(a.getAttribute('data-history-back'), 10);
            history.go(n < 0 ? Math.max(n, -navIdx) : -1);     // 值为负数 = 一次退回多步（跳过同一商品的详情 / 编辑页）
            return;
        }
        go(a.getAttribute('href'), {src: a});
    });
    document.addEventListener('submit', function (e) {
        var f = e.target;
        if (e.defaultPrevented || !f || f.tagName !== 'FORM' || (f.method || 'get').toLowerCase() !== 'get' || f.target) return;
        var u = resolveUrl(f.getAttribute('action') || loc().href, loc().href);
        if (u.origin !== loc().origin || !/\.html?$/.test(u.pathname)) return;
        e.preventDefault();
        var fd = new FormData(f), qs = new URLSearchParams();
        fd.forEach(function (v, k) { if (typeof v === 'string' && v !== '') qs.append(k, v); });
        u.search = qs.toString();
        go(u.href);
    });
    // 悬停 / 触摸即预取，点击时页面几乎瞬间可用
    function prefetch(e) {
        var a = e.target.closest ? e.target.closest('a[href]') : null;
        if (!eligible(a)) return;
        var u = resolveUrl(a.getAttribute('href'), loc().href);
        if (u.href !== loc().href) fetchPage(u.href).catch(function () {});
    }
    document.addEventListener('pointerover', prefetch, {passive: true});
    document.addEventListener('touchstart', prefetch, {passive: true});
    document.addEventListener('focusin', prefetch);
    w.addEventListener('popstate', function (e) {
        go(loc().href, {pop: true, y: e.state && e.state.y, idx: e.state && e.state.i});
    });
    try { history.scrollRestoration = 'manual'; } catch (e) { /* ignore */ }

    /** 顶栏滚动后收紧 */
    function initScrollState() {
        var h = document.getElementById('siteHeader');
        if (!h) return;
        var on = false;
        function tick() {
            var s = (w.scrollY || 0) > 12;
            if (s !== on) { on = s; h.classList.toggle('scrolled', on); }
        }
        w.addEventListener('scroll', tick, {passive: true});
        tick();
    }

    /** 数字滚动到目标值 */
    function countTo(el, to) {
        if (!el) return;
        var from = parseInt(el.textContent, 10) || 0;
        if (reduceMotion || from === to) { el.textContent = to; return; }
        var t0 = null, dur = 600;
        if (el.__raf) cancelAnimationFrame(el.__raf);
        (function step(ts) {
            if (t0 === null) t0 = ts;
            var k = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - k, 3);
            el.textContent = Math.round(from + (to - from) * e);
            if (k < 1) el.__raf = requestAnimationFrame(step);
        })(performance.now());
    }

    /** 给元素播放一次动画类 */
    function pulse(el, cls) {
        if (!el) return;
        el.classList.remove(cls);
        void el.offsetWidth;
        el.classList.add(cls);
    }

    /** 带退场动画地移除一行，再执行回调 */
    function removeRow(btn, done) {
        var row = btn && btn.closest ? btn.closest('.row') : null;
        if (!row) return done();
        row.classList.add('row-out');
        setTimeout(done, 360);
    }

    /* ---------- 玻璃的指针高光：鼠标划过时，高光跟随指针 ---------- */
    var GLASS_SEL = '.glass, .btn-glass';
    document.addEventListener('pointermove', function (e) {
        var el = e.target && e.target.closest ? e.target.closest(GLASS_SEL) : null;
        while (el) {
            var r = el.getBoundingClientRect();
            el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
            el.style.setProperty('--my', (e.clientY - r.top) + 'px');
            el = el.parentElement ? el.parentElement.closest(GLASS_SEL) : null;
        }
    }, {passive: true});


    /* ---------- 磁吸悬浮：只跟随商品卡片、商品操作按钮，不触碰导航与 Tab ---------- */
    (function initMagneticHover() {
        if (reduceMotion) return;
        try {
            if (!w.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
        } catch (e) { return; }

        var SELECTOR = '.card, .row-actions .btn, .detail .actions .btn';
        var current = null, raf = 0, pointX = 0, pointY = 0;

        function findTarget(node) {
            return node && node.closest ? node.closest(SELECTOR) : null;
        }
        function release(el) {
            if (!el) return;
            el.classList.remove('is-magnetic');
            el.style.setProperty('--magnetic-x', '0px');
            el.style.setProperty('--magnetic-y', '0px');
        }
        function applyPoint() {
            raf = 0;
            if (!current || !current.isConnected) { current = null; return; }
            var r = current.getBoundingClientRect();
            if (!r.width || !r.height) return;
            var isCard = current.matches('.card');
            var maxX = isCard ? 4 : 6;
            var maxY = isCard ? 3.5 : 5;
            var dx = (pointX - (r.left + r.width / 2)) / (r.width / 2);
            var dy = (pointY - (r.top + r.height / 2)) / (r.height / 2);
            dx = Math.max(-1, Math.min(1, dx));
            dy = Math.max(-1, Math.min(1, dy));
            current.style.setProperty('--magnetic-x', (dx * maxX).toFixed(2) + 'px');
            current.style.setProperty('--magnetic-y', (dy * maxY).toFixed(2) + 'px');
        }
        document.addEventListener('pointermove', function (e) {
            if (e.pointerType === 'touch') return;
            var target = findTarget(e.target);
            if (target !== current) {
                release(current);
                current = target;
                if (current) current.classList.add('is-magnetic');
            }
            if (!current) return;
            pointX = e.clientX;
            pointY = e.clientY;
            if (!raf) raf = requestAnimationFrame(applyPoint);
        }, {passive: true});
        document.addEventListener('pointerout', function (e) {
            if (!current || (e.relatedTarget && current.contains(e.relatedTarget))) return;
            var next = e.relatedTarget ? findTarget(e.relatedTarget) : null;
            if (next === current) return;
            release(current);
            current = null;
        }, {passive: true});
        w.addEventListener('blur', function () {
            if (raf) { cancelAnimationFrame(raf); raf = 0; }
            release(current);
            current = null;
        });
    })();

    /* ---------- 实时搜索：联想面板（分类 + 商品标题，关键字高亮，↑ ↓ Enter Esc） ---------- */

    /** 用淡出 → 换内容 → 淡入替换元素内容 */
    function swapHtml(el, html, done) {
        if (!el) return;
        function put() { el.innerHTML = html; hydrate(); if (done) done(); pulse(el, 'results-in'); }
        if (reduceMotion || !el.animate || !el.firstChild) { put(); return; }
        if (el.__swap) el.__swap.cancel();
        var a = el.__swap = el.animate([{opacity: 1}, {opacity: 0}], {duration: 120, easing: 'ease-in', fill: 'forwards'});
        a.onfinish = function () { el.__swap = null; a.cancel(); put(); };
    }

    function hilite(text, kw) {
        var t = String(text == null ? '' : text), i = kw ? t.toLowerCase().indexOf(kw.toLowerCase()) : -1;
        if (i < 0) return esc(t);
        return esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + kw.length)) + '</mark>' + esc(t.slice(i + kw.length));
    }

    /**
     * liveSearch(input, anchor, opt)
     *   anchor：面板挂载的容器（position: relative）
     *   opt.onQuery(q)      输入内容变化（已去抖，清空时立即触发），用于就地刷新结果
     *   opt.onCategory(k)   点击分类联想时的处理；不传则跳转到该分类的列表页
     *   opt.onSubmit(q)     未选中任何联想时按 Enter
     */
    function liveSearch(input, anchor, opt) {
        opt = opt || {};
        var uid = 'sg' + Math.floor(Math.random() * 1e6);
        var panel = document.createElement('div');
        panel.className = 'suggest glass glass-thick';
        panel.id = uid;
        panel.setAttribute('role', 'listbox');
        // 分类页筛选栏位于玻璃层内，将联想面板提升到 body，避免嵌套 backdrop-filter 截断背景模糊。
        var portal = anchor.classList.contains('filter-search-wrap');
        if (portal) {
            panel.classList.add('suggest-portal');
            document.body.appendChild(panel);
        } else {
            anchor.appendChild(panel);
        }
        function placePanel() {
            if (!portal) return;
            var rect = anchor.getBoundingClientRect();
            var width = Math.min(400, Math.max(0, window.innerWidth - 32), rect.width);
            var left = Math.max(16, Math.min(rect.right - width, window.innerWidth - width - 16));
            panel.style.left = left + 'px';
            panel.style.top = (rect.bottom + 12) + 'px';
            panel.style.width = width + 'px';
        }
        input.setAttribute('role', 'combobox');
        input.setAttribute('aria-autocomplete', 'list');
        input.setAttribute('aria-controls', uid);
        input.setAttribute('aria-expanded', 'false');
        if (portal) {
            window.addEventListener('resize', placePanel, {passive: true});
            window.addEventListener('scroll', function () {
                if (panel.classList.contains('is-open')) placePanel();
            }, true);
        }

        var items = [], active = -1, rid = 0, timer = 0, lastQ = null, composing = false, cache = {};

        function setOpen(v) {
            if (v) placePanel();
            panel.classList.toggle('is-open', v);
            input.setAttribute('aria-expanded', v ? 'true' : 'false');
            if (!v) setActive(-1);
        }
        function setActive(i) {
            active = i;
            Array.prototype.forEach.call(panel.querySelectorAll('.sg-item'), function (el, n) {
                el.classList.toggle('is-active', n === i);
                el.setAttribute('aria-selected', n === i ? 'true' : 'false');
            });
            if (i >= 0 && items[i]) {
                input.setAttribute('aria-activedescendant', uid + '-' + i);
                var el = panel.querySelector('.sg-item[data-i="' + i + '"]');
                if (el && el.scrollIntoView) el.scrollIntoView({block: 'nearest'});
            } else input.removeAttribute('aria-activedescendant');
        }

        function render(q, goods) {
            var kw = q.toLowerCase(), html = '', n = 0;
            items = [];
            Object.keys(CATEGORIES).forEach(function (k) {
                if (CATEGORIES[k].name.toLowerCase().indexOf(kw) >= 0) items.push({type: 'cat', key: k, c: CATEGORIES[k]});
            });
            var cats = items.length;
            goods.forEach(function (g) { items.push({type: 'goods', g: g}); });
            if (cats) html += '<div class="sg-label">分类</div>';
            items.forEach(function (it, i) {
                if (i === cats && goods.length) html += '<div class="sg-label">商品</div>';
                if (it.type === 'cat') {
                    html += '<a class="sg-item" role="option" id="' + uid + '-' + i + '" data-i="' + i + '" href="goodsList.html?category=' + it.key + '">' +
                        '<span class="sg-ico">' + it.c.icon + '</span><span class="sg-t">' + hilite(it.c.name, q) + '</span><span class="sg-meta">查看分类</span></a>';
                } else {
                    var g = it.g;
                    html += '<a class="sg-item" role="option" id="' + uid + '-' + i + '" data-i="' + i + '" href="goodsDetail.html?id=' + encodeURIComponent(g.id) + '">' +
                        '<span class="sg-ico">' + category(g.category).icon + '</span><span class="sg-t">' + hilite(g.title, q) + '</span><span class="sg-meta">¥' + fmtPrice(g.price) + '</span></a>';
                }
            });
            if (!items.length) html = '<div class="sg-empty">没有找到「' + esc(q) + '」相关的闲置</div>';
            panel.innerHTML = html;
            active = -1;
            setOpen(true);
        }

        function fetchSuggest(q) {
            var my = ++rid;
            var done = function (list) { if (my === rid && input.value.trim() === q) render(q, list); };
            if (cache[q]) return done(cache[q]);
            api('/goods/suggest', {params: {keyword: q, limit: 6}}).then(function (res) {
                cache[q] = res.data || [];
                done(cache[q]);
            }, function () { if (my === rid) render(q, []); });
        }

        function changed(immediate) {
            var q = input.value.trim();
            clearTimeout(timer);
            if (!q) {
                rid++;
                setOpen(false);
                if (lastQ !== '') { lastQ = ''; if (opt.onQuery) opt.onQuery(''); }
                return;
            }
            timer = setTimeout(function () {
                if (q !== lastQ) { lastQ = q; if (opt.onQuery) opt.onQuery(q); }
                fetchSuggest(q);
            }, immediate ? 0 : 180);
        }

        function pick(i) {
            var it = items[i];
            if (!it) return;
            setOpen(false);
            if (it.type === 'cat' && opt.onCategory) { opt.onCategory(it.key); return; }
            go(it.type === 'cat' ? 'goodsList.html?category=' + it.key : 'goodsDetail.html?id=' + encodeURIComponent(it.g.id));
        }

        input.addEventListener('input', function () { if (!composing) changed(false); });
        input.addEventListener('compositionstart', function () { composing = true; });
        input.addEventListener('compositionend', function () { composing = false; changed(false); });
        input.addEventListener('focus', function () { if (input.value.trim() && items.length) setOpen(true); });
        input.addEventListener('blur', function () { setTimeout(function () { setOpen(false); }, 120); });
        input.addEventListener('keydown', function (e) {
            var open = panel.classList.contains('is-open');
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                if (!items.length) return;
                e.preventDefault();
                if (!open) { setOpen(true); return; }
                var d = e.key === 'ArrowDown' ? 1 : -1;
                setActive(active < 0 ? (d > 0 ? 0 : items.length - 1) : (active + d + items.length) % items.length);
            } else if (e.key === 'Enter') {
                if (composing) return;
                if (open && active >= 0) { e.preventDefault(); pick(active); }
                else {
                    e.preventDefault();
                    clearTimeout(timer);
                    var q = input.value.trim();
                    if (q !== lastQ) { lastQ = q; if (opt.onQuery) opt.onQuery(q); }
                    setOpen(false);
                    if (opt.onSubmit) opt.onSubmit(q);
                }
            } else if (e.key === 'Escape') {
                if (open) { e.preventDefault(); setOpen(false); }
                else if (input.value) { e.preventDefault(); input.value = ''; changed(true); }
            }
        });
        panel.addEventListener('mousedown', function (e) { e.preventDefault(); });      // 点面板时输入框不失焦
        panel.addEventListener('mousemove', function (e) {
            var el = e.target.closest ? e.target.closest('.sg-item') : null;
            if (el && +el.getAttribute('data-i') !== active) setActive(+el.getAttribute('data-i'));
        });
        panel.addEventListener('click', function (e) {
            var el = e.target.closest ? e.target.closest('.sg-item') : null;
            if (!el) return;
            e.preventDefault();
            e.stopPropagation();          // 自己处理跳转，不走全局链接拦截
            pick(+el.getAttribute('data-i'));
        });

        return {
            close: function () { setOpen(false); },
            reset: function (q) { lastQ = q || ''; }
        };
    }

    w.App = {
        esc: esc, query: query, fmtDate: fmtDate, timeAgo: timeAgo, fmtPrice: fmtPrice, priceTag: priceTag, pricePill: pricePill,
        category: category, statusChip: statusChip, avatarStyle: avatarStyle, initial: initial, CATEGORIES: CATEGORIES,
        icon: icon, hydrate: hydrate,
        api: api, fail: fail,
        getUser: getUser, setUser: setUser, logout: logout, requireLogin: requireLogin, safeRedirect: safeRedirect,
        mediaHtml: mediaHtml, cardHtml: cardHtml, skeletons: skeletons, emptyHtml: emptyHtml, renderPager: renderPager,
        toast: toast, confirm: confirmBox, liveSearch: liveSearch, swapHtml: swapHtml, hilite: hilite, mountLayout: mountLayout, pulse: pulse, loc: loc, countTo: countTo, go: go, pill: pill, removeRow: removeRow, initSegmented: initSegmented,
        isBack: function () { return navType === 'pop'; }, setPageState: function (k, v) { pageStates[k] = v; }, getPageState: function (k) { return pageStates[k]; },
        onLeave: function (fn) { leaveHook = fn; }, prevPath: function () { return navIdx > 0 ? paths[navIdx - 1] : ''; },
        // 这件商品的“来路”：向前回溯，跳过同一商品的详情 / 编辑页，返回 {path, steps}（steps = 要退几步；没有来路则 steps 为 0）。
        // viewOk：编辑页回详情时，紧邻的上一条若正是这件商品的详情页，就只退这一步
        origin: function (id, viewOk) {
            var re = new RegExp('goodsDetail\\.html\\?(?:[^#]*&)?id=' + encodeURIComponent(String(id)).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?:&|$)');
            var j = navIdx - 1;
            if (viewOk && j >= 0 && paths[j] && re.test(paths[j]) && !/[?&]edit=1/.test(paths[j])) return {path: paths[j], steps: 1};
            while (j >= 0 && paths[j] && re.test(paths[j])) j--;
            return j >= 0 && paths[j] ? {path: paths[j], steps: navIdx - j} : {path: '', steps: 0};
        },
        activeTab: function () { return activeOf(loc()); }, rev: function () { return dataRev; }, bump: function () { dataRev++; }
    };
})(window);
