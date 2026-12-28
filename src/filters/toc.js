// ===== 内部辅助函数（不导出） =====
function slugify(str) {
  return str
    .toLowerCase()
    .trim()
    .replace(/<[^>]+>/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/[\s-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const TOC_TAGS = ['h2', 'h3'];

function getHeadingsWithIds(html, tags) {
  const list = [];
  const re = /<(h[2-6])\b([^>]*)>(.*?)<\/\1>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const tag = m[1].toLowerCase();
    const attrs = m[2];
    const innerHtml = m[3];
    if (!tags.includes(tag)) continue;

    const idMatch = attrs.match(/id\s*=\s*["']([^"']+)["']/i);
    const id = idMatch ? idMatch[1] : null;
    if (!id) continue;

    const text = innerHtml
      .replace(/<a\b[^>]*class=["'][^"']*header-anchor[^"']*["'][^>]*>.*?<\/a>/gi, '')  // 只删 permalink 的 <a>
      .replace(/<[^>]+>/g, '')  // 其余标签（包括用户链接 <a>）去标签留文字
      .trim();

    list.push({ tag, text, id });
  }
  return list;
}

function buildTree(items) {
  const root = { level: 0, children: [] };
  const stack = [root];
  items.forEach(function (item) {
    const node = { ...item, children: [] };
    while (stack.length > 1 && stack[stack.length - 1].level >= node.level) {
      stack.pop();
    }
    stack[stack.length - 1].children.push(node);
    stack.push(node);
  });
  return root.children;
}

function renderTree(nodes) {
  if (!nodes.length) return '';
  return '<ol>' + nodes.map(function (n) {
    return `<li><a href="#${n.id}">${n.text}</a>${renderTree(n.children)}</li>`;
  }).join('') + '</ol>';
}

// ===== 导出：给 eleventy.config.js 直接用 =====

// 给 markdown-it-anchor 用的 slugify
export function anchorSlugify(str) {
  return slugify(str) || 'section';
}

// 给 eleventyConfig.addFilter('toc', ...) 用的 filter 函数
export function tocFilter(content) {
  const headings = getHeadingsWithIds(content, TOC_TAGS);
  if (headings.length < 2) return '';

  const items = headings.map(function (h) {
    return {
      text: h.text,
      level: Number(h.tag[1]),
      id: h.id,
    };
  });

  return `<details id="toc_main" open>
    <summary>目录</summary>
    ${renderTree(buildTree(items))}
  </details>`;
}