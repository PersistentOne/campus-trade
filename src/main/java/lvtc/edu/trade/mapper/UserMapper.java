package lvtc.edu.trade.mapper;

import lvtc.edu.trade.entity.User;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

/**
 * 用户数据访问层
 */
@Mapper
public interface UserMapper {

    /** 新增用户（自增主键回填） */
    int insertUser(User user);

    /** 按用户名查询（登录、注册查重） */
    User selectByUsername(@Param("username") String username);

    /** 更新密码（历史明文密码升级为哈希） */
    int updatePassword(@Param("id") Integer id, @Param("password") String password);
}
