package com.dlp.service.mapper;

import com.baomidou.mybatisplus.annotation.InterceptorIgnore;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.dlp.service.model.enums.download.TaskStatus;
import com.dlp.service.model.po.DownloadTaskPO;
import com.dlp.service.model.query.DownloadTaskQuery;
import com.dlp.service.model.response.download.DownloadTaskResponse;
import org.apache.ibatis.annotations.Delete;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.Instant;
import java.util.List;

/**
 * 任务映射器
 *
 * @author Kiven
 */
@Mapper
public interface TaskMapper extends BaseMapper<DownloadTaskPO> {

	/**
	 * 分页查询下载任务
	 * @param page 分页参数
	 * @param query 筛选条件
	 * @return 分页结果
	 */
	IPage<DownloadTaskResponse> selectTaskPage(@Param("page") Page<DownloadTaskPO> page,
			@Param("query") DownloadTaskQuery query);

	/**
	 * 清空下载任务表
	 */
	@InterceptorIgnore(blockAttack = "true")
	@Delete("DELETE FROM download_task")
	void truncateTable();

	/**
	 * 按 id 和状态查询一条下载任务
	 * @param id 任务 id
	 * @param status 任务状态
	 * @return 匹配的任务，没有则 null
	 */
	DownloadTaskPO selectOneByStatusAndId(@Param("id") Long id, @Param("status") TaskStatus status);

	/**
	 * 把中断的下载放回队列
	 * @return 影响行数
	 */
	int requeueInterrupted();

	/**
	 * 统计正在下载的任务数
	 * @return RUNNING 行数
	 */
	long countRunning();

	/**
	 * 按创建时间取最早的排队任务
	 * @param limit 最多返回的行数
	 * @return QUEUED 任务 id，创建时间早的在前
	 */
	List<Long> selectQueuedIds(@Param("limit") int limit);

	/**
	 * 把仍在排队的任务标为下载中
	 * @param ids 任务 id
	 * @param updatedAt 更新时间
	 * @return 影响行数
	 */
	int markRunning(@Param("ids") List<Long> ids, @Param("updatedAt") Instant updatedAt);

}
