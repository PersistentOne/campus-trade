/* 演示版"后端"：在浏览器里模拟全部接口，数据保存在 localStorage，不需要 MySQL / Spring Boot */
(function () {
    var KEY = 'trade_demo_db_v2';
    var mem = null;

    // 每件商品的封面都不一样：画幅高矮、图标大小 / 位置 / 倾角、装饰圆位置、渐变方向按序号错开（同一序号永远同一张）
    function art(c1, c2, emoji, n) {
        n = n || 0;
        function r(k, lo, hi) { var x = Math.sin((n + 1) * 12.9898 + k * 78.233) * 43758.5453; x -= Math.floor(x); return lo + (hi - lo) * x; }
        var H = Math.round(r(1, 250, 400)), size = Math.round(r(2, 84, 150)), ex = Math.round(r(3, 150, 250)), ey = Math.round(H * r(4, .5, .68) + size * .3);
        var rot = Math.round(r(5, -14, 14)), ang = r(6, 0, 1);
        var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 ' + H + '"><defs><linearGradient id="g" x1="' + ang.toFixed(2) + '" y1="0" x2="' + (1 - ang).toFixed(2) + '" y2="1">' +
            '<stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs>' +
            '<rect width="400" height="' + H + '" fill="url(#g)"/>' +
            '<circle cx="' + Math.round(r(7, 250, 400)) + '" cy="' + Math.round(r(8, 0, H * .4)) + '" r="' + Math.round(r(9, 60, 120)) + '" fill="#fff" fill-opacity=".12"/>' +
            '<circle cx="' + Math.round(r(10, 0, 160)) + '" cy="' + Math.round(r(11, H * .7, H + 20)) + '" r="' + Math.round(r(12, 70, 130)) + '" fill="#fff" fill-opacity=".1"/>' +
            '<text x="' + ex + '" y="' + ey + '" font-size="' + size + '" text-anchor="middle" transform="rotate(' + rot + ' ' + ex + ' ' + (ey - size * .35) + ')">' + emoji + '</text></svg>';
        return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }
    var TONE = {book: ['#7fb2ff', '#4f6bff'], electronic: ['#b79cff', '#7a5af8'], daily: ['#ffc58a', '#ff8f5a'], sport: ['#7be0a8', '#18a86b'], clothes: ['#ff9ec2', '#f0568d'], appliance: ['#7fd6e8', '#1fa3c2'], instrument: ['#d09bff', '#9a4fe0'], bike: ['#b4d66b', '#6fa31c'], game: ['#ff9f86', '#e85a3a'], other: ['#c3c9d6', '#8b94a6']};

    function seed() {
        var now = Date.now(), H = 3600 * 1000;
        function t(h) { var d = new Date(now - h * H); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ':00'; }
        var rows = [
            [1, '高等数学（同济第七版）上下册', 'book', 18, '几乎全新，只有前两章有笔记，可擦。宿舍楼下当面交易。', '📘', 2],
            [2, '大学英语四级真题 2021-2025', 'book', 20, '全套无涂写，附听力音频二维码。', '📗', 5],
            [3, '蓝牙降噪耳机', 'electronic', 129, '去年双十一购入，续航约 20 小时，音质好，带充电盒。', '🎧', 9],
            [2, '校园自行车（带车锁）', 'sport', 160, '捷安特 21 速，刹车刚调过，毕业出手。', '🚲', 14],
            [3, '护眼台灯', 'daily', 25, '可调光、可调色温，USB 供电，宿舍床头很合适。', '💡', 20],
            [1, '机械键盘 青轴', 'electronic', 85, '87 键，带 RGB 背光，键帽无磨损。', '⌨️', 26],
            [2, '宿舍折叠收纳柜', 'daily', 35, '组装简易，承重好，九成新。', '🗄️', 30],
            [3, '羽毛球拍两支装', 'sport', 55, '附球拍包和一筒新球，只打过几次。', '🏸', 36],
            [1, '线性代数辅导书', 'book', 12, '课后习题讲解详细，有少量荧光笔标记。', '📙', 44],
            [2, '二手平板（128G）', 'electronic', 899, '屏幕无划痕，电池健康 92%，带保护壳。', '📱', 52],
            [3, '小型电饭煲', 'daily', 40, '1.5L，宿舍小功率可用，内胆完好。', '🍚', 60],
            [1, '篮球（7 号）', 'sport', 30, '室内外通用，纹路清晰。', '🏀', 70],
            [2, '计算机网络（第 8 版）', 'book', 22, '考研用书，无缺页。', '📕', 82],
            [3, '便携显示器 15.6 寸', 'electronic', 360, 'Type-C 一线连接，适合笔记本扩展屏。', '🖥️', 96],
            [1, '宿舍小风扇', 'daily', 18, '静音，三档风速，USB 供电。', '🌀', 110],
            [3, '瑜伽垫', 'sport', 20, '加厚 10mm，防滑，已清洁。', '🧘', 130],
            [2, '概率论与数理统计', 'book', 16, '浙大第四版，习题册一并出。', '📖', 140],
            [1, '无线鼠标', 'electronic', 28, '静音按键，带接收器，电池续航久。', '🖱️', 150],
            [3, '衣架一打', 'daily', 8, '加粗防滑，宿舍必备。', '🧺', 160],
            [2, '跳绳（计数款）', 'sport', 15, '带电子计数，几乎没用过。', '🪢', 170],
            [1, '大学物理（上册）', 'book', 14, '赠送历年期末卷。', '📚', 180],
            [3, '手机支架', 'electronic', 12, '可折叠，追剧神器。', '📲', 190],
            [2, '保温杯 500ml', 'daily', 24, '316 不锈钢，保温 12 小时。', '🥤', 200],
            [1, '足球（5 号）', 'sport', 45, '只踢过两场，气足。', '⚽', 210],
            [3, '数据结构与算法', 'book', 19, '配套代码笔记齐全。', '📓', 220],
            [2, '蓝牙音箱', 'electronic', 75, '低音很足，宿舍聚会合适。', '🔊', 230],
            [1, '床上小桌', 'daily', 26, '可折叠，笔记本电脑友好。', '🛏️', 240],
            [3, '羽毛球（一筒）', 'sport', 18, '12 只装，未拆封。', '🏸', 250],
            // ===== 扩充示例商品（100 件，覆盖 10 个分类）=====
            [2, '考研英语一真题（黄皮书）', 'book', 32, '2015-2024 年真题全解，少量笔记。', '📒', 272],
            [3, 'AirPods 二代（带充电盒）', 'electronic', 260, '功能正常，电池健康，送保护套。', '🎧', 273],
            [1, '宿舍床帘（遮光款）', 'daily', 28, '单人床适用，遮光性好。', '🛏️', 285],
            [2, '李宁羽毛球拍（碳素）', 'sport', 88, '含拍线，握把新换。', '🏸', 286],
            [3, '耐克运动鞋 42 码', 'clothes', 180, '穿过几次，鞋底磨损小。', '👟', 287],
            [1, '吹风机 1800W', 'appliance', 30, '负离子，三档风温。', '💨', 299],
            [2, '尤克里里 23 寸', 'instrument', 150, '送琴包和调音器。', '🎸', 300],
            [3, '电动滑板车（折叠）', 'bike', 480, '续航 25km，刹车灵敏。', '🛴', 301],
            [1, 'Switch Pro 手柄', 'game', 180, '原装，无漂移。', '🎮', 313],
            [2, '毕业季纪念相册', 'other', 20, '全新，空白内页。', '📔', 314],
            [3, '马克思主义基本原理概论', 'book', 8, '期末复习用，干净无涂写。', '📕', 315],
            [1, '罗技 G304 无线鼠标', 'electronic', 95, '电竞轻量化，带接收器。', '🖱️', 327],
            [2, '迷你冰箱 30L', 'daily', 260, '静音，宿舍可用，制冷正常。', '🧊', 328],
            [3, '乒乓球拍套装', 'sport', 35, '双面反胶，附 3 球。', '🏓', 340],
            [1, '优衣库羽绒服 L', 'clothes', 150, '黑色，轻薄保暖，已清洗。', '🧥', 341],
            [2, '迷你烤面包机', 'appliance', 60, '宿舍早餐神器，功能正常。', '🍞', 342],
            [3, '电子琴 61 键', 'instrument', 380, '含琴架和电源，音色多。', '🎹', 354],
            [1, '山地自行车 26 寸', 'bike', 260, '变速顺畅，送头盔。', '🚵', 355],
            [2, 'PS5 手柄（白色）', 'game', 290, '续航正常，无摇杆漂移。', '🕹️', 356],
            [3, '文具大礼包', 'other', 25, '笔、本、便利贴，未拆。', '📎', 368],
            [1, '电路原理（第5版）', 'book', 18, '邱关源版，含课后习题答案册。', '📘', 369],
            [2, '小米手环 8', 'electronic', 120, '表带可换，轻微使用痕迹。', '⌚', 370],
            [3, '洗衣液+衣架套装', 'daily', 12, '未拆封，毕业清货。', '🧺', 382],
            [1, '跑步腰包', 'sport', 12, '防水，防颠不晃。', '🏃', 383],
            [2, '帆布书包（大容量）', 'clothes', 38, '耐磨，拉链顺滑。', '🎒', 395],
            [3, '电动牙刷（含刷头）', 'appliance', 70, '充电一次可用两周。', '🪥', 396],
            [1, '口琴（24 孔）', 'instrument', 35, '音准好，附盒。', '🎵', 397],
            [2, '骑行头盔', 'bike', 45, 'M 码，几乎全新。', '⛑️', 409],
            [3, '乐高机械组', 'game', 210, '已拼好，零件齐全。', '🧱', 410],
            [1, '多肉盆栽', 'other', 12, '带盆，养得很好。', '🪴', 411],
            [2, '有机化学（上下册）', 'book', 26, '南大版，重点已划，九成新。', '📗', 423],
            [3, '移动电源 20000mAh', 'electronic', 55, '22.5W 快充，容量足。', '🔋', 424],
            [1, '行李箱 24 寸', 'daily', 75, '万向轮顺滑，密码锁完好。', '🧳', 425],
            [2, '哑铃 10kg 一对', 'sport', 95, '可调节，宿舍健身。', '🏋️', 437],
            [3, '牛仔外套 M', 'clothes', 55, '水洗做旧，版型好。', '🧥', 438],
            [1, 'USB 小台扇', 'appliance', 16, '静音，三档风速。', '🌀', 450],
            [2, '吉他变调夹+拨片', 'instrument', 10, '全新未拆封。', '🎶', 451],
            [3, '自行车打气筒', 'bike', 12, '便携款，美嘴法嘴通用。', '🛠️', 452],
            [1, '三国杀全套', 'game', 48, '含扩展包，卡牌完整。', '🃏', 464],
            [2, '自动开合雨伞', 'other', 15, '加固伞骨，防风。', '☂️', 465],
            [3, 'C 语言程序设计（第四版）', 'book', 10, '谭浩强经典，附上机实验指导。', '💻', 466],
            [1, 'Kindle 青春版', 'electronic', 420, '屏幕无划痕，送皮套。', '📖', 478],
            [2, '电热水壶 1.2L', 'daily', 20, '自动断电，无水垢。', '🫖', 479],
            [3, '护膝护腕套装', 'sport', 24, '透气，运动防护。', '🧤', 480],
            [1, '冬季围巾手套套装', 'clothes', 26, '羊毛混纺，保暖。', '🧣', 492],
            [2, '空气炸锅 3L', 'appliance', 110, '无油少烟，已清洗。', '🍟', 493],
            [3, '卡林巴拇指琴', 'instrument', 45, '17 音，适合入门。', '🎼', 505],
            [1, '电动车头盔+雨衣', 'bike', 30, '成人款，全新。', '🏍️', 506],
            [2, '三阶魔方（竞速）', 'game', 18, '顺滑，已润滑。', '🎲', 507],
            [3, '触控小夜灯', 'other', 9, '触控调光，USB 供电。', '🌙', 519],
            [1, '托福词汇红宝书', 'book', 15, '新版，仅翻过一遍。', '📙', 520],
            [2, '无线充电板', 'electronic', 25, '15W 快充，手机通用。', '🔌', 521],
            [3, '懒人沙发豆袋', 'daily', 45, '可拆洗，适合宿舍。', '🛋️', 533],
            [1, '泳镜+泳帽', 'sport', 18, '防雾防水，全新。', '🏊', 534],
            [2, '西装一套（M 码）', 'clothes', 120, '面试穿过一次，干洗过。', '👔', 535],
            [3, '电煮锅 1.5L', 'appliance', 45, '宿舍小功率，煮面煮菜。', '🍲', 547],
            [1, '小提琴入门款 4/4', 'instrument', 420, '含琴弓松香和琴盒。', '🎻', 548],
            [2, '折叠自行车', 'bike', 320, '小轮径，宿舍可存放。', '🚲', 560],
            [3, 'Switch 游戏：塞尔达', 'game', 160, '实体卡带，无划痕。', '🎮', 561],
            [1, '个人名字章+印泥', 'other', 10, '可刻字。', '🔖', 562],
            [2, '雅思听力真题合集', 'book', 28, '剑桥 14-18，含音频码。', '📓', 574],
            [3, '索尼头戴式耳机', 'electronic', 180, '续航 50 小时，佩戴舒适。', '🎧', 575],
            [1, '桌上书架', 'daily', 33, '实木，书桌收纳。', '📚', 576],
            [2, '登山背包 40L', 'sport', 110, '多隔层，背负舒适。', '🎒', 588],
            [3, '小白鞋 38 码', 'clothes', 60, '干净，鞋带全新。', '👟', 589],
            [1, '便携挂烫机', 'appliance', 65, '出差宿舍都能用。', '👔', 590],
            [2, '画板+画笔套装', 'instrument', 32, '美术生出，颜料未用。', '🎨', 602],
            [3, 'U 型自行车锁', 'bike', 25, '加粗锁体，附 3 把钥匙。', '🔒', 603],
            [1, '7.1 游戏耳机', 'game', 90, '带麦克风，头梁舒适。', '🎧', 615],
            [2, '桌面小书架', 'other', 30, '拆装方便。', '📚', 616],
            [3, '普通心理学教材+笔记', 'book', 20, '彭聃龄第 5 版，附整理笔记。', '📖', 617],
            [1, '二手路由器 AX3000', 'electronic', 110, '宿舍组网用，Wi-Fi 6。', '📡', 629],
            [2, '毛巾四件套', 'daily', 16, '纯棉，全新未拆。', '🧴', 630],
            [3, '网球拍（初学款）', 'sport', 65, '附球一筒，拍面完好。', '🎾', 631],
            [1, '双肩电脑包 15.6 寸', 'clothes', 48, '防泼水，多隔层。', '💼', 643],
            [2, 'USB 加湿器', 'appliance', 22, '静音，水箱 300ml。', '💧', 644],
            [3, '毛笔书法套装', 'instrument', 28, '含宣纸与砚台。', '🖌️', 645],
            [1, '手机车载支架', 'bike', 14, '骑行通用，防震。', '📲', 657],
            [2, '盲盒手办', 'game', 55, '已拆，摆件状态。', '🧸', 658],
            [3, 'U 型枕+眼罩', 'other', 18, '午休必备，全新。', '😴', 670],
            [1, '工程制图习题集', 'book', 9, '含机械制图尺规，一并出。', '📐', 671],
            [2, 'U 盘 64GB（USB3.0）', 'electronic', 22, '读写速度快，几乎没用。', '💾', 672],
            [3, '折叠晾衣架', 'daily', 14, '阳台可用，承重 20kg。', '👕', 684],
            [1, '瑜伽球 65cm', 'sport', 20, '防爆，附打气筒。', '🧘', 685],
            [2, '棒球帽', 'clothes', 15, '黑色，可调节。', '🧢', 686],
            [3, '便携榨汁杯', 'appliance', 38, '充电式，一杯即榨。', '🥤', 698],
            [1, '狼人杀桌游全套', 'instrument', 40, '卡牌完整，聚会必备。', '🃏', 699],
            [2, '电动平衡车', 'bike', 350, '电量正常，适合代步。', '🛹', 700],
            [3, '电竞鼠标垫（大号）', 'game', 22, '顺滑，边缘锁边。', '🖱️', 712],
            [1, '电影票兑换券', 'other', 25, '本月有效，可转让。', '🎫', 713],
            [2, '数字电路与逻辑设计', 'book', 17, '配套实验手册，无缺页。', '📘', 725],
            [3, 'HDMI 高清线 2 米', 'electronic', 10, '4K 60Hz，投屏必备。', '🖥️', 726],
            [1, '不锈钢饭盒套装', 'daily', 18, '带保温袋，分格设计。', '🍱', 727],
            [2, '滑板（四轮双翘）', 'sport', 70, '轴承顺滑，板面无裂。', '🛹', 739],
            [3, '针织毛衣（女 M）', 'clothes', 42, '米白色，柔软不起球。', '🧶', 740],
            [1, '取暖小太阳', 'appliance', 40, '陶瓷加热，过热保护。', '🔥', 741],
            [2, '拼图 1000 片', 'instrument', 18, '风景系列，已拼过一次。', '🧩', 753],
            [3, '自行车车筐+后座', 'bike', 20, '通用款，易安装。', '🧺', 754],
            [1, '大富翁桌游', 'game', 35, '宿舍聚会，配件齐。', '🎲', 755],
            [2, '校园卡套+挂绳', 'other', 6, '全新，多色可选。', '🪪', 767]
        ];
        var goods = rows.map(function (r, i) {
            return {id: i + 1, userId: r[0], title: r[1], category: r[2], price: r[3], description: r[4],
                imgUrl: art(TONE[r[2]][0], TONE[r[2]][1], r[5], i), status: 1, createTime: t(r[6])};
        });
        goods[7].status = 3;
        [50,73,96,119].forEach(function (i) { if (goods[i]) goods[i].status = 3; });
        [58,89,120].forEach(function (i) { if (goods[i]) goods[i].status = 2; });   // 一件已下架，用来演示"重新上架"
        return {
            users: [
                {id: 1, username: 'PersistentOne', studentId: null, password: '', phone: null},
                {id: 2, username: 'lisi', password: '123456', phone: '13800000002'},
                {id: 3, username: 'wangwu', password: '123456', phone: '13800000003'}
            ],
            goods: goods,
            collects: [{u: 1, g: 3}, {u: 1, g: 4}],
            nextGoods: 1000, nextUser: 10
        };
    }

    function load() {
        if (mem) return mem;
        try { var s = localStorage.getItem(KEY); if (s) { mem = JSON.parse(s); if (mem && mem.users && mem.users[0] && mem.users[0].username === 'zhangsan') { mem.users[0].username = 'PersistentOne'; mem.users[0].studentId = null; mem.users[0].password = ''; mem.users[0].phone = null; localStorage.setItem(KEY, JSON.stringify(mem)); } if (mem && mem.users && mem.users[0] && mem.users[0].username === 'PersistentOne' && (mem.users[0].studentId || mem.users[0].phone)) { mem.users[0].studentId = null; mem.users[0].phone = null; localStorage.setItem(KEY, JSON.stringify(mem)); } return mem; } } catch (e) { /* ignore */ }
        mem = seed();
        return mem;
    }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* 空间不足或被禁用：仅保留在内存 */ } }
    window.__demoReset = function () {
        mem = null;
        try { localStorage.removeItem(KEY); localStorage.removeItem('trade_login_user'); localStorage.removeItem('trade_logged_out'); } catch (e) { /* ignore */ }
    };

    function ok(data, msg) { return {code: 200, msg: msg || '操作成功', data: data === undefined ? null : data}; }
    function bad(msg, code) { return {code: code || 500, msg: msg, data: null}; }
    function view(db, g) {
        var u = db.users.filter(function (x) { return x.id === g.userId; })[0];
        var o = {}; for (var k in g) o[k] = g[k];
        o.ownerName = u ? u.username : '匿名';
        return o;
    }
    function byTimeDesc(a, b) { return a.createTime < b.createTime ? 1 : a.createTime > b.createTime ? -1 : b.id - a.id; }

    function handle(path, P, J) {
        var db = load(), i, g;
        function find(id) { for (var j = 0; j < db.goods.length; j++) if (db.goods[j].id == id) return db.goods[j]; return null; }
        if (path === '/goods/suggest') {
            var kw = String(P.keyword || '').trim().toLowerCase();
            if (!kw) return ok([], '查询成功');
            var lim = Math.max(1, Math.min(+P.limit || 8, 10));
            return ok(db.goods.filter(function (x) {
                return x.status === 1 && (x.title.toLowerCase().indexOf(kw) >= 0 || (x.description || '').toLowerCase().indexOf(kw) >= 0);
            }).sort(byTimeDesc).slice(0, lim).map(function (x) { return view(db, x); }), '查询成功');
        }
        if (path === '/goods/list') {
            var l = db.goods.filter(function (x) {
                return x.status === 1 && (!P.category || x.category === P.category) && (!P.name || (x.title + x.description).indexOf(P.name) >= 0);
            }).sort(byTimeDesc);
            var size = +P.pageSize || 8, n = +P.pageNum || 1;
            return ok({total: l.length, pageNum: n, pageSize: size, pages: Math.ceil(l.length / size),
                list: l.slice((n - 1) * size, n * size).map(function (x) { return view(db, x); })}, '查询成功');
        }
        if (path === '/goods/detail') { g = find(P.id); return g ? ok(view(db, g)) : bad('商品不存在', 404); }
        if (path === '/goods/myList') return ok(db.goods.filter(function (x) { return x.userId == P.userId; }).sort(byTimeDesc).map(function (x) { return view(db, x); }));
        if (path === '/goods/add') {
            var now = new Date(), p2 = function (v) { return ('0' + v).slice(-2); };
            g = {id: db.nextGoods++, userId: +P.userId, title: P.title, category: P.category, price: +P.price, description: P.description || '',
                imgUrl: P.imgUrl || null, status: 1,
                createTime: now.getFullYear() + '-' + p2(now.getMonth() + 1) + '-' + p2(now.getDate()) + ' ' + p2(now.getHours()) + ':' + p2(now.getMinutes()) + ':' + p2(now.getSeconds())};
            db.goods.push(g); save(); return ok(g, '发布成功');
        }
        if (path === '/goods/update') {
            g = find(J.id);
            if (!g) return bad('商品不存在', 404);
            if (g.userId != J.userId) return bad('只能编辑自己发布的商品', 403);
            g.title = J.title; g.category = J.category; g.price = +J.price; g.description = J.description; g.imgUrl = J.imgUrl || null;
            save(); return ok(null, '保存成功');
        }
        if (path === '/goods/offline' || path === '/goods/online') {
            g = find(P.id);
            if (!g) return bad('商品不存在', 404);
            var off = path === '/goods/offline', from = off ? 1 : 3, to = off ? 3 : 1;
            if (g.userId != P.userId) return bad('只能操作自己发布的商品', 403);
            if (g.status !== from) return bad('当前状态不能执行该操作');
            g.status = to; save(); return ok(null, off ? '商品已下架' : '商品已重新上架');
        }
        if (path === '/goods/delete') {
            g = find(P.id);
            if (!g) return bad('商品不存在', 404);
            if (g.userId != P.userId) return bad('只能删除自己发布的物品', 403);
            db.goods = db.goods.filter(function (x) { return x.id != P.id; });
            db.collects = db.collects.filter(function (c) { return c.g != P.id; });
            save(); return ok(null, '物品已删除');
        }
        if (path === '/collect/check') return ok(db.collects.some(function (c) { return c.u == P.userId && c.g == P.goodsId; }));
        if (path === '/collect/add') {
            if (!db.collects.some(function (c) { return c.u == P.userId && c.g == P.goodsId; })) db.collects.push({u: +P.userId, g: +P.goodsId});
            save(); return ok(null, '已收藏');
        }
        if (path === '/collect/cancel') { db.collects = db.collects.filter(function (c) { return !(c.u == P.userId && c.g == P.goodsId); }); save(); return ok(null, '已取消收藏'); }
        if (path === '/collect/myList') {
            return ok(db.collects.filter(function (c) { return c.u == P.userId; }).map(function (c) { return find(c.g); })
                .filter(Boolean).map(function (x) { return view(db, x); }));
        }
        if (path === '/user/login') {
            for (i = 0; i < db.users.length; i++) {
                var u = db.users[i];
                var matchId = u.username === P.username || (u.studentId && u.studentId === P.username);
                var matchPwd = !u.password || u.password === P.password;
                if (matchId && matchPwd) return ok({id: u.id, username: u.username, studentId: u.studentId || null, phone: u.phone}, '登录成功');
            }
            return bad('用户名/学号或密码错误');
        }
        if (path === '/user/register') {
            if (db.users.some(function (x) { return x.username === J.username; })) return bad('该用户名已被注册');
            var nu = {id: db.nextUser++, username: J.username, password: J.password, phone: J.phone || null};
            db.users.push(nu); save(); return ok({id: nu.id, username: nu.username}, '注册成功');
        }
        return bad('接口不存在：' + path, 404);
    }

    var realFetch = window.fetch ? window.fetch.bind(window) : null;
    window.fetch = function (url, init) {
        init = init || {};
        var u = String(url), q = u.indexOf('?'), path = q < 0 ? u : u.slice(0, q);
        if (path.charAt(0) !== '/' && !/^(\.\/)?(goods|collect|user|upload)\//.test(path)) return realFetch ? realFetch(url, init) : Promise.reject(new Error('offline'));
        path = path.replace(/^\.?\/?/, '/');
        var P = {}, J = {};
        if (q >= 0) new URLSearchParams(u.slice(q + 1)).forEach(function (v, k) { P[k] = v; });
        var body = init.body;
        function reply(obj) {
            return new Promise(function (resolve) {
                setTimeout(function () { resolve(new Response(JSON.stringify(obj), {status: 200, headers: {'Content-Type': 'application/json'}})); }, 90 + Math.random() * 90);
            });
        }
        if (path === '/upload/image') {
            var file = body && body.get ? body.get('file') : null;
            if (!file) return reply(bad('请选择图片', 400));
            return new Promise(function (resolve) {
                var r = new FileReader();
                r.onload = function () { resolve(reply(ok(r.result, '上传成功'))); };
                r.onerror = function () { resolve(reply(bad('图片读取失败'))); };
                r.readAsDataURL(file);
            });
        }
        if (body instanceof URLSearchParams) body.forEach(function (v, k) { P[k] = v; });
        else if (typeof body === 'string' && body.charAt(0) === '{') { try { J = JSON.parse(body); } catch (e) { J = {}; } }
        try { return reply(handle(path, P, J)); } catch (e) { return reply(bad('演示数据异常：' + e.message)); }
    };
})();
