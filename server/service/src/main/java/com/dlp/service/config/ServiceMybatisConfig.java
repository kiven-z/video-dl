package com.dlp.service.config;

import com.dlp.common.database.config.BaseMybatisPlusConfig;
import org.apache.ibatis.reflection.MetaObject;
import org.springframework.context.annotation.Configuration;

import java.time.Instant;

/**
 * 注册 SQLite
 *
 * @author Kiven
 */
@Configuration
public class ServiceMybatisConfig implements BaseMybatisPlusConfig {

    @Override
    public void insertFill(MetaObject metaObject) {
        strictInsertFill(metaObject, "createdAt", Instant::now, Instant.class);
        strictInsertFill(metaObject, "updatedAt", Instant::now, Instant.class);
        strictInsertFill(metaObject, "version", () -> 0L, Long.class);
    }

    @Override
    public void updateFill(MetaObject metaObject) {
        strictUpdateFill(metaObject, "updatedAt", Instant::now, Instant.class);
    }

}
