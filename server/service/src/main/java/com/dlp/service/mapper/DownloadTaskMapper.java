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
 * 下载任务映射器
 *
 * @author Kiven
 */
@Mapper
public interface DownloadTaskMapper extends BaseMapper<DownloadTaskEntity> {

	/**
	 * 分页查询下载任务
	 * @param page 分页参数
	 * @param query 筛选条件
	 * @return 分页结果
	 */
	IPage<DownloadTaskVO> selectTaskPage(@Param("page") Page<DownloadTaskEntity> page,
			@Param("query") DownloadTaskQuery query);

	/**
	 * 获取当前活跃的下载任务数量
	 * @return 当前活跃的下载任务数量
	 */
	@Select("SELECT COUNT(*) FROM download_task WHERE status = 'RUNNING'")
	long countActive();

	/**
	 * 获取当前可用的下载任务ID列表
	 * @param limit 限制数量
	 * @return 当前可用的下载任务ID列表
	 */
	List<DownloadTaskEntity> selectQueuedIds(@Param("limit") int limit);

	/**
	 * 清空下载任务表
	 */
	@InterceptorIgnore(blockAttack = "true")
	@Delete("DELETE FROM download_task")
	void truncateTable();

}
