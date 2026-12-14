package com.dlp.service.config;

import com.baomidou.mybatisplus.annotation.DbType;
import com.baomidou.mybatisplus.core.handlers.MetaObjectHandler;
import com.baomidou.mybatisplus.extension.plugins.MybatisPlusInterceptor;
import com.baomidou.mybatisplus.extension.plugins.inner.BlockAttackInnerInterceptor;
import com.baomidou.mybatisplus.extension.plugins.inner.InnerInterceptor;
import com.baomidou.mybatisplus.extension.plugins.inner.OptimisticLockerInnerInterceptor;
import com.baomidou.mybatisplus.extension.plugins.inner.PaginationInnerInterceptor;
import com.dlp.service.common.support.BatchSizes;
import org.apache.ibatis.reflection.MetaObject;
import org.jetbrains.annotations.NotNull;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Instant;

/**
 * SQLite 上的 MyBatis-Plus 拦截器与审计字段填充
 *
 * @author Kiven
 */
@Configuration
public class ServiceMybatisConfig implements MetaObjectHandler {

	/**
	 * 配置并注入 MyBatis Plus 拦截器（全应用仅此一处注册外层插件）
	 * @param extraInnerInterceptors 各模块贡献的 InnerInterceptor
	 * @return 拦截器
	 */
	@Bean
	public MybatisPlusInterceptor mybatisPlusInterceptor(
			ObjectProvider<@NotNull InnerInterceptor> extraInnerInterceptors) {
		MybatisPlusInterceptor interceptor = new MybatisPlusInterceptor();

		// 扩展先挂（数据权限等），保证 count/page SQL 都带范围条件
		extraInnerInterceptors.orderedStream().forEach(interceptor::addInnerInterceptor);

		PaginationInnerInterceptor paginationInnerInterceptor = new PaginationInnerInterceptor();
		paginationInnerInterceptor.setDbType(DbType.SQLITE);
		paginationInnerInterceptor.setOptimizeJoin(false);
		paginationInnerInterceptor.setMaxLimit((long) BatchSizes.SIZE_1000);
		paginationInnerInterceptor.setOverflow(true);
		interceptor.addInnerInterceptor(paginationInnerInterceptor);

		interceptor.addInnerInterceptor(new OptimisticLockerInnerInterceptor());
		interceptor.addInnerInterceptor(new BlockAttackInnerInterceptor());
		return interceptor;
	}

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
