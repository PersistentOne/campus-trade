package lvtc.edu.trade.service;

import lvtc.edu.trade.entity.Goods;
import lvtc.edu.trade.vo.PageResult;
import lvtc.edu.trade.vo.Result;

import java.util.List;

public interface GoodsService {

    /** 发布商品（状态固定为在售） */
    Result<Goods> addGoods(Goods goods);

    /** 分页查询在售商品 */
    Result<PageResult<Goods>> listGoods(String category, String name, Integer pageNum, Integer pageSize);

    /** 搜索联想：关键字为空返回空列表；limit 限制在 1~10 */
    Result<List<Goods>> suggestGoods(String keyword, Integer limit);

    Result<Goods> getGoodsById(Integer id);

    /** 编辑商品：仅发布人本人可操作 */
    Result<Void> updateGoods(Goods goods);

    /** 下架（逻辑删除，status = 3）：仅发布人本人、仅在售商品可操作 */
    Result<Void> offlineGoods(Integer id, Integer userId);

    /** 重新上架（status = 1）：仅发布人本人、仅已下架商品可操作 */
    Result<Void> onlineGoods(Integer id, Integer userId);

    /** 永久删除商品（仅发布人本人可操作） */
    Result<Void> deleteGoods(Integer id, Integer userId);

    /** 我发布的商品（含已下架） */
    Result<List<Goods>> listMyGoods(Integer userId);
}
