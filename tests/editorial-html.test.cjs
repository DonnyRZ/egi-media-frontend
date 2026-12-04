const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const React = require('react');
const {renderToStaticMarkup} = require('react-dom/server');
function load(file, imports) {
  const source = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
  const {outputText} = ts.transpileModule(source, {compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020,
    esModuleInterop: true, jsx: ts.JsxEmit.ReactJSX,
  }});
  const module = {exports: {}};
  vm.runInNewContext(outputText, {module, exports: module.exports,
    require(name) { if (!(name in imports)) throw new Error('Unexpected import: '+name); return imports[name]; },
  });
  return module.exports;
}
const policy = load('src/shared/utils/editorial-html.ts', {'sanitize-html': require('sanitize-html')});
const {ArticleBody} = load('src/features/article/components/ArticleBody.tsx', {
  '@/shared/utils/editorial-html': policy,
  '@/features/article/utils/article.utils': {splitArticleParagraphs: value => value.split('\n\n').filter(Boolean)},
  'react/jsx-runtime': require('react/jsx-runtime'),
});
test('article reader removes executable markup, encoded protocols and active embeds before server rendering', () => {
  const attacks = [
    '<img src="/image.png" onerror="window.__attack=1">',
    '<script>window.__attack=1</script><style>body{display:none}</style>',
    '<a href="java&#x73;cript:alert(1)">Link</a>',
    '<a href="java\nscript:alert(1)">Link</a>',
    '<svg onload="alert(1)"><a href="javascript:alert(1)">SVG</a></svg>',
    '<iframe srcdoc="<script>alert(1)</script>"></iframe><object data="data:text/html,bad"></object>',
    '<form action="https://example.com"><input autofocus onfocus="alert(1)"></form>',
    '<p style="position:fixed" onclick="alert(1)">Safe text</p>',
    '<img src="data:image/svg+xml,bad"><img src="//example.com/image.png">',
  ];
  for (const content of attacks) {
    const html = renderToStaticMarkup(React.createElement(ArticleBody, {content}));
    assert.doesNotMatch(html, /<(?:script|style|svg|iframe|object|form|input)\b|\bon(?:error|load|click|focus)=|javascript:|srcdoc=|style=|data:image|src="\/\//i, content);
  }
});
test('reader retains editor formatting, safe images, tables and protected external links', () => {
  const content = '<h2>Heading</h2><p><strong>Bold</strong><em>Italic</em><s>Strike</s><code>Code</code></p><blockquote>Quote</blockquote><ul><li>Bullet</li></ul><ol start="3"><li>Number</li></ol><hr><img src="https://example.com/photo.jpg" alt="Photo &amp; credit" width="800"><table><tr><td colspan="2">Cell</td></tr></table><a href="https://example.com" target="_blank" rel="opener">Source</a>';
  const html = renderToStaticMarkup(React.createElement(ArticleBody, {content}));
  for (const fragment of ['<h2>Heading</h2>', '<strong>Bold</strong>', '<em>Italic</em>', '<blockquote>Quote</blockquote>', '<li>Bullet</li>', '<ol start="3">', 'alt="Photo &amp; credit"', 'colspan="2"', 'rel="noopener noreferrer"']) assert.ok(html.includes(fragment), fragment);
});
test('legacy plain text remains escaped and paragraph boundaries survive', () => {
  const html = renderToStaticMarkup(React.createElement(ArticleBody, {content: 'First & second\n\nThird < fourth'}));
  assert.ok(html.includes('First &amp; second')); assert.ok(html.includes('Third &lt; fourth'));assert.equal((html.match(/<p\b/g)||[]).length, 2);
});
