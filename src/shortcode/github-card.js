// js部分在posts.js中

function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

export default function githubCard(repo) {
  if (typeof repo !== "string" || !/^[\w.-]+\/[\w.-]+$/.test(repo)) {
    return `<div hidden>Invalid repository. Use "owner/repo".</div>`;
  }

  const [owner, name] = repo.split("/");
  const repoUrl = `https://github.com/${owner}/${name}`;

  const githubLogoSvg = `<svg class="gc-github-logo" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>`;

  return `
<a class="card-github fetch-waiting" data-repo="${escapeHtml(repo)}" href="${escapeHtml(repoUrl)}" target="_blank" rel="noopener noreferrer">
  <div class="gc-titlebar">
    <div class="gc-titlebar-left">
      <div class="gc-owner">
        <div class="gc-avatar" data-gc="avatar"></div>
        <div class="gc-user">${escapeHtml(owner)}</div>
      </div>
      <div class="gc-divider">/</div>
      <div class="gc-repo">${escapeHtml(name)}</div>
    </div>
    ${githubLogoSvg}
  </div>
  <div class="gc-description" data-gc="description">Waiting for api.github.com...</div>
  <noscript>
    <style>
      .card-github .gc-description[data-gc="description"],
      .card-github .gc-infobar { display: none; }
    </style>
    <div class="gc-description">
      无法加载仓库信息（JavaScript 已禁用），点击前往 GitHub 查看
    </div>
  </noscript>
  <div class="gc-infobar">
    <div class="gc-stats-item" data-gc="stars">00K</div>
    <div class="gc-stats-item" data-gc="forks">0K</div>
    <div class="gc-stats-item" data-gc="license">0K</div>
    <span class="gc-language" data-gc="language">Waiting...</span>
  </div>
</a>`;
}