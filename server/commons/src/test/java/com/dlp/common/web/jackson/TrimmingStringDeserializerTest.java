package com.dlp.common.web.jackson;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.module.SimpleModule;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

/**
 * 测试 {@link TrimmingStringDeserializer} 对 JSON 字符串值的修剪
 *
 * @author Kiven
 */
class TrimmingStringDeserializerTest {

    private final JsonMapper mapper = JsonMapper.builder()
            .addModule(new SimpleModule().addDeserializer(String.class, new TrimmingStringDeserializer()))
            .build();

    @Test
    @DisplayName("JSON string values are stripped of leading and trailing whitespace (strip semantics)")
    void stripsWhitespace() {
        // U+2003 全角空格会被去掉，不换行空格（U+00A0）不会
        assertEquals("ab", mapper.readValue("\"\\u2003 ab \\u2003\"", String.class));
    }

    @Test
    @DisplayName("JSON null deserializes to null without NPE")
    void nullStaysNull() {
        assertNull(mapper.readValue("null", String.class));
    }

    @Test
    @DisplayName("Inner spaces are preserved")
    void preservesInnerSpaces() {
        assertEquals("a  b", mapper.readValue("\"  a  b  \"", String.class));
    }

}
