// lib/github-card.js

function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function toJsString(s) {
  return JSON.stringify(String(s))
    .replace(/</g, "\\u003c").replace(/>/g, "\\u003e")
    .replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}

export default function githubCard(repoArg, kwargs) {
  let repo = repoArg;
  if (repo && typeof repo === "object") repo = repo.repo;
  if (!repo && kwargs && kwargs.repo) repo = kwargs.repo;

  if (typeof repo !== "string" || !/^[\w.-]+\/[\w.-]+$/.test(repo)) {
    return `<div hidden>Invalid repository. Use "owner/repo".</div>`;
  }

  const [owner, name] = repo.split("/");
  const uid = "GC" + Math.random().toString(36).slice(2, 8);
  const cid = (s) => `${uid}-${s}`;
  const repoUrl = `https://github.com/${owner}/${name}`;
  const apiUrl = `https://api.github.com/repos/${owner}/${name}`;

  const script = `
(function () {
  var card = document.getElementById(${toJsString(cid("card"))});
  if (!card) return;
  var uid = ${toJsString(uid)};
  function el(s){return document.getElementById(uid+"-"+s);}
  function setText(s,t){var e=el(s);if(e)e.textContent=t;}
  function fail(){card.classList.remove("fetch-waiting");card.classList.add("fetch-error");setText("description","无法加载仓库信息，点击前往 GitHub 查看");}
  try {
    var controller = new AbortController();
    var timer = setTimeout(function(){controller.abort();}, 6000);
    fetch(${toJsString(apiUrl)}, { referrerPolicy: "no-referrer", signal: controller.signal })
      .then(function(r){ clearTimeout(timer); if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); })
      .then(function(data){
        setText("description",(data.description||"").replace(/:[a-zA-Z0-9_]+:/g,"")||"No description");
        setText("language", data.language||"");
        var compact=function(n){try{return Intl.NumberFormat("en-us",{notation:"compact",maximumFractionDigits:1}).format(n).replaceAll("\\u202f","");}catch(e){return String(n==null?"0":n);}};
        setText("forks",compact(data.forks));
        setText("stars",compact(data.stargazers_count));
        setText("license",(data.license&&data.license.spdx_id)||"no-license");
        var ava=el("avatar");
        if(ava&&data.owner&&data.owner.avatar_url){ava.style.backgroundImage="url("+data.owner.avatar_url+"&s=40)";ava.classList.add("loaded");}
        card.classList.remove("fetch-waiting");
      })
      .catch(function(err){ clearTimeout(timer); fail(); if(err&&err.name!=="AbortError") console.warn("[GH-CARD] Failed to load ${escapeHtml(repo)}:",err); });
  } catch(e) { fail(); }
})();
`;

  const githubLogoSvg = `<svg class="gc-github-logo" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>`;

  return `
<a id="${cid("card")}" class="card-github fetch-waiting" href="${escapeHtml(repoUrl)}" target="_blank" rel="noopener noreferrer" data-repo="${escapeHtml(repo)}">
  <div class="gc-titlebar">
    <div class="gc-titlebar-left">
      <div class="gc-owner">
        <div id="${cid("avatar")}" class="gc-avatar"></div>
        <div class="gc-user">${escapeHtml(owner)}</div>
      </div>
      <div class="gc-divider">/</div>
      <div class="gc-repo">${escapeHtml(name)}</div>
    </div>
    ${githubLogoSvg}
  </div>
  <div id="${cid("description")}" class="gc-description">Waiting for api.github.com...</div>
  <div class="gc-infobar">
    <div id="${cid("stars")}" class="gc-stats-item">00K</div>
    <div id="${cid("forks")}" class="gc-stats-item">0K</div>
    <div id="${cid("license")}" class="gc-stats-item">0K</div>
    <span id="${cid("language")}" class="gc-language">Waiting...</span>
  </div>
  <script>${script}</script>
</a>`;
}