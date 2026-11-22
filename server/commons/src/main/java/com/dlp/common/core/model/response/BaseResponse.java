package com.dlp.common.core.model.response;

import com.dlp.common.core.annotation.JsonStringFormat;
import lombok.Getter;
import lombok.Setter;

import java.io.Serial;
import java.io.Serializable;
import java.time.Instant;

/**
 * 基础返回数据
 *
 * @author Kiven
 */
@Getter
@Setter
public class BaseResponse implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * 唯一标识
     */
    @JsonStringFormat
    private Long id;

    /**
     * 创建时间
     */
    private Instant createdAt;

    /**
     * 更新时间
     */
    private Instant updatedAt;

    /**
     * 乐观锁版本号
     */
    private Long version;

    /**
     * 备注
     */
    private String remark;

}
