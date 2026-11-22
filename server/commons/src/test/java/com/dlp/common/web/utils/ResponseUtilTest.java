package com.dlp.common.web.utils;

import com.dlp.common.core.model.response.Result;
import com.dlp.common.web.exception.ResponseWriteException;
import jakarta.servlet.http.HttpServletResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.io.IOException;
import java.io.PrintWriter;
import java.io.StringWriter;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.*;

/**
 * ResponseUtil 单元测试
 *
 * @author Kiven
 */
@ExtendWith(MockitoExtension.class)
class ResponseUtilTest {

    @Mock
    private HttpServletResponse mockResponse;

    private StringWriter stringWriter;

    private PrintWriter printWriter;

    @BeforeEach
    void setUp() {
        // 创建用于捕获输出的StringWriter和PrintWriter
        stringWriter = new StringWriter();
        printWriter = new PrintWriter(stringWriter);
    }

    /**
     * 测试正常响应写入
     */
    @Test
    void testOut_NormalResponse_Success() throws Exception {
        // 准备
        when(mockResponse.getWriter()).thenReturn(printWriter);
        when(mockResponse.getStatus()).thenReturn(200);

        // 模拟一个简单的 Result 对象
        Result<String> mockResult = createMockResult("test data");

        // 执行
        ResponseUtil.out(mockResponse, mockResult);

        // 断言
        verify(mockResponse).setContentType("application/json;charset=UTF-8");
        verify(mockResponse).getStatus();
        verify(mockResponse).setStatus(200);

        printWriter.flush(); // 确保内容被写入
        String actualOutput = stringWriter.toString();
        assertTrue(actualOutput.contains("test data"), "Response should contain the test data");
    }

    /**
     * 测试包含特殊字符（多语言）的响应
     */
    @Test
    void testOut_MultiLanguageContent_UTF8Encoding() throws Exception {
        // 准备
        when(mockResponse.getWriter()).thenReturn(printWriter);
        when(mockResponse.getStatus()).thenReturn(200);

        String chineseContent = "你好世界";
        Result<String> mockResult = createMockResult(chineseContent);

        // 执行
        ResponseUtil.out(mockResponse, mockResult);

        // 断言
        verify(mockResponse).setContentType("application/json;charset=UTF-8");
        printWriter.flush();
        String actualOutput = stringWriter.toString();
        assertTrue(actualOutput.contains(chineseContent), "Response should properly encode multi-language content");
    }

    /**
     * 测试不同 HTTP 状态码的处理
     */
    @Test
    void testOut_DifferentHttpStatusCodes() throws Exception {
        // 准备
        when(mockResponse.getWriter()).thenReturn(printWriter);
        when(mockResponse.getStatus()).thenReturn(404); // 模拟 404 状态码

        Result<String> mockResult = createMockResult("Not Found");

        // 执行
        ResponseUtil.out(mockResponse, mockResult);

        // 断言
        verify(mockResponse).setStatus(404);
        verify(mockResponse).getWriter();
    }

    /**
     * 测试 IO 异常处理
     */
    @Test
    void testOut_IOException_ExceptionThrown() throws Exception {
        // 创建一个会抛出IOException的PrintWriter
        PrintWriter failingPrintWriter = mock(PrintWriter.class);
        IOException ioException = new IOException("Simulated IO error");

        // 关键：模拟write方法抛出异常，使用any()参数匹配器
        doThrow(ioException).when(failingPrintWriter).write(any(char[].class), anyInt(), anyInt());

        when(mockResponse.getWriter()).thenReturn(failingPrintWriter);
        when(mockResponse.getStatus()).thenReturn(200);

        Result<String> mockResult = createMockResult("test");

        // 执行并断言
        ResponseWriteException exception = assertThrows(ResponseWriteException.class,
                () -> ResponseUtil.out(mockResponse, mockResult), "Expected ResponseWriteException to be thrown");

        assertEquals("Failed to write response.", exception.getMessage());
        assertNotNull(exception.getCause());
        assertEquals(IOException.class, exception.getCause().getClass());
        assertEquals("Simulated IO error", exception.getCause().getMessage());
    }

    /**
     * 测试 JsonMapper 写出响应
     */
    @Test
    void testOut_ObjectMapperConfiguration() throws Exception {
        when(mockResponse.getWriter()).thenReturn(printWriter);
        when(mockResponse.getStatus()).thenReturn(200);

        Result<String> mockResult = createMockResult("test with time");

        // 执行
        ResponseUtil.out(mockResponse, mockResult);

        // 确认响应已写出且没有异常
        verify(mockResponse).getWriter();
        printWriter.flush();
        assertFalse(stringWriter.toString().isEmpty(), "Response should not be empty");
    }

    /**
     * 创建模拟的 Result 对象
     */
    private Result<String> createMockResult(String data) {
        Result<String> result = new Result<>();
        result.setData(data);
        result.setCode(Result.SUCCESS_CODE);
        result.setMessage("success");
        return result;
    }

}
