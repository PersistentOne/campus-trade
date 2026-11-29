package lvtc.edu.trade.service.impl;

import lvtc.edu.trade.entity.Goods;
import lvtc.edu.trade.mapper.CollectMapper;
import lvtc.edu.trade.mapper.GoodsMapper;
import lvtc.edu.trade.service.GoodsService;
import lvtc.edu.trade.vo.PageResult;
import lvtc.edu.trade.vo.Result;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class GoodsServiceImpl implements GoodsService {

    private static final int DEFAULT_PAGE_SIZE = 8;
    private static final int MAX_PAGE_SIZE = 50;
    private static final int TITLE_MAX = 100;
    private static final int DESC_MAX = 2000;
    private static final BigDecimal PRICE_MAX = new BigDecimal("99999999.99");
    private static final String UPLOAD_PREFIX = "/upload/";
    private static final Set<String> CATEGORIES =
            new HashSet<>(Arrays.asList("book", "electronic", "daily", "sport", "clothes", "appliance", "instrument", "bike", "game", "other"));

    private final GoodsMapper goodsMapper;
    private final CollectMapper collectMapper;

    public GoodsServiceImpl(GoodsMapper goodsMapper, CollectMapper collectMapper) {
        this.goodsMapper = goodsMapper;
        this.collectMapper = collectMapper;
    }

    @Override
    public Result<Goods> addGoods(Goods goods) {
        if (goods == null || goods.getUserId() == null) {
            return Result.fail(Result.UNAUTHORIZED, "请先登录后再发布");
        }
        String error = validate(goods);
        if (error != null) {
            return Result.badRequest(error);
        }
        normalize(goods);
        // 新发布的商品一律在售，不信任客户端传入的状态
        goods.setStatus(Goods.STATUS_ON_SALE);
        goodsMapper.insertGoods(goods);
        return Result.success(goods, "发布成功");
    }

    @Override
    public Result<PageResult<Goods>> listGoods(String category, String name, Integer pageNum, Integer pageSize) {
        int page = pageNum == null || pageNum < 1 ? 1 : pageNum;
        int size = pageSize == null || pageSize < 1 ? DEFAULT_PAGE_SIZE : Math.min(pageSize, MAX_PAGE_SIZE);
        String keyword = name == null ? null : escapeLike(name.trim());

        long total = goodsMapper.countGoods(category, keyword);
        List<Goods> list = total > 0
                ? goodsMapper.selectGoodsList(category, keyword, (page - 1) * size, size)
                : Collections.<Goods>emptyList();
        return Result.success(new PageResult<>(total, page, size, list), "查询成功");
    }

    @Override
    public Result<List<Goods>> suggestGoods(String keyword, Integer limit) {
        String kw = keyword == null ? "" : keyword.trim();
        if (kw.isEmpty()) {
            return Result.success(Collections.<Goods>emptyList(), "查询成功");
        }
        if (kw.length() > 30) {
            kw = kw.substring(0, 30);
        }
        int size = limit == null || limit < 1 ? 8 : Math.min(limit, 10);
        return Result.success(goodsMapper.selectGoodsList(null, escapeLike(kw), 0, size), "查询成功");
    }

    @Override
    public Result<Goods> getGoodsById(Integer id) {
        if (id == null) {
            return Result.badRequest("商品 id 不能为空");
        }
        Goods goods = goodsMapper.selectById(id);
        return goods == null ? Result.<Goods>notFound("商品不存在") : Result.success(goods);
    }

    @Override
    public Result<Void> updateGoods(Goods goods) {
        if (goods == null || goods.getId() == null) {
            return Result.badRequest("商品 id 不能为空");
        }
        Goods db = goodsMapper.selectById(goods.getId());
        if (db == null) {
            return Result.notFound("商品不存在");
        }
        if (goods.getUserId() == null || !goods.getUserId().equals(db.getUserId())) {
            return Result.forbidden("只能编辑自己发布的商品");
        }
        String error = validate(goods);
        if (error != null) {
            return Result.badRequest(error);
        }
        normalize(goods);
        goodsMapper.updateById(goods);
        return Result.ok("保存成功");
    }

    @Override
    public Result<Void> offlineGoods(Integer id, Integer userId) {
        return changeStatus(id, userId, Goods.STATUS_ON_SALE, Goods.STATUS_OFFLINE,
                "只有在售的商品可以下架", "商品已下架");
    }

    @Override
    public Result<Void> onlineGoods(Integer id, Integer userId) {
        return changeStatus(id, userId, Goods.STATUS_OFFLINE, Goods.STATUS_ON_SALE,
                "只有已下架的商品可以重新上架", "商品已重新上架");
    }

    @Override
    public Result<Void> deleteGoods(Integer id, Integer userId) {
        if (id == null) {
            return Result.badRequest("商品 id 不能为空");
        }
        Goods db = goodsMapper.selectById(id);
        if (db == null) {
            return Result.notFound("商品不存在");
        }
        if (userId == null || !userId.equals(db.getUserId())) {
            return Result.forbidden("只能删除自己发布的物品");
        }
        collectMapper.deleteByGoodsId(id);
        goodsMapper.deleteById(id);
        return Result.ok("物品已删除");
    }

    @Override
    public Result<List<Goods>> listMyGoods(Integer userId) {
        if (userId == null) {
            return Result.fail(Result.UNAUTHORIZED, "请先登录");
        }
        return Result.success(goodsMapper.selectByUserId(userId));
    }

    /** 上下架：校验存在、归属、当前状态后再修改 */
    private Result<Void> changeStatus(Integer id, Integer userId, int from, int to,
                                      String wrongStatusMsg, String okMsg) {
        if (id == null) {
            return Result.badRequest("商品 id 不能为空");
        }
        Goods db = goodsMapper.selectById(id);
        if (db == null) {
            return Result.notFound("商品不存在");
        }
        if (userId == null || !userId.equals(db.getUserId())) {
            return Result.forbidden("只能操作自己发布的商品");
        }
        if (db.getStatus() == null || db.getStatus() != from) {
            return Result.fail(wrongStatusMsg);
        }
        goodsMapper.updateStatus(id, to);
        return Result.ok(okMsg);
    }

    /** 发布/编辑共用的字段校验，通过返回 null，否则返回错误信息 */
    private String validate(Goods g) {
        if (g.getTitle() == null || g.getTitle().trim().isEmpty()) {
            return "请填写物品标题";
        }
        if (g.getTitle().trim().length() > TITLE_MAX) {
            return "标题不能超过 " + TITLE_MAX + " 个字符";
        }
        if (g.getCategory() == null || !CATEGORIES.contains(g.getCategory())) {
            return "请选择正确的物品分类";
        }
        if (g.getPrice() == null || g.getPrice().signum() < 0 || g.getPrice().compareTo(PRICE_MAX) > 0) {
            return "请填写正确的价格";
        }
        if (g.getDescription() != null && g.getDescription().length() > DESC_MAX) {
            return "描述不能超过 " + DESC_MAX + " 个字符";
        }
        String img = g.getImgUrl();
        if (img != null && !img.isEmpty() && (!img.startsWith(UPLOAD_PREFIX) || img.contains(".."))) {
            return "图片地址不合法，请通过上传接口获取";
        }
        return null;
    }

    private void normalize(Goods g) {
        g.setTitle(g.getTitle().trim());
        g.setPrice(g.getPrice().setScale(2, BigDecimal.ROUND_HALF_UP));
        if (g.getDescription() != null) {
            g.setDescription(g.getDescription().trim());
        }
    }

    /** 转义 LIKE 通配符，避免用户输入 % 或 _ 造成全表匹配 */
    private static String escapeLike(String s) {
        return s.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
    }
}
