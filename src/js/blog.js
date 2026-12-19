/*
 Plugin name: Blog archive
 Description: Groups blog posts by month with year filtering, search, and pagination.
 Author: Robert Birming
 Author URI: https://robertbirming.com
*/
(function () {

  "use strict";

  const PARAM_YEAR = "y";
  const PARAM_SEARCH = "s";
  const PARAM_PAGE = "p";

  const POSTS_PER_PAGE = 25;
  const SEARCH_DEBOUNCE_MS = 140;

  const ID_WRAPPER = "blog-archive";
  const ID_YEAR = "blog-archive-year";
  const ID_SEARCH = "blog-archive-search";
  const ID_PAGINATION = "blog-archive-pagination";
  const ID_PREV = "blog-archive-prev";
  const ID_NEXT = "blog-archive-next";
  const ID_INFO = "blog-archive-info";
  const ID_EMPTY = "blog-archive-empty";

  // el.style.display=""是把行内样式清除了而不是清除由CSS文件设置的样式
  const showEl = (el) => { el.hidden = false; el.style.display = ""; };
  const hideEl = (el) => { el.hidden = true; el.style.display = "none"; };

  /*
  归一化处理
  normalize把字符拆分成“基础字符 + 组合附加符号（如重音、声调、上下标等）
  .replace剥离这些变音符号
  然后统一转小写
  */
  const normalizeText = (s) => (s || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  function init() {
    // if (!document.body.classList.contains("blog")) return;

    const main = document.querySelector("main");
    if (!main) return;

    if (main.querySelector("#" + ID_WRAPPER)) return;

    const sourceList =
      main.querySelector("ul.embedded.blog-posts") ||
      main.querySelector("ul.blog-posts");
    if (!sourceList) return;

    const rawItems = Array.from(sourceList.querySelectorAll("li"));
    if (!rawItems.length) return;

    const legacySearch = main.querySelector("#searchInput");
    if (legacySearch) legacySearch.remove();

    // TODO
    const tagsBlock = main.querySelector(".tags")?.closest("small");

    // 把数字 n 限制在 [min, max] 闭区间内
    const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

    // 将日期/时间字符串解析为 Date 对象
    // 并对纯日期格式（YYYY-MM-DD）做了显式的 UTC 零点处理
    const parseDatetime = (dt) => {
      // 检查日期是否是YYYY-MM-DD格式
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dt);
      // 作UTC处理，+符号将字符串转换为数字，[123]是年月日捕获组
      // 如果不是上述格式（例如带时分的 ISO 字符串、时间戳或 Date 实例），直接交给Date解析
      return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : new Date(dt);
    };

    // 读取当前页面 URL 的查询字符串（? 后面的部分），并返回一个 URLSearchParams 实例
    const readParams = () => new URLSearchParams(location.search);

    // 在不刷新页面、也不新增浏览器历史记录的前提下，把筛选/搜索参数同步回当前地址栏
    // Uses replaceState (not pushState) so filtering/searching doesn't clutter browser history
    const writeParams = (p) => {
      const url = new URL(location.href);
      url.pathname = url.pathname.endsWith("/") ? url.pathname : url.pathname + "/";
      // 将查询参数替换为传入的p
      url.search = p.toString();
      // 原地替换当前历史记录条目,用户每次输入搜索词或切标签时，
      // 点浏览器“后退”不会逐字回退筛选状态
      history.replaceState(null, "", url.toString());
    };

    // 禁用按钮
    const setDisabled = (btn, disabled) => {
      btn.disabled = !!disabled;
    };

    const groups = Object.create(null);
    const years = Object.create(null);
    const allItems = [];
    
    const getSlugFromHref = (href) => {
      if (!href) return "";
      try {
        const pathname = new URL(href, location.origin).pathname;
        const segments = pathname.split("/").filter(Boolean);
        const slug = segments[segments.length - 1] || "";
        // no - 同时保留原 slug 和分词后的形式，方便搜完整词或单词
        const words = slug.replace(/[-_]+/g, " ");
        return `${words}`.trim();
      } catch {
        return "";
      }
    };

    for (let i = 0; i < rawItems.length; i++) {
      const li = rawItems[i];

      li.style.display = "";

      const time = li.querySelector("time[datetime]");
      if (!time) continue;

      const dt = time.getAttribute("datetime");
      if (!dt) continue;

      // 过滤无效日期
      const date = parseDatetime(dt);
      if (Number.isNaN(date.getTime())) continue;

      const year = String(date.getUTCFullYear());
      const month = String(date.getUTCMonth() + 1).padStart(2, "0");
      const monthKey = year + "-" + month;

      // 生成英文归档标题（如 "December 2026"）
      const label = date.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      });

      const anchor = li.querySelector("a");
      // 可供按年筛选
      li.dataset.blogArchiveYear = year;
      // 提取a标签的文本内容并做归一化处理
      // li.dataset.blogArchiveText = normalizeText((anchor?.textContent || "").trim());
      
      const yearText = li.dataset.blogArchiveYear;
      const titleText = (anchor?.textContent || "").trim();
      const tagsText = (li.dataset.tags || "").trim()
        .split(/\s+/)
        .filter((t) => t && normalizeText(t) !== "posts")
        .join(" ");
      const keywordsText = (li.dataset.keywords || "").trim();
      const slugText = getSlugFromHref(anchor?.getAttribute("href"));
      
      // DOM上的data-tags也同步清理掉posts
      if (tagsText) {
        li.dataset.tags = tagsText;
      } else {
        delete li.dataset.tags;
      }
      
      li.dataset.blogArchiveText = normalizeText(
        [yearText, titleText, tagsText, keywordsText, slugText].filter(Boolean).join(" ")
      );

      years[year] = (years[year] || 0) + 1;

      if (!groups[monthKey]) groups[monthKey] = { label, date, items: [] };
      groups[monthKey].items.push(li);

      allItems.push(li);
    }

    if (!allItems.length) return;

    const sortedMonths = Object.keys(groups).sort((a, b) => groups[b].date - groups[a].date);

    sourceList.remove();

    const wrapper = document.createElement("div");
    wrapper.id = ID_WRAPPER;
    main.appendChild(wrapper);

    const controls = document.createElement("p");

    const yearSelect = document.createElement("select");
    yearSelect.id = ID_YEAR;
    yearSelect.setAttribute("aria-label", "Filter posts by year");
    yearSelect.setAttribute("aria-controls", wrapper.id);

    const optAll = document.createElement("option");
    optAll.value = "";
    optAll.textContent = "All posts";
    yearSelect.appendChild(optAll);

    Object.keys(years)
      .sort((a, b) => Number(b) - Number(a))
      .forEach((y) => {
        const opt = document.createElement("option");
        opt.value = y;
        opt.textContent = y + " (" + years[y] + ")";
        yearSelect.appendChild(opt);
      });

    // 禁用年份筛选框，宽敞一些，之后想用可以解注释直接回来
    // controls.appendChild(yearSelect);

    const searchInput = document.createElement("input");
    searchInput.type = "search";
    searchInput.id = ID_SEARCH;
    searchInput.placeholder = "搜索\u2026 (例: 部署/outerwilds/easybot/2026)";
    searchInput.autocomplete = "off";
    searchInput.spellcheck = false;
    searchInput.setAttribute("aria-label", "Search posts");
    searchInput.setAttribute("aria-controls", wrapper.id);

    controls.appendChild(searchInput);

    wrapper.appendChild(controls);

    if (tagsBlock) wrapper.appendChild(tagsBlock);

    const emptyMsg = document.createElement("p");
    emptyMsg.id = ID_EMPTY;
    hideEl(emptyMsg);
    wrapper.appendChild(emptyMsg);

    const months = [];

    for (let mi = 0; mi < sortedMonths.length; mi++) {
      const key = sortedMonths[mi];
      const g = groups[key];

      const h3 = document.createElement("h3");
      h3.textContent = g.label;

      const ul = document.createElement("ul");
      ul.className = "blog-posts";

      for (let j = 0; j < g.items.length; j++) {
        showEl(g.items[j]);
        ul.appendChild(g.items[j]);
      }

      wrapper.appendChild(h3);
      wrapper.appendChild(ul);

      months.push({ h3, ul });
    }

    const pagination = document.createElement("p");
    pagination.id = ID_PAGINATION;

    const prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.id = ID_PREV;
    prevBtn.textContent = "Previous";
    prevBtn.setAttribute("aria-controls", wrapper.id);

    const info = document.createElement("span");
    info.id = ID_INFO;
    info.setAttribute("aria-live", "polite");

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.id = ID_NEXT;
    nextBtn.textContent = "Next";
    nextBtn.setAttribute("aria-controls", wrapper.id);

    pagination.appendChild(prevBtn);
    pagination.appendChild(info);
    pagination.appendChild(nextBtn);
    wrapper.appendChild(pagination);

    let currentPage = 1;
    let debounceId = null;

    const clearPendingSearch = () => {
      if (debounceId) {
        window.clearTimeout(debounceId);
        debounceId = null;
      }
    };

    const getFiltered = () => {
      const yr = yearSelect.value;
      // .split(/\s+/) 按连续空白拆分成数组,.filter(Boolean) 去掉空字符串
      const terms = normalizeText(searchInput.value.trim()).split(/\s+/).filter(Boolean);

      // 没选就是全部显示
      if (!yr && !terms.length) return allItems;

      return allItems.filter((item) => {
        // 按年龄筛选
        if (yr && item.dataset.blogArchiveYear !== yr) return false;
        if (terms.length) {
          // 实际筛选时去掉text中的空格，这样搜索时可以不用空格连续输入内容
          const text = item.dataset.blogArchiveText.replaceAll(/\s+/g, "") || "";
          if (!terms.every((t) => text.includes(t))) return false;
        }
        return true;
      });
    };

    const updateEmptyMessage = () => {
      const yr = yearSelect.value;
      const term = searchInput.value.trim();
      const parts = [];
      if (yr) parts.push(yr);
      if (term) parts.push("\u201C" + term + "\u201D");
      emptyMsg.textContent = "No posts found" + (parts.length ? " for " + parts.join(", ") : "") + ".";
    };

    const renderPageItems = (pageItems, hasAnyResults) => {
      allItems.forEach(hideEl);
      pageItems.forEach(showEl);

      months.forEach(({ h3, ul }) => {
        const anyVisible = Array.from(ul.children).some((c) => !c.hidden);
        if (anyVisible) {
          showEl(ul);
          showEl(h3);
        } else {
          hideEl(ul);
          hideEl(h3);
        }
      });

      hasAnyResults ? hideEl(emptyMsg) : showEl(emptyMsg);
    };

    const syncUrl = () => {
      const yr = yearSelect.value;
      const term = searchInput.value.trim();
      const p = readParams();
      yr ? p.set(PARAM_YEAR, yr) : p.delete(PARAM_YEAR);
      term ? p.set(PARAM_SEARCH, term) : p.delete(PARAM_SEARCH);
      currentPage > 1 ? p.set(PARAM_PAGE, String(currentPage)) : p.delete(PARAM_PAGE);
      writeParams(p);
    };

    const update = () => {
      const filtered = getFiltered();
      const hasAnyResults = filtered.length > 0;
      const totalPages = Math.max(1, Math.ceil(filtered.length / POSTS_PER_PAGE));
      currentPage = clamp(currentPage, 1, totalPages);

      const start = (currentPage - 1) * POSTS_PER_PAGE;
      renderPageItems(filtered.slice(start, start + POSTS_PER_PAGE), hasAnyResults);

      if (hasAnyResults) {
        info.textContent = "Page " + currentPage + " of " + totalPages;
        setDisabled(prevBtn, currentPage === 1);
        setDisabled(nextBtn, currentPage === totalPages);
        filtered.length <= POSTS_PER_PAGE ? hideEl(pagination) : showEl(pagination);
      } else {
        info.textContent = "";
        hideEl(pagination);
      }

      updateEmptyMessage();
      syncUrl();
    };

    const p0 = readParams();
    yearSelect.value = p0.get(PARAM_YEAR) || "";
    searchInput.value = p0.get(PARAM_SEARCH) || "";

    const page0 = parseInt(p0.get(PARAM_PAGE) || "1", 10);
    currentPage = Number.isFinite(page0) && page0 > 0 ? page0 : 1;

    const scrollToTop = () => {
      wrapper.scrollIntoView({ behavior: "smooth" });
    };

    yearSelect.addEventListener("change", () => {
      clearPendingSearch();
      currentPage = 1;
      update();
    });

    let lastHandledValue = null;

    const runSearchUpdate = () => {
      const value = searchInput.value;
      if (value === lastHandledValue) return;
      lastHandledValue = value;
      currentPage = 1;
      clearPendingSearch();
      update();
    };

    searchInput.addEventListener("input", () => {
      if (!searchInput.value.trim()) {
        runSearchUpdate();
        return;
      }
      currentPage = 1;
      clearPendingSearch();
      // Debounce while typing to avoid re-filtering on every keystroke
      debounceId = window.setTimeout(() => {
        debounceId = null;
        lastHandledValue = searchInput.value;
        update();
      }, SEARCH_DEBOUNCE_MS);
    });

    searchInput.addEventListener("search", runSearchUpdate);

    prevBtn.addEventListener("click", () => {
      if (prevBtn.disabled) return;
      currentPage -= 1;
      update();
      scrollToTop();
    });

    nextBtn.addEventListener("click", () => {
      if (nextBtn.disabled) return;
      currentPage += 1;
      update();
      scrollToTop();
    });

    update();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }

})();
