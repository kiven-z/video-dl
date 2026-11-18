// @ts-check

/** @type {import('prettier').Config & import('prettier-plugin-tailwindcss').PluginOptions} */
export default {
  // 单参数箭头函数也加括号
  arrowParens: 'always',
  // 开始标签的闭合 `>` 是否留在最后一个属性那一行
  bracketSameLine: false,
  // 对象字面量的花括号内侧是否留空格
  bracketSpacing: true,
  // 是否格式化文件里嵌套的代码
  embeddedLanguageFormatting: 'auto',
  // HTML 文件对空白的敏感程度
  htmlWhitespaceSensitivity: 'ignore',
  // 是否在文件顶部插入 @format 标记
  insertPragma: false,
  // JSX 是否使用单引号
  jsxSingleQuote: false,
  // 每行最大字符数
  printWidth: 120,
  // 超出行宽的文本如何换行
  proseWrap: 'preserve',
  // 对象属性是否加引号
  quoteProps: 'as-needed',
  // 是否只格式化带特定注释的文件
  requirePragma: false,
  // 阿里规范：必须写分号
  semi: true,
  // 阿里规范：使用单引号
  singleQuote: true,
  // 每级缩进的空格数
  tabWidth: 2,
  // 阿里规范：ES5 合法处保留尾逗号（对象、数组等）
  trailingComma: 'es5',
  // 用空格还是制表符缩进
  useTabs: false,
  // 按官方顺序排列 Tailwind 类；这个插件必须放在最后
  plugins: ['prettier-plugin-tailwindcss'],
  tailwindStylesheet: './src/styles/globals.css',
  tailwindFunctions: ['clsx', 'cn'],
};
