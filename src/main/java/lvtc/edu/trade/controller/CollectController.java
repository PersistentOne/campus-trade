package lvtc.edu.trade.controller;

import lvtc.edu.trade.entity.Goods;
import lvtc.edu.trade.service.CollectService;
import lvtc.edu.trade.vo.Result;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 收藏接口
 */
@RestController
@RequestMapping("/collect")
public class CollectController {

    private final CollectService collectService;

    public CollectController(CollectService collectService) {
        this.collectService = collectService;
    }

    @PostMapping("/add")
    public Result<Void> add(@RequestParam Integer userId, @RequestParam Integer goodsId) {
        return collectService.addCollect(userId, goodsId);
    }

    @PostMapping("/cancel")
    public Result<Void> cancel(@RequestParam Integer userId, @RequestParam Integer goodsId) {
        return collectService.cancelCollect(userId, goodsId);
    }

    @GetMapping("/myList")
    public Result<List<Goods>> myList(@RequestParam Integer userId) {
        return collectService.listMyCollect(userId);
    }

    @GetMapping("/check")
    public Result<Boolean> check(@RequestParam Integer userId, @RequestParam Integer goodsId) {
        return collectService.isCollected(userId, goodsId);
    }
}
