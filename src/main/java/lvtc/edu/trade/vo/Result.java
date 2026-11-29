package lvtc.edu.trade.vo;

import com.fasterxml.jackson.annotation.JsonIgnore;

/**
 * 统一响应结构：{ code, msg, data }。
 * code：200 成功；400 参数错误；401 未登录；403 无权限；404 不存在；500 其他失败。
 */
public class Result<T> {

    public static final int OK = 200;
    public static final int BAD_REQUEST = 400;
    public static final int UNAUTHORIZED = 401;
    public static final int FORBIDDEN = 403;
    public static final int NOT_FOUND = 404;
    public static final int ERROR = 500;

    private Integer code;
    private String msg;
    private T data;

    public Result() {
    }

    public Result(Integer code, String msg, T data) {
        this.code = code;
        this.msg = msg;
        this.data = data;
    }

    public static <T> Result<T> success(T data) {
        return new Result<>(OK, "操作成功", data);
    }

    public static <T> Result<T> success(T data, String msg) {
        return new Result<>(OK, msg, data);
    }

    /** 无返回数据的成功结果 */
    public static Result<Void> ok(String msg) {
        return new Result<>(OK, msg, null);
    }

    /** 通用失败（业务错误） */
    public static <T> Result<T> fail(String msg) {
        return new Result<>(ERROR, msg, null);
    }

    public static <T> Result<T> fail(int code, String msg) {
        return new Result<>(code, msg, null);
    }

    public static <T> Result<T> badRequest(String msg) {
        return fail(BAD_REQUEST, msg);
    }

    public static <T> Result<T> forbidden(String msg) {
        return fail(FORBIDDEN, msg);
    }

    public static <T> Result<T> notFound(String msg) {
        return fail(NOT_FOUND, msg);
    }

    @JsonIgnore
    public boolean isSuccess() {
        return code != null && code == OK;
    }

    public Integer getCode() {
        return code;
    }

    public void setCode(Integer code) {
        this.code = code;
    }

    public String getMsg() {
        return msg;
    }

    public void setMsg(String msg) {
        this.msg = msg;
    }

    public T getData() {
        return data;
    }

    public void setData(T data) {
        this.data = data;
    }
}
