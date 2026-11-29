package lvtc.edu.trade.service;

import lvtc.edu.trade.entity.Goods;
import lvtc.edu.trade.vo.Result;

import java.util.List;

public interface CollectService {

    Result<Void> addCollect(Integer userId, Integer goodsId);

    Result<Void> cancelCollect(Integer userId, Integer goodsId);

    Result<List<Goods>> listMyCollect(Integer userId);

    Result<Boolean> isCollected(Integer userId, Integer goodsId);
}
