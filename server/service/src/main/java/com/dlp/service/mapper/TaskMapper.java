package com.dlp.service.mapper;

import com.baomidou.mybatisplus.annotation.InterceptorIgnore;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.dlp.service.model.task.DownloadTaskEntity;
import com.dlp.service.model.task.DownloadTaskQuery;
import com.dlp.service.model.task.DownloadTaskVO;
import org.apache.ibatis.annotations.Delete;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.Instant;

/**
 * 任务映射器
 *
 * @author Kiven
 */
@Mapper
public interface TaskMapper extends BaseMapper<DownloadTaskEntity> {

	/**
	 * 分页查询下载任务
	 * @param page 分页参数
	 * @param query 筛选条件
	 * @return 分页结果
	 */
	IPage<DownloadTaskVO> selectTaskPage(@Param("page") Page<DownloadTaskEntity> page,
			@Param("query") DownloadTaskQuery query);

	/**
	 * 清空下载任务表
	 */
	@InterceptorIgnore(blockAttack = "true")
	@Delete("DELETE FROM download_task")
	void truncateTable();

	/**
	 * 写入探测到的标题、封面和总字节
	 * @param task 含 id、title、thumbnail、totalBytes、updatedAt
	 * @return 影响行数
	 */
	int updateMetadata(DownloadTaskEntity task);

	/**
	 * 下载成功
	 * @param id 任务 ID
	 * @param filename 成品路径
	 * @param updatedAt 更新时间
	 * @return 影响行数
	 */
	int complete(@Param("id") Long id, @Param("filename") String filename, @Param("updatedAt") Instant updatedAt);

	/**
	 * 下载失败
	 * @param id 任务 ID
	 * @param error 错误信息
	 * @param updatedAt 更新时间
	 * @return 影响行数
	 */
	int fail(@Param("id") Long id, @Param("error") String error, @Param("updatedAt") Instant updatedAt);

}
