package lvtc.edu.trade.mapper;

import lvtc.edu.trade.entity.Goods;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * 商品数据访问层
 */
@Mapper
public interface GoodsMapper {

    int insertGoods(Goods goods);

    /** 分页查询在售商品，category / name 可为空 */
    List<Goods> selectGoodsList(@Param("category") String category,
                                @Param("name") String name,
                                @Param("offset") int offset,
                                @Param("pageSize") int pageSize);

    long countGoods(@Param("category") String category, @Param("name") String name);

    Goods selectById(@Param("id") Integer id);

    /** 编辑商品基础信息（不改发布人与状态） */
    int updateById(Goods goods);

    /** 某用户发布的全部商品（含已下架） */
    List<Goods> selectByUserId(@Param("userId") Integer userId);

    int updateStatus(@Param("id") Integer id, @Param("status") Integer status);

    int deleteById(@Param("id") Integer id);
}
