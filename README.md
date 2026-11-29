# 校园闲置 · 校园闲置物品交易平台

Spring Boot 2.6 + MyBatis + MySQL 的前后端一体项目：前端是纯静态页面（无第三方库），随后端一起启动。

## 界面设计
采用 Apple「液态玻璃（Liquid Glass）」设计语言：导航栏、搜索、筛选、按钮、弹窗等浮层控件使用半透明折射玻璃材质（`backdrop-filter` + 边缘高光 + 跟随指针的镜面反射），内容层保持清晰；自动适配深色模式，桌面端为悬浮胶囊导航，手机端为底部玻璃标签栏；支持「减弱透明度 / 减弱动态效果」系统设置。站内跳转不整页刷新：导航栏常驻、玻璃透镜连续滑动，页面用自带的转场引擎切换（旧页「活快照」淡出 + 封面副本飞行，不使用 View Transition，所以顶栏 / 搜索栏的毛玻璃不会在转场中消失；`static/js/app.js` 内置轻量路由，直接打开任意页面地址仍然可用）。「全部闲置」为瀑布流 + 无限滚动，分类 / 搜索切换时卡片按 id 对账换位；从详情返回会恢复滚动位置。动效统一遵循 `MOTION.md`。样式集中在 `static/css/app.css`。

## 功能
- 注册 / 登录（密码 PBKDF2 加盐哈希存储）
- 商品发布（可上传图片）、编辑、下架 / 重新上架（逻辑删除）
- 首页、全部闲置（10 个分类 + 关键字，瀑布流无限滚动）、商品详情
- 实时搜索：输入即联想（`GET /goods/suggest`），首页结果就地预览，分类页同步刷新
- 关于页（`about.html`）：项目分工与更新记录，署名在页面顶部 `TEAM` 常量里修改
- 收藏 / 取消收藏、个人中心（我发布的、我的收藏）

## 运行
1. 建库建表：`mysql -uroot -p < sql/trade.sql`（已有数据库改用 `sql/upgrade.sql`，会补充 100 件示例商品与新增分类，可重复执行）
2. 启动：`mvn spring-boot:run`，或在 IDEA 运行 `TradeApplication`
3. 打开 http://localhost:8080 ，默认账号 `PersistentOne`（免密）

数据库账号和上传目录默认值见 `application.yml`，可用环境变量覆盖，无需改文件：

| 环境变量 | 默认值 |
|---|---|
| `DB_URL` | `jdbc:mysql://localhost:3306/trade?...` |
| `DB_USERNAME` / `DB_PASSWORD` | `root` / `123456` |
| `UPLOAD_PATH` | `./upload/`（运行目录下） |
| `SERVER_PORT` | `8080` |

## 目录
```
src/main/java/lvtc/edu/trade
├── controller   接口层，只做参数接收与转发
├── service      业务规则：校验、权限、状态流转
├── mapper       MyBatis 接口（SQL 在 resources/mapper/*.xml）
├── entity / vo  实体与统一返回结构 Result、PageResult
├── config       静态资源映射、全局异常处理
└── util         PasswordUtil
src/main/resources/static
├── css/app.css  全站样式（设计令牌 + 组件）
├── js/app.js    请求封装、登录态、转义、toast、导航页脚
└── *.html       各页面
```

## 接口约定
统一返回 `{ code, msg, data }`：200 成功，400 参数错误，401 未登录，403 无权限，404 不存在，500 其他失败。

## 已知限制
登录态目前只存在浏览器 localStorage，接口通过 `userId` 参数识别身份，服务端无法确认调用者真实身份。
适合课程与内网演示；上线前应改为 Session / JWT，由服务端从登录态取用户 id。

## 演示版（无需数据库）
`demo/build-demo.js` 会把整套页面和一个浏览器内的模拟后端打成单文件 `Trade-演示版.html`：双击即可打开，数据保存在浏览器 localStorage，默认账号 PersistentOne（免密）。重新生成：`node demo/build-demo.js`。

仓库内已附带构建好的文件：[`demo/Trade-演示版.html`](demo/Trade-%E6%BC%94%E7%A4%BA%E7%89%88.html)，下载后双击即可使用。
