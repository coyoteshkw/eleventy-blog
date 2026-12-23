/*
 Plugin name: 折叠块开关动画
 Description: 为折叠块添加动画，禁用js可以正常运行
*/
document.querySelectorAll('details').forEach((details) => {
  const summary = details.querySelector('summary');
  const content = details.querySelector('.content');
  
  if (!summary) return; 
  if (!content) return; 

  // 告诉 CSS，现在由 JS 接管，开启动画
  details.classList.add('js-ready');

  let isAnimating = false; // 状态锁

  summary.addEventListener('click', (e) => {
    e.preventDefault(); // 阻止原生的瞬间开合
    if (isAnimating) return;

    isAnimating = true;

    if (details.open) {
      // ================= 收起逻辑 =================
      // 1. 先锁定当前的真实高度
      content.style.height = content.scrollHeight + 'px';
      content.offsetHeight; // 强制浏览器重绘，确保动画起点生效

      // 2. 通过行内样式把高度设为 0，同时把 padding 和 border 也设为 0，触发平滑过渡
      content.style.height = '0px';
      content.style.paddingTop = '0px';
      content.style.paddingBottom = '0px';
      content.style.borderTopWidth = '0px';

      // 3. 动画结束后，移除 open 属性
      content.addEventListener(
        'transitionend',
        function handler() {
          // 适配老浏览器代码，新浏览器once: true即可
          content.removeEventListener('transitionend', handler);

          details.removeAttribute('open');

          // 清理内联样式，恢复由 CSS 控制
          content.style.height = '';
          content.style.paddingTop = '';
          content.style.paddingBottom = '';
          content.style.borderTopWidth = '';

          isAnimating = false;
        },
        { once: true },
      );
    } else {
      // ================= 展开逻辑 =================
      // 1. 先用行内样式设置高度和边框为 0，防止在加上 open 属性的瞬间页面闪烁撑开
      content.style.height = '0px';
      content.style.paddingTop = '0px';
      content.style.paddingBottom = '0px';
      content.style.borderTopWidth = '0px';

      // 2. 加上 open 属性，让浏览器渲染元素
      details.setAttribute('open', '');

      // 3. 获取内容的真实高度
      const targetHeight = content.scrollHeight;

      // 4. 通过强制重绘让浏览器把块初始高度认定为0px，再通过行内样式设置高度就会触发动画
      content.offsetHeight;
      content.style.height = targetHeight + 'px';
      // 内边距和边框恢复（为了配合过渡）
      content.style.paddingTop = '';
      content.style.paddingBottom = '';
      content.style.borderTopWidth = '';

      // 5. 动画结束后将行内样式设置的高度清除，恢复为auto，实现内容自适应
      content.addEventListener(
        'transitionend',
        function handler() {
          content.removeEventListener('transitionend', handler);
          content.style.height = '';
          isAnimating = false;
        },
        { once: true },
      );
    }
  });
});




/* 
横向画廊中的竖向滑动转换成横向滑动
 */
const GESTURE_GAP_MS = 50;

document.querySelectorAll('article.content p:has(> img + img)').forEach((gallery) => {
  const imgs = Array.from(gallery.querySelectorAll('img'));
  // 系统是否开启减少动效
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let lastWheelAt = 0;
  // 是否跳出监听
  let releasedThisGesture = false;
  let bouncedThisGesture = false; // 本次手势是否已经弹过

  /* 参数 end/start 撞到底部/顶部 */
  function bounce(dir) {
    if (reducedMotion || imgs.length === 0) return;

    // 撞到最右端时左移18px模仿回弹，撞到最左端右移
    const dx = dir === 'end' ? -18 : 18;

    imgs.forEach((img) => {
      // 取消这张图上由 Web Animations API 创建的所有进行中动画，避免触发多次回弹
      img.getAnimations().forEach((a) => a.cancel());
      // 动画设置，在总时长30%处到达最大位移，在剩下70%的时间里归回正位
      img.animate(
        [
          { transform: 'translateX(0)' },
          { transform: `translateX(${dx}px)`, offset: 0.3 },
          { transform: 'translateX(0)' },
        ],
        { duration: 300, easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)' }
      );
    });
  }

  gallery.addEventListener('wheel', (event) => {
    // deltaX在横滑时是主导，横滑时放行
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;

    // 获取竖滑距离
    let delta = event.deltaY;
    // 把不同浏览器的 deltaY 单位归一化，deltaMode 0=像素 1=按行(firefox) 2=按页
    if (event.deltaMode === 1) delta *= 16; // 将按行移动转换为16px像素
    else if (event.deltaMode === 2) delta *= gallery.clientHeight; // 将按页移动转换为乘以画廊容器可视高度

    // 获取系统时间戳，判断与上一次wheel事件发生的时间是否＞设定的50ms
    const now = performance.now();
    const newGesture = now - lastWheelAt > GESTURE_GAP_MS;
    lastWheelAt = now;
    // 新滑动 - 不要跳出监听，也没有弹
    if (newGesture) {
      releasedThisGesture = false;
      bouncedThisGesture = false; // 新手势重置回弹标志
    }

    // 画廊里所有内容加起来有多宽 - 画廊容器可视区域的宽度（不含滚动条，不含溢出的内容）
    // = 这个画廊横向最多还能滚动多远，小于零那就是根本没法滚，跳出监听
    const maxScroll = gallery.scrollWidth - gallery.clientWidth;
    if (maxScroll <= 0) return;

    // 滚动方向：true 表示向下/向右（deltaY 为正），false 表示向上/向左
    const goingDown = delta > 0;
    // scrollLeft = 当前已经滚动的距离，范围0 - maxScroll
    const atStart = gallery.scrollLeft <= 0; // 当前滚动条是否在最左端
    const atEnd = gallery.scrollLeft >= maxScroll - 1; // 是否在最右端，-1 是避免误差
    // 根据竖向滚动方向判断是检查是否在最左还是在最右
    const goingOut = goingDown ? atEnd : atStart;
    // 如果不在最左(或者最右)，就代表正在中间部分滚动，
    // 将用户的竖向滚动转换成横向
    if (!goingOut) {
      // 避免默认行为（绕过横向滚动直接继续滚动页面）
      event.preventDefault();
      // 把垂直滚动量转成横向滚动量
      gallery.scrollLeft += delta;
      return;
    }

    // 本质是不需要竖向滚动转换成横向滚动的情况，代表用户要翻页而不是滚动画廊
    // 撞边后的放行判断，撞边后如果已经停止监听，就不要二次放行
    if (releasedThisGesture) return;
    // 新手势 + 在边缘朝外 → 用户停手后明确再次发起滚动，意图是“我要翻页”
    // 那么，结束此次监听，让用户下滚页面
    if (newGesture) {
      releasedThisGesture = true;
      return;
    }

    // 不是正在画廊中段滚动，也不是要翻页，那就要滚了，而且要用bounce函数了
    // 取消浏览器的默认滚动——页面不会动
    event.preventDefault();

    // 标记为已弹，并触发回弹，同一次手势只弹一次
    if (!bouncedThisGesture) {
      bouncedThisGesture = true;
      // 根据鼠标竖向滚动方向判断是往哪边弹
      bounce(goingDown ? 'end' : 'start');
    }
  }, { passive: false });

  // 如果用户在中途把鼠标从画廊中移出去了，重置滚动情况
  gallery.addEventListener('mouseleave', () => {
    releasedThisGesture = false;
    bouncedThisGesture = false;
  });
});

/*
abbr点击后展开
*/
document.querySelectorAll('abbr[title]').forEach(abbr => {
  // 保存原始缩写文本和全称
  const originalText = abbr.textContent;
  const fullText = abbr.getAttribute('title');
  let expanded = false;
  
  abbr.addEventListener('click', function() {
    // 如果当前显示的是缩写，就展开
    // if (this.textContent === originalText) {
      // 已经展开的内容不再执行操作，避免双击选中时重复运行
      // 用{once: true}会出现意想不到的样式错位
      if (expanded) return;
      this.textContent = `${originalText} (${fullText})`;
      this.removeAttribute('title'); // 展开后去掉悬停提示
      this.classList.add('is-expanded');
      expanded = true;
    // } 
    // else {
    //   // 如果已经展开，就收回
    //   this.textContent = originalText;
    //   this.setAttribute('title', fullText);
    //   this.classList.remove('is-expanded');
    // }
  });
});

/*
github card的JS代码部分
*/
(() => {
  "use strict";

  // 把 1234 格式化成 "1.2K"
  function formatCompactNumber(value) {
    try {
      return new Intl.NumberFormat("en-us", {
        notation: "compact",
        maximumFractionDigits: 1,
      })
        .format(value)
        .replaceAll("\u202f", "");
        // 处理浏览器渲染结果中可能性瘦空格
    } catch {
      return String(value ?? "0");
    }
  }

  // 用 API 返回的数据填充卡片
  function renderCard(card, data) {
    const setText = (field, text) => {
      const node = card.querySelector(`[data-gc="${field}"]`);
      if (node) node.textContent = text;
    };

    // 删掉desc里的Emoji短代码(github常用)
    setText(
      "description",
      (data.description || "").replace(/:[a-zA-Z0-9_]+:/g, "") || "No description",
    );
    setText("language", data.language || "");
    setText("forks", formatCompactNumber(data.forks));
    setText("stars", formatCompactNumber(data.stargazers_count));
    setText("license", data.license?.spdx_id || "no-license");

    const avatar = card.querySelector('[data-gc="avatar"]');
    if (avatar && data.owner?.avatar_url) {
      avatar.style.backgroundImage = `url(${data.owner.avatar_url}&s=40)`;
      avatar.classList.add("loaded");
    }
    card.classList.remove("fetch-waiting");
  }

  // 请求并渲染单张卡片
  async function loadCard(card) {
    const GITHUB_TOKEN = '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'
    const repo = card.dataset.repo;
    if (!repo) return;

    // 6秒内没有返回结果，自动abort触发AbortError，try块走catch
    // 监听需要返回结果的对象通过对其传入singal: controller.singal实现
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);

    try {
      const response = await fetch(`https://api.github.com/repos/${repo}`, {
        headers: {
          Authorization: `Bearer ${GITHUB_TOKEN}`,
          Accept: "application/vnd.github+json",
        },
        referrerPolicy: "no-referrer",
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      renderCard(card, data);
    } catch (error) {
      clearTimeout(timer);
      card.classList.remove("fetch-waiting");
      card.classList.add("fetch-error");
      const description = card.querySelector('[data-gc="description"]');
      if (description) {
        description.textContent = "无法加载仓库信息，点击前往 GitHub 查看";
      }
      // 6秒时间到了没有返回结果会触发这个
      if (error?.name !== "AbortError") {
        console.warn(`[GH-CARD] Failed to load ${repo}:`, error);
      }
    }
  }

  document.querySelectorAll(".card-github[data-repo]").forEach(loadCard);
})();

/* Copy code button | robertbirming.com */
(() => {
  if (!navigator.clipboard) return;

  document.querySelectorAll("main pre").forEach((pre) => {
    const wrap = document.createElement("div");
    wrap.className = "code-wrap";
    pre.before(wrap);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "copy-code";
    // button.textContent = "Copy";
    button.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="icon"><path stroke="none"d="M0 0h24v24H0z"fill="none"/><path d="M9 5h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2h-2"/><path d="M9 3m0 2a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v0a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2z"/></svg>`
    wrap.append(pre, button);

    button.addEventListener("click", async () => {
      const originalHTML = button.innerHTML;
      try {
        await navigator.clipboard.writeText(pre.innerText.trimEnd());
        // button.textContent = "Copied";
        button.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="icon"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M9 5h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2h-2" /><path d="M9 3m0 2a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v0a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2z" /><path d="M9 14l2 2l4 -4" /></svg>`

        button.classList.add("is-copied");
      } catch {
        button.textContent = "Failed";
      }
      setTimeout(() => {
        // button.textContent = "Copy";
        button.innerHTML = originalHTML
        button.classList.remove("is-copied");
      }, 1500);
    });
  });
})();

/*
为图片添加骨架屏加载态
*/
document.querySelectorAll("main article img").forEach((img) => {
  if (img.closest(".img-box")) return;
  // 同一段落里有多张图片时是横向画廊，不能包盒子（会破坏 p > img + img 选择器）
  const p = img.closest("p");
  // 检测p的直接子元素是否有多个img，是则跳过(横向画廊使用此技巧)
  if (p && p.querySelectorAll(":scope > img").length > 1) return;
  const box = document.createElement("div");
  box.className = "img-box";
  // 把img-box div插入到原本的img之前
  img.parentNode.insertBefore(box, img);
  // img已经存在时，appendChild会移动元素，而不是创建新元素
  box.appendChild(img);
});

document.querySelectorAll("main article .img-box > img").forEach((img) => {
  // img-box展位盒
  const box = img.parentElement;
  
  const done = () => {
    img.setAttribute("data-loaded", "true");
    box.classList.add("is-loaded");
  };
  const error = () => {
    box.classList.add("is-error");
    // data-error-label="xxx"
    box.dataset.errorLabel = img.alt?.trim() || '';
    done(); // 撤除骨架屏/占位
  };

  if (img.complete) {
    // 真的拿到图片了
    if (img.naturalWidth > 0) done();
    // 图片没高度那当然就是加载失败了
    else error();
    return;
  }
  // load在图片下载并解码完成后触发，error在图片加载完成但失败时触发
  img.addEventListener("load", done, { once: true });
  img.addEventListener("error", error, { once: true });
});

(function () {
  const staticToc = document.getElementById('toc_main');
  if (!staticToc) return;

  // 1. 读出静态目录的链接和对应标题
  const links = [...staticToc.querySelectorAll('ol a[href^="#"]')];
  const headings = links.map(function (a) {
    const id = decodeURIComponent(a.getAttribute('href').slice(1));
    return document.getElementById(id);
  });
  if (!links.length) return;

  // 2. 克隆成浮动目录
  const box = document.createElement('nav');
  box.id = 'floating_toc';
  links.forEach(function (a) {
    const clone = document.createElement('a');
    clone.href = a.getAttribute('href');
    clone.textContent = a.textContent.trim();
    box.appendChild(clone);
  });
  document.body.appendChild(box);
  const floatLinks = [...box.children];

  // 3. 滚动时显示并高亮当前章节
  function update() {
    box.classList.toggle('visible', window.scrollY > 200);
    let current = 0;
    headings.forEach(function (h, i) {
      if (h && h.getBoundingClientRect().top <= 100) current = i;
    });
    floatLinks.forEach(function (a, i) {
      a.classList.toggle('active', i === current);
    });
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

