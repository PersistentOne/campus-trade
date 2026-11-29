package lvtc.edu.trade.service;

import lvtc.edu.trade.entity.User;
import lvtc.edu.trade.vo.Result;

public interface UserService {

    /** 登录：成功返回用户信息（不含密码） */
    Result<User> login(String username, String password);

    /** 注册：成功返回新用户信息（不含密码） */
    Result<User> register(User user);
}
