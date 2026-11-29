package lvtc.edu.trade.controller;

import lvtc.edu.trade.vo.Result;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

/**
 * 图片上传：校验大小与文件头真实类型，UUID 重命名后保存到 upload.path，
 * 通过 WebMvcConfig 的 /upload/** 映射对外访问。
 */
@RestController
@RequestMapping("/upload")
public class ImageUploadController {

    private static final Logger log = LoggerFactory.getLogger(ImageUploadController.class);
    private static final long MAX_SIZE = 5 * 1024 * 1024L;

    private final Path uploadDir;

    public ImageUploadController(@Value("${upload.path}") String uploadPath) {
        this.uploadDir = Paths.get(uploadPath).toAbsolutePath().normalize();
    }

    /** POST /upload/image（multipart，字段名 file），返回形如 /upload/xxxx.jpg 的访问路径 */
    @PostMapping("/image")
    public Result<String> upload(@RequestParam("file") MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return Result.badRequest("请选择要上传的图片");
        }
        if (file.getSize() > MAX_SIZE) {
            return Result.badRequest("图片大小不能超过 5MB");
        }
        try {
            // 以文件头判断真实类型，不信任客户端文件名和 Content-Type
            String ext = detectExt(file);
            if (ext == null) {
                return Result.badRequest("仅支持 jpg / png / gif / bmp / webp 格式的图片");
            }
            Files.createDirectories(uploadDir);
            String fileName = UUID.randomUUID().toString().replace("-", "") + ext;
            file.transferTo(uploadDir.resolve(fileName));
            return Result.success("/upload/" + fileName, "上传成功");
        } catch (IOException e) {
            log.error("图片保存失败，目录：{}", uploadDir, e);
            return Result.fail("图片保存失败，请稍后重试");
        }
    }

    /** 根据文件头识别图片类型，无法识别返回 null */
    private static String detectExt(MultipartFile file) throws IOException {
        byte[] h = new byte[12];
        int n;
        try (InputStream in = file.getInputStream()) {
            n = in.read(h);
        }
        if (n < 4) {
            return null;
        }
        if ((h[0] & 0xFF) == 0xFF && (h[1] & 0xFF) == 0xD8 && (h[2] & 0xFF) == 0xFF) {
            return ".jpg";
        }
        if ((h[0] & 0xFF) == 0x89 && h[1] == 'P' && h[2] == 'N' && h[3] == 'G') {
            return ".png";
        }
        if (h[0] == 'G' && h[1] == 'I' && h[2] == 'F' && h[3] == '8') {
            return ".gif";
        }
        if (h[0] == 'B' && h[1] == 'M') {
            return ".bmp";
        }
        if (n >= 12 && h[0] == 'R' && h[1] == 'I' && h[2] == 'F' && h[3] == 'F'
                && h[8] == 'W' && h[9] == 'E' && h[10] == 'B' && h[11] == 'P') {
            return ".webp";
        }
        return null;
    }
}
