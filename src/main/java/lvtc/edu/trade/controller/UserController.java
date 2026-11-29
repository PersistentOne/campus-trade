package lvtc.edu.trade.controller;

import lvtc.edu.trade.entity.User;
import lvtc.edu.trade.service.UserService;
import lvtc.edu.trade.vo.Result;
import org.springframework.web.bind.annotation.*;

/**
 * 用户接口：登录、注册
 */
@RestController
@RequestMapping("/user")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    /** POST /user/login（表单参数 username、password） */
    @PostMapping("/login")
    public Result<User> login(@RequestParam String username, @RequestParam(required = false, defaultValue = "") String password) {
        return userService.login(username, password);
    }

    /** POST /user/register（JSON：username、password、phone） */
    @PostMapping("/register")
    public Result<User> register(@RequestBody User user) {
        return userService.register(user);
    }
}
