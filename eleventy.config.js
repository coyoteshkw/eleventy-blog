import eleventyNavigationPlugin from "@11ty/eleventy-navigation";
import Image from "@11ty/eleventy-img";
import { feedPlugin } from "@11ty/eleventy-plugin-rss";
import syntaxHighlight from "@11ty/eleventy-plugin-syntaxhighlight";
import { parse as csvParse } from 'csv-parse/sync';
import githubCard from "./src/shortcode/github-card.js";

import { glossaryAbbr } from 'markdown-it-glossary';
import path from 'node:path';
import mditFootnoteHere from '@peaceroad/markdown-it-footnote-here';
import admonitionPlugin from 'markdown-it-admonitions';
import { imgLazyload } from "@mdit/plugin-img-lazyload";
// import { markdownItImageSize } from "markdown-it-image-size";

function slugify(str) {
  return str
    .toLowerCase()
    .trim()
    .replace(/<[^>]+>/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')   // 只保留英文数字；想保留中文改成 /[^\p{L}\p{N}\s-]/gu
    .replace(/[\s-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function getHeadings(html, tags) {
  const list = [];
  const re = /<([a-zA-Z][\w-]*)\b[^>]*>(.*?)<\/\1>/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    if (tags.includes(m[1])) {
      list.push({ tag: m[1], text: m[2].replace(/<[^>]+>/g, '').trim() });
    }
  }
  return list;
}

function makeId(text, index, used) {
  let id = slugify(text) || `section-${index + 1}`;  // 中文标题兜底
  if (used.includes(id)) id = `${id}-${index}`;       // 重复标题去重
  used.push(id);
  return id;
}

// 根据标题级别把扁平列表转成树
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

const TOC_TAGS = ['h2', 'h3'];   // 哪些标题进目录

export default function (eleventyConfig) {
  // mdLib即是11ty内部自带的markdown-it实例
  eleventyConfig.amendLibrary("md", (mdLib) => {
    mdLib
      .use(glossaryAbbr, {
        file: path.resolve(import.meta.dirname, 'glossary.md'),
        // 只标记首次出现的缩写
        firstOnly: true, 
      })
      .use(admonitionPlugin, {
        docusaurusStyle: false,
      })
      .use(mditFootnoteHere)
      .use(imgLazyload)
      // .use(markdownItImageSize, {
      //   cache: true,
      //   publicDir: "src",
      //   cacheDir: path.resolve(import.meta.dirname, ".cache/dimensions.json"), 
      //   })

  });
  
  eleventyConfig.addPlugin(eleventyNavigationPlugin);

  // 告诉11ty不处理以下文件，直接放入编译结果中
  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/js");
  eleventyConfig.addPassthroughCopy("src/images");
  eleventyConfig.addPassthroughCopy("src/assets");

  eleventyConfig.setLiquidOptions({
    // 将 LiquidJS 实例的默认 locale 锁定为 en-US
    locale: "en-US",
  });
  
  eleventyConfig.addDataExtension('csv', (contents) => {
    return csvParse(contents, {
      columns: true,          // 首行作为对象的键名
      skip_empty_lines: true, // 跳过空行
    });
  });

  // 图像短代码
  eleventyConfig.addAsyncShortcode(
    "image",
    async function (src, alt, sizes = "(min-width: 42rem) 42rem, 100vw") {
      if (!alt) {
        throw new Error(`Missing \`alt\` text for image: ${src}`);
      }

      return Image(src, {
        widths: [400, 800, 1200],
        formats: ["avif", "webp", "jpeg"],
        outputDir: "./_site/images/",
        urlPath: "/images/",
        returnType: "html",
        htmlOptions: {
          imgAttributes: {
            alt,
            sizes,
            loading: "lazy",
            decoding: "async",
          },
        },
      });
    }
  );

  // 睡眠小组件
  eleventyConfig.addShortcode(
    "sleepBar",
    function (label, bed, wake, anchorHour = 20) {
      const timeToMin = (t) => {
        const [h, m] = t.split(":").map(Number);
        return h * 60 + m;
      };

      const anchorMin = anchorHour * 60;
      let bedMin = timeToMin(bed);
      let wakeMin = timeToMin(wake);

      // 1. 如果入睡时间小于锚点(20:00)，说明是次日凌晨入睡，加一天
      if (bedMin < anchorMin) {
        bedMin += 1440;
      }

      // 2. 如果起床时间小于入睡时间，说明起床跨天了，加一天
      if (wakeMin < bedMin) {
        wakeMin += 1440;
      }

      // 3. 计算偏移量和宽度（总时长1440分钟）
      const left = ((bedMin - anchorMin) / 1440) * 100;
      const width = ((wakeMin - bedMin) / 1440) * 100;

      // 计算睡眠时长用于提示
      const durationH = Math.floor((wakeMin - bedMin) / 60);
      const durationM = (wakeMin - bedMin) % 60;
      // 格式化一下文本，比如 8h 15m，如果分钟为0可以只显示 8h
      const durationText = durationM === 0 ? `${durationH}h` : `${durationH}h ${durationM}m`;

      return `
      <div class="sleep-row">
        <span class="sleep-label">${label}</span>
        <div class="sleep-track">
          <div class="sleep-bar"
               style="left:${left.toFixed(2)}%; width:${width.toFixed(2)}%"
               title="入睡: ${bed} | 起床: ${wake} | 时长: ${durationH}小时${durationM}分">
               <span class="sleep-text">${durationText}</span>
          </div>
        </div>
      </div>`;
    }
  );
  
  // 简单的唯一 ID 生成器
  let spoilerId = 0;

  // 行内spoiler块 用法：{% spoiler "文本" %}
  eleventyConfig.addShortcode("spoiler", function (text) {
    const id = `spoiler-${++spoilerId}`;
    return `<label class="inline-spoiler" for="${id}">
      <input type="checkbox" id="${id}" class="inline-spoiler-toggle" />
      <span class="inline-spoiler-content">${text}</span>
    </label>`;
  });
  
  // 行内折叠块 用法：{% collapse "折叠标题"} 内容 {% endcollapse %}
  eleventyConfig.addPairedShortcode("collapse", function(content, summaryText = "点击展开") {
    // 这里返回生成的 HTML 结构
    return `
<details class="collapsible">
  <summary>
    ${summaryText}
    <span class="icon">
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path stroke="none" d="M0 0h24v24H0z" fill="none" />
        <path d="M6 9l6 6l6 -6" />
      </svg>
    </span>
  </summary>
  <div class="content">
    ${content}
  </div>
</details>
    `;
  });
  
  eleventyConfig.addShortcode("githubSocialCard", function(repo) {
    if (!repo) {
      throw new Error("githubSocialCard shortcode requires a 'repo' parameter (e.g., repo=\"owner/repo\")");
    }
    
    const ogImageUrl = `https://opengraph.githubassets.com/1/${repo}`;
    const repoUrl = `https://github.com/${repo}`;
    
    return `
      <a href="${repoUrl}" target="_blank" rel="noopener noreferrer" class="github-social-card">
        <img src="${ogImageUrl}" alt="${repo} GitHub Repository" loading="lazy" />
      </a>
    `;
  });
  
  eleventyConfig.addShortcode("ogImage", function(repoUrl) {
    // 对 URL 进行编码
    const encodedUrl = encodeURIComponent(repoUrl);
    const ogImageUrl = `https://v1.opengraph.11ty.dev/${encodedUrl}/`;
    
    return `
      <a href="${repoUrl}" target="_blank" rel="noopener noreferrer">
        <img src="${ogImageUrl}" alt="${repoUrl} GitHub Repository" loading="lazy" />
      </a>
    `;
  });
  
  eleventyConfig.addShortcode("linkCard", function(title, url, desc = "", image = "") {
    // 对 URL 进行编码
    const encodedUrl = encodeURIComponent(url);
    let ogImageUrl  = ``
    if (image) {
      ogImageUrl = image;
    } else {
      ogImageUrl = `https://v1.opengraph.11ty.dev/${encodedUrl}/onerror/`;
    }
    // const ogImageUrl = `https://v1.opengraph.11ty.dev/${encodedUrl}/onerror/`;
    let hostname = "";
    try {
      hostname = new URL(url).hostname;
    } catch {
      hostname = url;
    }
    
    return `
    <div>
      <a class="link-card" href="${url}" target="_blank" rel="noopener noreferrer">
        <div class="link-card__img">
          <img src="${ogImageUrl}" alt="${url} og image" onerror="this.parentElement.style.display='none'"
           />
        </div>
        <span class="link-card__body">
          <!-- 域名 + favicon -->
          <span class="link-card__favicon flex items-center gap-1.5 text-xs text-muted-foreground">
            <img
              src="https://www.google.com/s2/favicons?domain=${hostname}&sz=16"
              alt="${hostname} favicon"
              class="link-card-favicon inline-block size-4 rounded-sm shrink-0"
              width="16"
              height="16"
              loading="lazy"
              onerror="this.style.display='none'"
            />
            <span class="truncate">${hostname}</span>
          </span>
          <h4>${title}</h4>
          <p>${desc}</p>
        </span>
      </a>
    </div>
    `;
  });
  
  eleventyConfig.addShortcode("github", githubCard);

  eleventyConfig.addCollection("tagList", function (collectionApi) {
    const tagMap = new Map(); // key: 小写, value: { name, posts }
    collectionApi.getAll().forEach((item) => {
      (item.data.tags || []).forEach((tag) => {
        const key = String(tag).toLowerCase();
        // 保留第一次出现时的原始写法用于显示，key是小写处理过的tag名，name是未经处理的tag名
       if (!tagMap.has(key)) tagMap.set(key, { name: tag, posts: [] });
       // 把当前文章放进标签里
       tagMap.get(key).posts.push(item);
      });
    });

    // Structural tags that shouldn't show up as browsable categories
    ["posts", "gallery", "all", "nav"].forEach((tag) => tagMap.delete(tag));

    return [...tagMap.values()];
  });
  
  // 自动收集所有出现过的 category，生成一个分类列表集合
  eleventyConfig.addCollection("categoryList", function(collectionApi) {
    const categories = new Set();
    collectionApi.getAll().forEach(item => {
      const category = item.data.category;
      if (category) {
        // 兼容单个分类和数组分类
        [category].flat().forEach(c => categories.add(c));
      }
    });
    return Array.from(categories).sort(); // 返回排序后的分类名数组
  });

  // 为每个具体的 category 自动生成对应的集合
  // 注意：这里无法在 addCollection 里循环创建多个集合（API 限制），
  // 但可以创建一个“以分类名为键”的超级集合，供模板中按需查询。
  // eleventy.config.js
  eleventyConfig.addCollection("postsByCategory", function(collectionApi) {
    const map = Object.create(null); // 避免原型链污染，且能被 Liquid 当哈希访问
    collectionApi.getAll().forEach(item => {
      const category = item.data.category;
      if (category) {
        [category].flat().forEach(c => {
          if (!map[c]) map[c] = [];
          map[c].push(item);
        });
      }
    });
    return map;
  });

  // Register the RSS/Atom feed plugin
  eleventyConfig.addPlugin(feedPlugin, {
    type: "atom", // Options: "atom", "rss", or "json"
    outputPath: "/feed.xml",
    collection: {
      name: "posts", // Collects items from collections.posts
      limit: 10, // Only include the 10 most recent posts (0 = no limit)
    },
    metadata: {
      language: "zh-CN",
      title: "萨查日志",
      subtitle: "我的个人记录，编程学习，折腾，游戏，什么都有",
      base: "https://coyoteshkw.com/",
      author: {
        name: "coyoteshkw",
      },
    },
  });

  // code syntax highlight
  eleventyConfig.addPlugin(syntaxHighlight);

  // Custom filter to find articles with matching tags
  eleventyConfig.addFilter(
    "relatedPosts",
    function (allPosts, currentUrl, currentTags, limit = 3) {
      // 1. 先构建一个干净的文章池：排除当前文章本身，排除草稿
      const validPosts = allPosts.filter(
        (post) => post.url !== currentUrl && !post.data.draft
      );

      // 辅助函数：按日期从新到旧排序并截取
      const getLatestPosts = (posts, count) => {
        return [...posts] // 克隆数组，避免影响原数组顺序
          .sort((a, b) => new Date(b.date) - new Date(a.date))
          .slice(0, count);
      };

      // 2. 如果当前文章没有标签，直接用最新文章兜底
      if (!currentTags || !Array.isArray(currentTags)) {
        return getLatestPosts(validPosts, limit);
      }

      // 3. 过滤掉泛用标签
      const ignoredTags = new Set(["posts", "all", "nav", "gallery"]);
      const activeTags = new Set(
        currentTags.filter((tag) => !ignoredTags.has(tag))
      );

      // 4. 如果过滤完发现没有有效标签，同样用最新文章兜底
      if (activeTags.size === 0) {
        return getLatestPosts(validPosts, limit);
      }

      // 5. 计算标签匹配得分
      const scoredPosts = validPosts
        .map((post) => {
          const postTags = post.data.tags || [];
          const matchCount = postTags.filter((tag) =>
            activeTags.has(tag)
          ).length;
          return { post, score: matchCount };
        })
        .filter((item) => item.score > 0) // 剔除得分为 0 的
        .sort((a, b) => b.score - a.score); // 得分降序

      // 6. 获取已经匹配到的相关文章
      let related = scoredPosts.slice(0, limit).map((item) => item.post);

      // 7. 兜底逻辑：如果匹配数量不足 limit
      if (related.length < limit) {
        // 收集已经推荐过的 URL，避免重复
        const relatedUrls = new Set(related.map((p) => p.url));

        // 从未被推荐的文章中，按最新日期获取
        const fallbackPool = validPosts.filter(
          (post) => !relatedUrls.has(post.url)
        );

        const neededCount = limit - related.length;
        const fallbackPosts = getLatestPosts(fallbackPool, neededCount);

        // 将兜底文章拼接到结果中
        related = related.concat(fallbackPosts);
      }

      return related;
    }
  );

  // Google 的 JSON-LD 结构化数据,为搜索引擎提供关于页面类型的明确信息
  eleventyConfig.addFilter("jsonify", (value) => JSON.stringify(value));
  
  // 文章阅读时长计算
  eleventyConfig.addFilter("readingTime", (content = "") => {
    // 去掉 HTML 标签与代码块干扰（可按需精简）
    const plainText = content
      .replace(/<pre[\s\S]*?<\/pre>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ")
      .trim();

    // console.log('-----------')
    // console.log(plainText)
    const cjkMatches = plainText.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) || [];
    const cjkCount = cjkMatches.length;

    const nonCjkText = plainText.replace(/[\u4e00-\u9fff\u3400-\u4dbf]/g, " ");
    const wordMatches = nonCjkText.match(/[A-Za-z0-9_]+(?:['’-][A-Za-z0-9_]+)*/g) || [];
    const wordCount = wordMatches.length;

    const minutes = Math.max(1, Math.ceil(cjkCount / 350 + wordCount / 220));
    return `${minutes}`;
  });
  
  // 根据最近更新的时间排序，如果没有modified，就按date排序
  eleventyConfig.addFilter("sortByRecent", (posts = []) => {
    const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/;

    const toTime = (val) => {
      if (!val) return 0;
      let input = val;
      if (typeof val === "string") {
        const trimmed = val.trim();
        // 如果日期不是ISO有时区格式，加上+8时区
        input = DATE_ONLY_RE.test(trimmed) ? `${trimmed}T00:00:00+08:00` : trimmed;
      }
      const t = new Date(input).getTime();
      return Number.isNaN(t) ? 0 : t;
    };

    return [...posts].sort((a, b) => {
      const aTime = toTime(a.data?.modified ?? a.date);
      const bTime = toTime(b.data?.modified ?? b.date);
      return bTime - aTime;
    });
  });
  
  // 生成静态目录
  eleventyConfig.addFilter('toc', function (content) {
    const headings = getHeadings(content, TOC_TAGS);
    if (headings.length < 2) return '';

    const used = [];
    // 先按文档顺序分配 id，必须和 autoids 完全一致
    const items = headings.map(function (h, i) {
      return {
        text: h.text,
        level: Number(h.tag[1]),          // h2 → 2，h3 → 3
        id: makeId(h.text, i, used)
      };
    });

    return `<details id="toc_main" open>
      <summary>目录</summary>
      ${renderTree(buildTree(items))}
    </details>`;
  });

  // 给正文标题加 id，和上面用同一套规则
  eleventyConfig.addFilter('autoids', function (content) {
    const used = [];
    let i = 0;
    return content.replace(/<(h[1-6])>(.*?)<\/\1>/g, function (m, tag, text) {
      if (!TOC_TAGS.includes(tag)) return m;
      const id = makeId(text.replace(/<[^>]+>/g, '').trim(), i, used);
      i++;
      return `<${tag} id="${id}">${text}</${tag}>`;
    });
  });

  return {
    dir: {
      input: "src",
      includes: "_includes",
      data: "_data",
      output: "_site",
    },
  };
}
