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