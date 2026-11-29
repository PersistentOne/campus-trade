package lvtc.edu.trade.service.impl;

import lvtc.edu.trade.entity.Goods;
import lvtc.edu.trade.mapper.CollectMapper;
import lvtc.edu.trade.mapper.GoodsMapper;
import lvtc.edu.trade.service.CollectService;
import lvtc.edu.trade.vo.Result;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CollectServiceImpl implements CollectService {

    private final CollectMapper collectMapper;
    private final GoodsMapper goodsMapper;

    public CollectServiceImpl(CollectMapper collectMapper, GoodsMapper goodsMapper) {
        this.collectMapper = collectMapper;
        this.goodsMapper = goodsMapper;
    }

    @Override
    public Result<Void> addCollect(Integer userId, Integer goodsId) {
        if (userId == null || goodsId == null) {
            return Result.fail(Result.UNAUTHORIZED, "请先登录");
        }
        if (goodsMapper.selectById(goodsId) == null) {
            return Result.notFound("商品不存在");
        }
        collectMapper.insertIgnore(userId, goodsId);
        return Result.ok("已收藏");
    }

    @Override
    public Result<Void> cancelCollect(Integer userId, Integer goodsId) {
        if (userId == null || goodsId == null) {
            return Result.badRequest("参数不完整");
        }
        collectMapper.deleteCollect(userId, goodsId);
        return Result.ok("已取消收藏");
    }

    @Override
    public Result<List<Goods>> listMyCollect(Integer userId) {
        if (userId == null) {
            return Result.fail(Result.UNAUTHORIZED, "请先登录");
        }
        return Result.success(collectMapper.selectCollectGoods(userId));
    }

    @Override
    public Result<Boolean> isCollected(Integer userId, Integer goodsId) {
        if (userId == null || goodsId == null) {
            return Result.success(false);
        }
        return Result.success(collectMapper.countCollect(userId, goodsId) > 0);
    }
}
