/* 用法：node demo/build-demo.js  →  生成 Trade-演示版.html（单文件，双击即可打开，不需要数据库和后端） */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', 'src', 'main', 'resources', 'static');
const out = process.argv[2] || path.join(__dirname, '..', 'Trade-演示版.html');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const pages = {};
fs.readdirSync(root).filter(f => f.endsWith('.html')).forEach(f => { pages[f] = read(f); });
const head = pages['index.html'].match(/<link rel="icon"[^>]*>/)[0];
const safe = s => s.replace(/<\/(script)/gi, '<\\/$1');
const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="author" content="PersistentOne">
<meta name="copyright" content="唯一防伪标识：PersistentOne">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#f2f2f7" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)">
<title>校园闲置 - 演示版</title>
${head}
<style>
${read('css/app.css')}
.site-footer .wrap { flex-wrap: wrap; }
.demo-note { flex-basis: 100%; text-align: center; font-size: 12px; color: var(--label-3); }
.demo-note button { border: 0; background: none; padding: 0; font: inherit; color: var(--link, #0066cc); cursor: pointer; }
</style>
</head>
<body>
<div id="siteHeader"></div>
<main class="page"></main>
<div id="siteFooter"></div>
<script>window.__DEMO__ = { pages: ${safe(JSON.stringify(pages))} };</script>
<script>
${safe(fs.readFileSync(path.join(__dirname, 'demo-mock.js'), 'utf8'))}
</script>
<script>
${safe(read('js/app.js'))}
</script>
<script>
(function () {
    var ml = App.mountLayout;
    App.mountLayout = function (a) {
        ml(a);
        var wrap = document.querySelector('.site-footer .wrap');
        if (wrap && !wrap.querySelector('.demo-note')) {
            var n = document.createElement('div');
            n.className = 'demo-note';
            n.innerHTML = '演示版：数据只保存在本浏览器中，刷新不会丢失 · 默认账号 PersistentOne（免密） · <button type="button" id="demoReset">重置演示数据</button>';
            wrap.appendChild(n);
            n.querySelector('button').addEventListener('click', function () {
                if (!confirm('确定恢复为初始演示数据吗？')) return;
                window.__demoReset();
                location.hash = '#/index.html';
                location.reload();
            });
        }
    };
    App.go(App.loc().href, {boot: true});
})();
</script>
</body>
</html>`;
fs.writeFileSync(out, html);
console.log('written', out, (html.length / 1024).toFixed(0) + 'KB');
