package lvtc.edu.trade.entity;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.Date;

/**
 * 用户（表 user）。password 只允许写入（注册请求），永远不会出现在响应 JSON 中。
 */
public class User {

    /** 账号状态：0 禁用，1 正常，2 冻结 */
    public static final int STATUS_NORMAL = 1;

    private Integer id;
    private String username;
    private String studentId;
    private String password;
    private String phone;
    private Date createTime;
    private Integer status;

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public String getStudentId() {
        return studentId;
    }

    public void setStudentId(String studentId) {
        this.studentId = studentId;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public Date getCreateTime() {
        return createTime;
    }

    public void setCreateTime(Date createTime) {
        this.createTime = createTime;
    }

    public Integer getStatus() {
        return status;
    }

    public void setStatus(Integer status) {
        this.status = status;
    }
}
