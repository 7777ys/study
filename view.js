// ============================================
//  阅读页逻辑：拿到文件名 → 下载 md 内容 → 渲染
// ============================================

const titleEl = document.getElementById("title");
const contentEl = document.getElementById("content");

// 从 URL 里把 ?file=xxx.md 这个参数取出来
// 例如：view.html?file=hello.md → fileName = "hello.md"
const params = new URLSearchParams(window.location.search);
const fileName = params.get("file");

// 如果没传文件名，就提示
if (!fileName) {
  titleEl.textContent = "出错啦";
  contentEl.innerHTML = `<p class="error">URL 里缺少 file 参数。请从<a href="index.html">首页</a>选择一个文件。</p>`;
  throw new Error("缺少 file 参数");
}

// 把 .md 后缀去掉，作为标题显示
titleEl.textContent = fileName.replace(/\.md$/, "");
document.title = titleEl.textContent + " | 我的笔记";

// 拼出"原始文件"的下载地址
// raw.githubusercontent.com 提供文件的纯文本内容（不是 GitHub 的网页）
const rawUrl = `https://raw.githubusercontent.com/${CONFIG.username}/${CONFIG.repo}/${CONFIG.branch}/${CONFIG.notesFolder}/${encodeURIComponent(fileName)}`;

// 配置 marked：把代码块交给 highlight.js 着色
marked.use({
  renderer: {
    code(code, lang) {
      // 注意：新版 marked 把代码/语言作为 code.text/code.lang 传入
      const text = typeof code === "object" ? code.text : code;
      const language = typeof code === "object" ? code.lang : lang;

      if (language && hljs.getLanguage(language)) {
        const highlighted = hljs.highlight(text, { language }).value;
        return `<pre><code class="hljs language-${language}">${highlighted}</code></pre>`;
      }
      // 没指定语言或不认识，就让 highlight.js 自动猜
      const highlighted = hljs.highlightAuto(text).value;
      return `<pre><code class="hljs">${highlighted}</code></pre>`;
    }
  }
});

async function loadMarkdown() {
  try {
    const response = await fetch(rawUrl);

    if (!response.ok) {
      throw new Error(`下载失败：${response.status}`);
    }

    // 这里要 .text() 不是 .json()，因为 .md 是纯文本
    const mdText = await response.text();

    // marked 把 Markdown 文本变成 HTML 字符串
    const html = marked.parse(mdText);

    // 塞进页面
    contentEl.innerHTML = html;

  } catch (err) {
    contentEl.innerHTML = `<p class="error">😢 加载失败：${err.message}</p>`;
    console.error(err);
  }
}

loadMarkdown();
