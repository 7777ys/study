// ============================================
//  首页逻辑：从 GitHub 拉取 notes/ 文件列表，渲染到页面上
// ============================================

// 拿到要往里面塞东西的那个 div
const fileListEl = document.getElementById("file-list");

// 把 GitHub API 的网址拼出来
// 形如：https://api.github.com/repos/用户名/仓库名/contents/notes?ref=main
const apiUrl = `https://api.github.com/repos/${CONFIG.username}/${CONFIG.repo}/contents/${CONFIG.notesFolder}?ref=${CONFIG.branch}`;

// 主函数：去 GitHub 拿数据
async function loadFileList() {
  try {
    // fetch 是浏览器自带的"发请求"工具
    const response = await fetch(apiUrl);

    // 如果 GitHub 返回错误（比如仓库不存在），就抛错
    if (!response.ok) {
      throw new Error(`GitHub API 返回错误：${response.status}`);
    }

    // 把返回的 JSON 解析成 JavaScript 数组
    const files = await response.json();

    // 只保留 .md 结尾的文件（防止有人放了图片之类的进去）
    const mdFiles = files.filter(f => f.name.endsWith(".md"));

    // 如果一个文件都没有
    if (mdFiles.length === 0) {
      fileListEl.innerHTML = `<p class="empty">还没有笔记。去 GitHub 仓库的 <code>${CONFIG.notesFolder}/</code> 文件夹里上传一些 .md 文件吧！</p>`;
      return;
    }

    // 按名字排序（让列表更整齐）
    mdFiles.sort((a, b) => a.name.localeCompare(b.name));

    // 把文件数组变成 HTML 字符串
    // 每个文件 → 一个 <a> 链接，点击跳到 view.html，URL 里带上文件名
    const html = mdFiles.map(f => `
      <a class="file-item" href="view.html?file=${encodeURIComponent(f.name)}">
        <span class="file-icon">📄</span>
        <span class="file-name">${f.name.replace(/\.md$/, "")}</span>
      </a>
    `).join("");

    // 把生成的 HTML 塞进页面
    fileListEl.innerHTML = html;

  } catch (err) {
    // 出错了就显示错误信息
    fileListEl.innerHTML = `
      <div class="error">
        <p>😢 加载失败：${err.message}</p>
        <p>请检查 <code>config.js</code> 里的用户名和仓库名是否填对了，
        以及仓库是否是公开的（public）。</p>
      </div>
    `;
    console.error(err);
  }
}

// 页面一打开就跑
loadFileList();
