// @ts-check

/** @type {import('prettier').Config & import('prettier-plugin-tailwindcss').PluginOptions} */
export default {
  // Parenthesize a single arrow-function parameter
  arrowParens: 'always',
  // Whether the closing `>` of a start tag stays on the last attribute line
  bracketSameLine: false,
  // Print spaces between the brackets of object literals
  bracketSpacing: true,
  // Format code embedded in a file
  embeddedLanguageFormatting: 'auto',
  // Whitespace sensitivity for HTML files
  htmlWhitespaceSensitivity: 'ignore',
  // Insert an @format marker at the top of the file
  insertPragma: false,
  // Use single quotes in JSX
  jsxSingleQuote: false,
  // Maximum characters per line
  printWidth: 120,
  // How to wrap text that exceeds the print width
  proseWrap: 'preserve',
  // Whether to quote object properties
  quoteProps: 'as-needed',
  // Format only files that contain a specific comment
  requirePragma: false,
  // Alibaba style: semicolons are required
  semi: true,
  // Alibaba style: use single quotes
  singleQuote: true,
  // Number of spaces per indent
  tabWidth: 2,
  // Alibaba style: trailing commas where valid in ES5 (objects, arrays, and so on)
  trailingComma: 'es5',
  // Indent with spaces or tabs
  useTabs: false,
  // Order Tailwind classes by the official order; this plugin must be last
  plugins: ['prettier-plugin-tailwindcss'],
  tailwindStylesheet: './src/styles/globals.css',
  tailwindFunctions: ['clsx', 'cn'],
};
