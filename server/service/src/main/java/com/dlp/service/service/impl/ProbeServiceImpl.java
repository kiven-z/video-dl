package com.dlp.service.service.impl;

import com.dlp.common.core.utils.JsonSupport;
import com.dlp.service.model.probe.ProbeRequest;
import com.dlp.service.service.ProbeService;
import com.dlp.service.ytdlp.Arguments;
import com.dlp.service.ytdlp.DlpProbe;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;

import java.util.List;

/**
 * 探测服务实现
 *
 * @author Kiven
 */
@RequiredArgsConstructor
@Service
public class ProbeServiceImpl implements ProbeService {

    private final DlpProbe dlpProbe;

    /**
     * {@inheritDoc}
     */
    @Override
    public JsonNode probe(ProbeRequest request) {
        List<String> arguments = dlpProbe.arguments(request);
        String output = Arguments.execute(arguments);

        return JsonSupport.readTree(output);
    }

}
