package com.dlp.service.model.task;

import lombok.Getter;

import java.util.Set;

import static com.dlp.service.model.task.DownloadTaskStatus.*;

/**
 * 下载任务动作
 *
 * @author Kiven
 */
@Getter
public enum TaskAction {
    /**
     * 调度器抢到排队任务
     */
    CLAIM(RUNNING, QUEUED),

    /**
     * 进程成功退出，成品已确认
     */
    COMPLETE(SUCCEEDED, RUNNING),

    /**
     * 进程失败退出
     */
    FAIL(FAILED, RUNNING),

    /**
     * 还在排队，直接暂停
     */
    PAUSE(PAUSED, QUEUED),

    /**
     * 运行中的进程已确认退出
     */
    CONFIRM_PAUSE(PAUSED, RUNNING),

    /**
     * 暂停后放回队列
     */
    RESUME(QUEUED, PAUSED),

    /**
     * 失败后放回队列
     */
    RETRY(QUEUED, FAILED),

    /**
     * 删除记录。运行中的先停进程，再删行
     */
    DELETE(null, QUEUED, RUNNING, PAUSED, FAILED, SUCCEEDED);

    private final Set<DownloadTaskStatus> allowedFrom;

    TaskAction(DownloadTaskStatus... downloadTaskStatus) {
        this.allowedFrom = Set.of(downloadTaskStatus);
    }

    // private static final Map<TaskAction,Set<TaskAction>> taskMap=

    // public static boolean transit(TaskAction action) {
    //
    // }
}