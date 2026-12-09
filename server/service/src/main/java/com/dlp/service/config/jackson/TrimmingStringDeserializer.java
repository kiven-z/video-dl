package com.dlp.service.config.jackson;

import tools.jackson.core.JacksonException;
import tools.jackson.core.JsonParser;
import tools.jackson.databind.DeserializationContext;
import tools.jackson.databind.deser.std.StdScalarDeserializer;

/**
 * 修剪JSON字符串值的前后Unicode空白字符，使用{@link String#strip()}
 * <p>
 * JSONnull保持为null（不修剪）注意：换行符（U+00A0）不被{@link String#strip()}视为空白（与{@link Character#isWhitespace(int)}相同）
 * </p>
 *
 * @author Kiven
 */
public class TrimmingStringDeserializer extends StdScalarDeserializer<String> {

	/**
	 * 修剪JSON字符串值的前后Unicode空白字符，使用{@link String#strip()}
	 */
	public TrimmingStringDeserializer() {
		super(String.class);
	}

	@Override
	public String deserialize(JsonParser jsonParser, DeserializationContext ctx) throws JacksonException {
		String value = jsonParser.getValueAsString();
		if (value == null) {
			return null;
		}
		return value.strip();
	}

}
