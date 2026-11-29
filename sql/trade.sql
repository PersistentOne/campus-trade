-- ============================================================
-- 校园闲置物品交易平台 - 数据库初始化脚本
-- 会重建 user / goods / user_collect 三张表，请只在全新环境执行。
-- 已有数据请改用 upgrade.sql。
-- 默认账号：PersistentOne（免密），其他测试账号：lisi / wangwu，密码 123456
-- 执行：mysql -uroot -p < trade.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS `trade` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `trade`;

DROP TABLE IF EXISTS `user_collect`;
DROP TABLE IF EXISTS `goods`;
DROP TABLE IF EXISTS `user`;

-- 用户表（password 存 PBKDF2 哈希，需 128 位长度）
CREATE TABLE `user`
(
    `id`          INT          NOT NULL AUTO_INCREMENT COMMENT '主键',
    `username`    VARCHAR(50)  NOT NULL COMMENT '用户名',
    `student_id`  VARCHAR(32)           DEFAULT NULL COMMENT '学号',
    `password`    VARCHAR(128) NOT NULL COMMENT '密码哈希',
    `phone`       VARCHAR(11)           DEFAULT NULL COMMENT '手机号',
    `create_time` DATETIME              DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `status`      TINYINT               DEFAULT 1 COMMENT '状态(0:禁用,1:正常,2:冻结)',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_username` (`username`),
    UNIQUE KEY `uk_student_id` (`student_id`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '用户表';

-- 商品表  status: 0 待审核 / 1 在售 / 2 已成交 / 3 已下架（逻辑删除）
CREATE TABLE `goods`
(
    `id`          INT            NOT NULL AUTO_INCREMENT COMMENT '主键',
    `user_id`     INT            NOT NULL COMMENT '发布人id',
    `title`       VARCHAR(100)   NOT NULL COMMENT '商品标题',
    `category`    VARCHAR(50)             DEFAULT NULL COMMENT '分类：book/electronic/daily/sport/clothes/appliance/instrument/bike/game/other',
    `price`       DECIMAL(10, 2) NOT NULL COMMENT '价格',
    `description` TEXT                    DEFAULT NULL COMMENT '商品描述',
    `img_url`     VARCHAR(255)            DEFAULT NULL COMMENT '图片路径',
    `status`      TINYINT                 DEFAULT 1 COMMENT '状态',
    `create_time` DATETIME                DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    PRIMARY KEY (`id`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_status_time` (`status`, `create_time`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '商品表';

-- 收藏表
CREATE TABLE `user_collect`
(
    `id`          INT      NOT NULL AUTO_INCREMENT COMMENT '主键',
    `user_id`     INT      NOT NULL COMMENT '用户id',
    `goods_id`    INT      NOT NULL COMMENT '商品id',
    `create_time` DATETIME          DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_user_goods` (`user_id`, `goods_id`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '商品收藏表';

-- 测试数据
INSERT INTO `user` (`username`, `student_id`, `password`, `phone`, `status`)
VALUES ('PersistentOne', NULL, '', NULL, 1),
       ('lisi', NULL, 'pbkdf2$10000$5esA3dcd4yHkSt5/8EryWA==$eenozgbGDMUyB0tgC2xQG4vh70jsAy4opT6wELSaxXU=', '13800000002', 1),
       ('wangwu', NULL, 'pbkdf2$10000$5esA3dcd4yHkSt5/8EryWA==$eenozgbGDMUyB0tgC2xQG4vh70jsAy4opT6wELSaxXU=', '13800000003', 1);

INSERT INTO `goods` (`user_id`, `title`, `category`, `price`, `description`, `img_url`, `status`)
VALUES (1, '二手高数教材', 'book', 15.00, '几乎全新，笔记很少', NULL, 1),
       (1, '大学英语四级真题', 'book', 20.00, '2021-2025 全套，无涂写', NULL, 1),
       (2, '校园自行车', 'sport', 120.00, '好骑，刹车正常', NULL, 1),
       (2, '蓝牙耳机', 'electronic', 65.00, '续航良好，无破损', NULL, 1),
       (3, '宿舍台灯', 'daily', 22.00, 'LED 护眼台灯，可调光', NULL, 1),
       (3, '电竞鼠标', 'electronic', 40.00, '按键灵敏，带包装', NULL, 1),
       (1, '宿舍收纳柜', 'daily', 35.00, '组装简易收纳箱', NULL, 1),
       (2, '羽毛球拍', 'sport', 50.00, '只打过几次，完好', NULL, 3);

-- ===== 扩充示例商品（100 件，覆盖 10 个分类）=====
INSERT INTO `goods` (`user_id`, `title`, `category`, `price`, `description`, `img_url`, `status`, `create_time`)
VALUES
       (2, '考研英语一真题（黄皮书）', 'book', 32.00, '2015-2024 年真题全解，少量笔记。', NULL, 1, DATE_SUB(NOW(), INTERVAL 272 HOUR)),
       (3, 'AirPods 二代（带充电盒）', 'electronic', 260.00, '功能正常，电池健康，送保护套。', NULL, 1, DATE_SUB(NOW(), INTERVAL 273 HOUR)),
       (1, '宿舍床帘（遮光款）', 'daily', 28.00, '单人床适用，遮光性好。', NULL, 1, DATE_SUB(NOW(), INTERVAL 285 HOUR)),
       (2, '李宁羽毛球拍（碳素）', 'sport', 88.00, '含拍线，握把新换。', NULL, 1, DATE_SUB(NOW(), INTERVAL 286 HOUR)),
       (3, '耐克运动鞋 42 码', 'clothes', 180.00, '穿过几次，鞋底磨损小。', NULL, 1, DATE_SUB(NOW(), INTERVAL 287 HOUR)),
       (1, '吹风机 1800W', 'appliance', 30.00, '负离子，三档风温。', NULL, 1, DATE_SUB(NOW(), INTERVAL 299 HOUR)),
       (2, '尤克里里 23 寸', 'instrument', 150.00, '送琴包和调音器。', NULL, 1, DATE_SUB(NOW(), INTERVAL 300 HOUR)),
       (3, '电动滑板车（折叠）', 'bike', 480.00, '续航 25km，刹车灵敏。', NULL, 1, DATE_SUB(NOW(), INTERVAL 301 HOUR)),
       (1, 'Switch Pro 手柄', 'game', 180.00, '原装，无漂移。', NULL, 1, DATE_SUB(NOW(), INTERVAL 313 HOUR)),
       (2, '毕业季纪念相册', 'other', 20.00, '全新，空白内页。', NULL, 1, DATE_SUB(NOW(), INTERVAL 314 HOUR)),
       (3, '马克思主义基本原理概论', 'book', 8.00, '期末复习用，干净无涂写。', NULL, 1, DATE_SUB(NOW(), INTERVAL 315 HOUR)),
       (1, '罗技 G304 无线鼠标', 'electronic', 95.00, '电竞轻量化，带接收器。', NULL, 1, DATE_SUB(NOW(), INTERVAL 327 HOUR)),
       (2, '迷你冰箱 30L', 'daily', 260.00, '静音，宿舍可用，制冷正常。', NULL, 1, DATE_SUB(NOW(), INTERVAL 328 HOUR)),
       (3, '乒乓球拍套装', 'sport', 35.00, '双面反胶，附 3 球。', NULL, 1, DATE_SUB(NOW(), INTERVAL 340 HOUR)),
       (1, '优衣库羽绒服 L', 'clothes', 150.00, '黑色，轻薄保暖，已清洗。', NULL, 1, DATE_SUB(NOW(), INTERVAL 341 HOUR)),
       (2, '迷你烤面包机', 'appliance', 60.00, '宿舍早餐神器，功能正常。', NULL, 1, DATE_SUB(NOW(), INTERVAL 342 HOUR)),
       (3, '电子琴 61 键', 'instrument', 380.00, '含琴架和电源，音色多。', NULL, 1, DATE_SUB(NOW(), INTERVAL 354 HOUR)),
       (1, '山地自行车 26 寸', 'bike', 260.00, '变速顺畅，送头盔。', NULL, 1, DATE_SUB(NOW(), INTERVAL 355 HOUR)),
       (2, 'PS5 手柄（白色）', 'game', 290.00, '续航正常，无摇杆漂移。', NULL, 1, DATE_SUB(NOW(), INTERVAL 356 HOUR)),
       (3, '文具大礼包', 'other', 25.00, '笔、本、便利贴，未拆。', NULL, 1, DATE_SUB(NOW(), INTERVAL 368 HOUR)),
       (1, '电路原理（第5版）', 'book', 18.00, '邱关源版，含课后习题答案册。', NULL, 1, DATE_SUB(NOW(), INTERVAL 369 HOUR)),
       (2, '小米手环 8', 'electronic', 120.00, '表带可换，轻微使用痕迹。', NULL, 1, DATE_SUB(NOW(), INTERVAL 370 HOUR)),
       (3, '洗衣液+衣架套装', 'daily', 12.00, '未拆封，毕业清货。', NULL, 3, DATE_SUB(NOW(), INTERVAL 382 HOUR)),
       (1, '跑步腰包', 'sport', 12.00, '防水，防颠不晃。', NULL, 1, DATE_SUB(NOW(), INTERVAL 383 HOUR)),
       (2, '帆布书包（大容量）', 'clothes', 38.00, '耐磨，拉链顺滑。', NULL, 1, DATE_SUB(NOW(), INTERVAL 395 HOUR)),
       (3, '电动牙刷（含刷头）', 'appliance', 70.00, '充电一次可用两周。', NULL, 1, DATE_SUB(NOW(), INTERVAL 396 HOUR)),
       (1, '口琴（24 孔）', 'instrument', 35.00, '音准好，附盒。', NULL, 1, DATE_SUB(NOW(), INTERVAL 397 HOUR)),
       (2, '骑行头盔', 'bike', 45.00, 'M 码，几乎全新。', NULL, 1, DATE_SUB(NOW(), INTERVAL 409 HOUR)),
       (3, '乐高机械组', 'game', 210.00, '已拼好，零件齐全。', NULL, 1, DATE_SUB(NOW(), INTERVAL 410 HOUR)),
       (1, '多肉盆栽', 'other', 12.00, '带盆，养得很好。', NULL, 1, DATE_SUB(NOW(), INTERVAL 411 HOUR)),
       (2, '有机化学（上下册）', 'book', 26.00, '南大版，重点已划，九成新。', NULL, 2, DATE_SUB(NOW(), INTERVAL 423 HOUR)),
       (3, '移动电源 20000mAh', 'electronic', 55.00, '22.5W 快充，容量足。', NULL, 1, DATE_SUB(NOW(), INTERVAL 424 HOUR)),
       (1, '行李箱 24 寸', 'daily', 75.00, '万向轮顺滑，密码锁完好。', NULL, 1, DATE_SUB(NOW(), INTERVAL 425 HOUR)),
       (2, '哑铃 10kg 一对', 'sport', 95.00, '可调节，宿舍健身。', NULL, 1, DATE_SUB(NOW(), INTERVAL 437 HOUR)),
       (3, '牛仔外套 M', 'clothes', 55.00, '水洗做旧，版型好。', NULL, 1, DATE_SUB(NOW(), INTERVAL 438 HOUR)),
       (1, 'USB 小台扇', 'appliance', 16.00, '静音，三档风速。', NULL, 1, DATE_SUB(NOW(), INTERVAL 450 HOUR)),
       (2, '吉他变调夹+拨片', 'instrument', 10.00, '全新未拆封。', NULL, 1, DATE_SUB(NOW(), INTERVAL 451 HOUR)),
       (3, '自行车打气筒', 'bike', 12.00, '便携款，美嘴法嘴通用。', NULL, 1, DATE_SUB(NOW(), INTERVAL 452 HOUR)),
       (1, '三国杀全套', 'game', 48.00, '含扩展包，卡牌完整。', NULL, 1, DATE_SUB(NOW(), INTERVAL 464 HOUR)),
       (2, '自动开合雨伞', 'other', 15.00, '加固伞骨，防风。', NULL, 1, DATE_SUB(NOW(), INTERVAL 465 HOUR)),
       (3, 'C 语言程序设计（第四版）', 'book', 10.00, '谭浩强经典，附上机实验指导。', NULL, 1, DATE_SUB(NOW(), INTERVAL 466 HOUR)),
       (1, 'Kindle 青春版', 'electronic', 420.00, '屏幕无划痕，送皮套。', NULL, 1, DATE_SUB(NOW(), INTERVAL 478 HOUR)),
       (2, '电热水壶 1.2L', 'daily', 20.00, '自动断电，无水垢。', NULL, 1, DATE_SUB(NOW(), INTERVAL 479 HOUR)),
       (3, '护膝护腕套装', 'sport', 24.00, '透气，运动防护。', NULL, 1, DATE_SUB(NOW(), INTERVAL 480 HOUR)),
       (1, '冬季围巾手套套装', 'clothes', 26.00, '羊毛混纺，保暖。', NULL, 1, DATE_SUB(NOW(), INTERVAL 492 HOUR)),
       (2, '空气炸锅 3L', 'appliance', 110.00, '无油少烟，已清洗。', NULL, 3, DATE_SUB(NOW(), INTERVAL 493 HOUR)),
       (3, '卡林巴拇指琴', 'instrument', 45.00, '17 音，适合入门。', NULL, 1, DATE_SUB(NOW(), INTERVAL 505 HOUR)),
       (1, '电动车头盔+雨衣', 'bike', 30.00, '成人款，全新。', NULL, 1, DATE_SUB(NOW(), INTERVAL 506 HOUR)),
       (2, '三阶魔方（竞速）', 'game', 18.00, '顺滑，已润滑。', NULL, 1, DATE_SUB(NOW(), INTERVAL 507 HOUR)),
       (3, '触控小夜灯', 'other', 9.00, '触控调光，USB 供电。', NULL, 1, DATE_SUB(NOW(), INTERVAL 519 HOUR)),
       (1, '托福词汇红宝书', 'book', 15.00, '新版，仅翻过一遍。', NULL, 1, DATE_SUB(NOW(), INTERVAL 520 HOUR)),
       (2, '无线充电板', 'electronic', 25.00, '15W 快充，手机通用。', NULL, 1, DATE_SUB(NOW(), INTERVAL 521 HOUR)),
       (3, '懒人沙发豆袋', 'daily', 45.00, '可拆洗，适合宿舍。', NULL, 1, DATE_SUB(NOW(), INTERVAL 533 HOUR)),
       (1, '泳镜+泳帽', 'sport', 18.00, '防雾防水，全新。', NULL, 1, DATE_SUB(NOW(), INTERVAL 534 HOUR)),
       (2, '西装一套（M 码）', 'clothes', 120.00, '面试穿过一次，干洗过。', NULL, 1, DATE_SUB(NOW(), INTERVAL 535 HOUR)),
       (3, '电煮锅 1.5L', 'appliance', 45.00, '宿舍小功率，煮面煮菜。', NULL, 1, DATE_SUB(NOW(), INTERVAL 547 HOUR)),
       (1, '小提琴入门款 4/4', 'instrument', 420.00, '含琴弓松香和琴盒。', NULL, 1, DATE_SUB(NOW(), INTERVAL 548 HOUR)),
       (2, '折叠自行车', 'bike', 320.00, '小轮径，宿舍可存放。', NULL, 1, DATE_SUB(NOW(), INTERVAL 560 HOUR)),
       (3, 'Switch 游戏：塞尔达', 'game', 160.00, '实体卡带，无划痕。', NULL, 1, DATE_SUB(NOW(), INTERVAL 561 HOUR)),
       (1, '个人名字章+印泥', 'other', 10.00, '可刻字。', NULL, 1, DATE_SUB(NOW(), INTERVAL 562 HOUR)),
       (2, '雅思听力真题合集', 'book', 28.00, '剑桥 14-18，含音频码。', NULL, 1, DATE_SUB(NOW(), INTERVAL 574 HOUR)),
       (3, '索尼头戴式耳机', 'electronic', 180.00, '续航 50 小时，佩戴舒适。', NULL, 2, DATE_SUB(NOW(), INTERVAL 575 HOUR)),
       (1, '桌上书架', 'daily', 33.00, '实木，书桌收纳。', NULL, 1, DATE_SUB(NOW(), INTERVAL 576 HOUR)),
       (2, '登山背包 40L', 'sport', 110.00, '多隔层，背负舒适。', NULL, 1, DATE_SUB(NOW(), INTERVAL 588 HOUR)),
       (3, '小白鞋 38 码', 'clothes', 60.00, '干净，鞋带全新。', NULL, 1, DATE_SUB(NOW(), INTERVAL 589 HOUR)),
       (1, '便携挂烫机', 'appliance', 65.00, '出差宿舍都能用。', NULL, 1, DATE_SUB(NOW(), INTERVAL 590 HOUR)),
       (2, '画板+画笔套装', 'instrument', 32.00, '美术生出，颜料未用。', NULL, 1, DATE_SUB(NOW(), INTERVAL 602 HOUR)),
       (3, 'U 型自行车锁', 'bike', 25.00, '加粗锁体，附 3 把钥匙。', NULL, 1, DATE_SUB(NOW(), INTERVAL 603 HOUR)),
       (1, '7.1 游戏耳机', 'game', 90.00, '带麦克风，头梁舒适。', NULL, 3, DATE_SUB(NOW(), INTERVAL 615 HOUR)),
       (2, '桌面小书架', 'other', 30.00, '拆装方便。', NULL, 1, DATE_SUB(NOW(), INTERVAL 616 HOUR)),
       (3, '普通心理学教材+笔记', 'book', 20.00, '彭聃龄第 5 版，附整理笔记。', NULL, 1, DATE_SUB(NOW(), INTERVAL 617 HOUR)),
       (1, '二手路由器 AX3000', 'electronic', 110.00, '宿舍组网用，Wi-Fi 6。', NULL, 1, DATE_SUB(NOW(), INTERVAL 629 HOUR)),
       (2, '毛巾四件套', 'daily', 16.00, '纯棉，全新未拆。', NULL, 1, DATE_SUB(NOW(), INTERVAL 630 HOUR)),
       (3, '网球拍（初学款）', 'sport', 65.00, '附球一筒，拍面完好。', NULL, 1, DATE_SUB(NOW(), INTERVAL 631 HOUR)),
       (1, '双肩电脑包 15.6 寸', 'clothes', 48.00, '防泼水，多隔层。', NULL, 1, DATE_SUB(NOW(), INTERVAL 643 HOUR)),
       (2, 'USB 加湿器', 'appliance', 22.00, '静音，水箱 300ml。', NULL, 1, DATE_SUB(NOW(), INTERVAL 644 HOUR)),
       (3, '毛笔书法套装', 'instrument', 28.00, '含宣纸与砚台。', NULL, 1, DATE_SUB(NOW(), INTERVAL 645 HOUR)),
       (1, '手机车载支架', 'bike', 14.00, '骑行通用，防震。', NULL, 1, DATE_SUB(NOW(), INTERVAL 657 HOUR)),
       (2, '盲盒手办', 'game', 55.00, '已拆，摆件状态。', NULL, 1, DATE_SUB(NOW(), INTERVAL 658 HOUR)),
       (3, 'U 型枕+眼罩', 'other', 18.00, '午休必备，全新。', NULL, 1, DATE_SUB(NOW(), INTERVAL 670 HOUR)),
       (1, '工程制图习题集', 'book', 9.00, '含机械制图尺规，一并出。', NULL, 1, DATE_SUB(NOW(), INTERVAL 671 HOUR)),
       (2, 'U 盘 64GB（USB3.0）', 'electronic', 22.00, '读写速度快，几乎没用。', NULL, 1, DATE_SUB(NOW(), INTERVAL 672 HOUR)),
       (3, '折叠晾衣架', 'daily', 14.00, '阳台可用，承重 20kg。', NULL, 1, DATE_SUB(NOW(), INTERVAL 684 HOUR)),
       (1, '瑜伽球 65cm', 'sport', 20.00, '防爆，附打气筒。', NULL, 1, DATE_SUB(NOW(), INTERVAL 685 HOUR)),
       (2, '棒球帽', 'clothes', 15.00, '黑色，可调节。', NULL, 1, DATE_SUB(NOW(), INTERVAL 686 HOUR)),
       (3, '便携榨汁杯', 'appliance', 38.00, '充电式，一杯即榨。', NULL, 1, DATE_SUB(NOW(), INTERVAL 698 HOUR)),
       (1, '狼人杀桌游全套', 'instrument', 40.00, '卡牌完整，聚会必备。', NULL, 1, DATE_SUB(NOW(), INTERVAL 699 HOUR)),
       (2, '电动平衡车', 'bike', 350.00, '电量正常，适合代步。', NULL, 1, DATE_SUB(NOW(), INTERVAL 700 HOUR)),
       (3, '电竞鼠标垫（大号）', 'game', 22.00, '顺滑，边缘锁边。', NULL, 1, DATE_SUB(NOW(), INTERVAL 712 HOUR)),
       (1, '电影票兑换券', 'other', 25.00, '本月有效，可转让。', NULL, 1, DATE_SUB(NOW(), INTERVAL 713 HOUR)),
       (2, '数字电路与逻辑设计', 'book', 17.00, '配套实验手册，无缺页。', NULL, 1, DATE_SUB(NOW(), INTERVAL 725 HOUR)),
       (3, 'HDMI 高清线 2 米', 'electronic', 10.00, '4K 60Hz，投屏必备。', NULL, 3, DATE_SUB(NOW(), INTERVAL 726 HOUR)),
       (1, '不锈钢饭盒套装', 'daily', 18.00, '带保温袋，分格设计。', NULL, 2, DATE_SUB(NOW(), INTERVAL 727 HOUR)),
       (2, '滑板（四轮双翘）', 'sport', 70.00, '轴承顺滑，板面无裂。', NULL, 1, DATE_SUB(NOW(), INTERVAL 739 HOUR)),
       (3, '针织毛衣（女 M）', 'clothes', 42.00, '米白色，柔软不起球。', NULL, 1, DATE_SUB(NOW(), INTERVAL 740 HOUR)),
       (1, '取暖小太阳', 'appliance', 40.00, '陶瓷加热，过热保护。', NULL, 1, DATE_SUB(NOW(), INTERVAL 741 HOUR)),
       (2, '拼图 1000 片', 'instrument', 18.00, '风景系列，已拼过一次。', NULL, 1, DATE_SUB(NOW(), INTERVAL 753 HOUR)),
       (3, '自行车车筐+后座', 'bike', 20.00, '通用款，易安装。', NULL, 1, DATE_SUB(NOW(), INTERVAL 754 HOUR)),
       (1, '大富翁桌游', 'game', 35.00, '宿舍聚会，配件齐。', NULL, 1, DATE_SUB(NOW(), INTERVAL 755 HOUR)),
       (2, '校园卡套+挂绳', 'other', 6.00, '全新，多色可选。', NULL, 1, DATE_SUB(NOW(), INTERVAL 767 HOUR));
