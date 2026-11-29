package lvtc.edu.trade.config;

import java.util.Collections;

import org.springframework.boot.web.embedded.tomcat.TomcatServletWebServerFactory;
import org.springframework.boot.web.server.WebServerFactoryCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * 内嵌 Tomcat 配置。
 * <p>
 * Spring Boot 2.x 默认给 Tomcat 挂一个 AprLifecycleListener，它启动时会尝试加载 tomcat-native（APR）本地库，
 * 在较新的 JDK（24+）上会触发
 * "WARNING: A restricted method in java.lang.System has been called ... org.apache.tomcat.jni.Library"。
 * 本项目不需要 APR（纯 Java 的 NIO 连接器已足够），所以直接去掉这个监听器：既没有警告，也省去一次无用的本地库探测。
 */
@Configuration
public class TomcatConfig {

    @Bean
    public WebServerFactoryCustomizer<TomcatServletWebServerFactory> disableAprCustomizer() {
        return new WebServerFactoryCustomizer<TomcatServletWebServerFactory>() {
            @Override
            public void customize(TomcatServletWebServerFactory factory) {
                factory.setContextLifecycleListeners(Collections.emptyList());
            }
        };
    }
}
