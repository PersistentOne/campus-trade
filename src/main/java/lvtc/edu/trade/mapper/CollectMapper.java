package lvtc.edu.trade.mapper;

import lvtc.edu.trade.entity.Goods;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * 收藏数据访问层
 */
@Mapper
public interface CollectMapper {

    /** 新增收藏，已存在时忽略（依赖 uk_user_goods 唯一索引，天然幂等） */
    int insertIgnore(@Param("userId") Integer userId, @Param("goodsId") Integer goodsId);

    int deleteCollect(@Param("userId") Integer userId, @Param("goodsId") Integer goodsId);

    int deleteByGoodsId(@Param("goodsId") Integer goodsId);

    int countCollect(@Param("userId") Integer userId, @Param("goodsId") Integer goodsId);

    List<Goods> selectCollectGoods(@Param("userId") Integer userId);
}
