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
import org.apache.ibatis.annotations.Select;

import java.util.List;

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
	 * 统计占用并发槽的任务数
	 * @return RUNNING 行数
	 */
	@Select("SELECT COUNT(*) FROM download_task WHERE status = 'RUNNING'")
	long countActive();

	/**
	 * 按创建时间取全局排队任务
	 * @param limit 最多返回的行数
	 * @return QUEUED 任务，创建时间早的在前
	 */
	List<DownloadTaskEntity> selectQueuedIds(@Param("limit") int limit);

	/**
	 * 清空下载任务表
	 */
	@InterceptorIgnore(blockAttack = "true")
	@Delete("DELETE FROM download_task")
	void truncateTable();

	/**
	 * 按创建时间取指定批次中的排队任务
	 * @param requestId 批次标识，对应 batch_id
	 * @param limit 最多返回的行数，即本次空闲槽
	 * @return 可领取的任务，只含启动进程所需的
	 */
	List<DownloadTaskEntity> selectClaimable(@Param("requestId") String requestId, @Param("limit") int limit);

}
