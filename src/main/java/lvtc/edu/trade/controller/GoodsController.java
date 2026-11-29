package lvtc.edu.trade.controller;

import lvtc.edu.trade.entity.Goods;
import lvtc.edu.trade.service.GoodsService;
import lvtc.edu.trade.vo.PageResult;
import lvtc.edu.trade.vo.Result;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 商品接口
 */
@RestController
@RequestMapping("/goods")
public class GoodsController {

    private final GoodsService goodsService;

    public GoodsController(GoodsService goodsService) {
        this.goodsService = goodsService;
    }

    /** POST /goods/add（表单参数） */
    @PostMapping("/add")
    public Result<Goods> add(Goods goods) {
        return goodsService.addGoods(goods);
    }

    /** GET /goods/list?pageNum=1&pageSize=8&category=book&name=教材 */
    @GetMapping("/list")
    public Result<PageResult<Goods>> list(@RequestParam(required = false) String category,
                                          @RequestParam(required = false) String name,
                                          @RequestParam(defaultValue = "1") Integer pageNum,
                                          @RequestParam(defaultValue = "8") Integer pageSize) {
        return goodsService.listGoods(category, name, pageNum, pageSize);
    }

    /** GET /goods/suggest?keyword=教&limit=8 —— 搜索联想：按关键字返回最多 limit 件在售商品（最新优先） */
    @GetMapping("/suggest")
    public Result<List<Goods>> suggest(@RequestParam(required = false) String keyword,
                                       @RequestParam(defaultValue = "8") Integer limit) {
        return goodsService.suggestGoods(keyword, limit);
    }

    /** GET /goods/detail?id=1 */
    @GetMapping("/detail")
    public Result<Goods> detail(@RequestParam Integer id) {
        return goodsService.getGoodsById(id);
    }

    /** POST /goods/update（JSON，需携带 id 与发布人 userId） */
    @PostMapping("/update")
    public Result<Void> update(@RequestBody Goods goods) {
        return goodsService.updateGoods(goods);
    }

    /** POST /goods/offline?id=1&userId=1 */
    @PostMapping("/offline")
    public Result<Void> offline(@RequestParam Integer id, @RequestParam Integer userId) {
        return goodsService.offlineGoods(id, userId);
    }

    /** POST /goods/online?id=1&userId=1 */
    @PostMapping("/online")
    public Result<Void> online(@RequestParam Integer id, @RequestParam Integer userId) {
        return goodsService.onlineGoods(id, userId);
    }

    /** POST /goods/delete?id=1&userId=1 */
    @PostMapping("/delete")
    public Result<Void> delete(@RequestParam Integer id, @RequestParam Integer userId) {
        return goodsService.deleteGoods(id, userId);
    }

    /** GET /goods/myList?userId=1 */
    @GetMapping("/myList")
    public Result<List<Goods>> myList(@RequestParam Integer userId) {
        return goodsService.listMyGoods(userId);
    }
}
