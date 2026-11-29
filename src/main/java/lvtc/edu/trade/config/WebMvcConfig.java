package lvtc.edu.trade.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.concurrent.TimeUnit;

/**
 * 将本地上传目录映射为 /upload/** 静态资源，使上传的图片可直接访问
 */
@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    private final Path uploadDir;

    public WebMvcConfig(@Value("${upload.path}") String uploadPath) {
        this.uploadDir = Paths.get(uploadPath).toAbsolutePath().normalize();
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        try {
            Files.createDirectories(uploadDir);
        } catch (IOException e) {
            throw new IllegalStateException("无法创建上传目录：" + uploadDir, e);
        }
        // Path#toUri 对已存在的目录会带上结尾的 "/"
        registry.addResourceHandler("/upload/**")
                .addResourceLocations(uploadDir.toUri().toString())
                .setCachePeriod((int) TimeUnit.DAYS.toSeconds(7));
    }
}
