package lvtc.edu.trade.service.impl;

import lvtc.edu.trade.entity.User;
import lvtc.edu.trade.mapper.UserMapper;
import lvtc.edu.trade.service.UserService;
import lvtc.edu.trade.util.PasswordUtil;
import lvtc.edu.trade.vo.Result;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;

import java.util.regex.Pattern;

@Service
public class UserServiceImpl implements UserService {

    private static final Pattern PHONE = Pattern.compile("^1\\d{10}$");
    private static final int USERNAME_MIN = 2;
    private static final int USERNAME_MAX = 20;
    private static final int PASSWORD_MIN = 6;
    private static final int PASSWORD_MAX = 32;

    private final UserMapper userMapper;

    public UserServiceImpl(UserMapper userMapper) {
        this.userMapper = userMapper;
    }

    @Override
    public Result<User> login(String username, String password) {
        if (isBlank(username)) {
            return Result.badRequest("用户名或学号不能为空");
        }
        User user = userMapper.selectByUsername(username.trim());
        boolean passwordless = user != null && isBlank(user.getPassword());
        if (user == null || (!passwordless && (isBlank(password) || !PasswordUtil.matches(password, user.getPassword())))) {
            return Result.fail("用户名/学号或密码错误");
        }
        if (user.getStatus() != null && user.getStatus() != User.STATUS_NORMAL) {
            return Result.forbidden("该账号已被禁用或冻结");
        }
        // 历史明文密码：登录成功后自动升级为哈希
        if (!passwordless && PasswordUtil.isLegacy(user.getPassword())) {
            userMapper.updatePassword(user.getId(), PasswordUtil.encode(password));
        }
        user.setPassword(null);
        return Result.success(user, "登录成功");
    }

    @Override
    public Result<User> register(User user) {
        if (user == null || isBlank(user.getUsername())) {
            return Result.badRequest("用户名不能为空");
        }
        String username = user.getUsername().trim();
        if (username.length() < USERNAME_MIN || username.length() > USERNAME_MAX) {
            return Result.badRequest("用户名长度需为 " + USERNAME_MIN + "-" + USERNAME_MAX + " 个字符");
        }
        String password = user.getPassword();
        if (password == null || password.length() < PASSWORD_MIN || password.length() > PASSWORD_MAX) {
            return Result.badRequest("密码长度需为 " + PASSWORD_MIN + "-" + PASSWORD_MAX + " 位");
        }
        String phone = isBlank(user.getPhone()) ? null : user.getPhone().trim();
        if (phone != null && !PHONE.matcher(phone).matches()) {
            return Result.badRequest("手机号格式不正确");
        }
        if (userMapper.selectByUsername(username) != null) {
            return Result.fail("该用户名已被注册");
        }

        User toSave = new User();
        toSave.setUsername(username);
        toSave.setPassword(PasswordUtil.encode(password));
        toSave.setPhone(phone);
        toSave.setStatus(User.STATUS_NORMAL);
        try {
            userMapper.insertUser(toSave);
        } catch (DuplicateKeyException e) {
            // 并发注册同名用户时由唯一索引兜底
            return Result.fail("该用户名已被注册");
        }
        toSave.setPassword(null);
        return Result.success(toSave, "注册成功");
    }

    private static boolean isBlank(String s) {
        return s == null || s.trim().isEmpty();
    }
}
