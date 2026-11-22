package com.dlp.service.model.task;

import com.dlp.common.core.model.query.PageQueryRequest;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

/**
 * 下载任务查询
 *
 * @author Kiven
 */
@Getter
@Setter
public class DownloadTaskQuery extends PageQueryRequest {

    private String url;

    private List<DownloadTaskStatus> status;

    private String title;

    private String filename;

}