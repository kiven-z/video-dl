package com.auth.service.config;

import com.auth.common.data.config.BaseMybatisPlusConfig;
import org.apache.ibatis.reflection.MetaObject;
import org.springframework.context.annotation.Configuration;

import java.time.Instant;

/**
 * 注册 SQLite 分页插件，并在插入、更新时填写时间
 *
 * @author Bunny
 */
@Configuration
public class ServiceMybatisConfig implements BaseMybatisPlusConfig {

    @Override
    public void insertFill(MetaObject metaObject) {
        strictInsertFill(metaObject, "createdAt", Instant::now, Instant.class);
        strictInsertFill(metaObject, "updatedAt", Instant::now, Instant.class);
    }

    @Override
    public void updateFill(MetaObject metaObject) {
        strictUpdateFill(metaObject, "updatedAt", Instant::now, Instant.class);
    }

}
