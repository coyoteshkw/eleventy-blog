---
title: 我的睡眠记录
---

## week48
<div class="time-axis">
  <div class="axis-label-spacer"></div>
  <div class="axis-track">
    <!-- 20:00 起点 -->
    <span style="left: 0%;">20</span>
    <!-- 次日 00:00 (24点) -->
    <span style="left: 16.66%;">24</span>
    <!-- 04:00 -->
    <span style="left: 33.33%;">4</span>
    <!-- 08:00 -->
    <span style="left: 50%;">8</span>
    <!-- 12:00 -->
    <span style="left: 66.66%;">12</span>
    <!-- 16:00 -->
    <span style="left: 83.33%;">16</span>
    <!-- 20:00 终点 -->
    <span style="left: 100%;">20</span>
  </div>
</div>

{% sleepBar "11/23 周一", "06:10", "14:00" %}
{% sleepBar "11/24 周二", "05:45", "13:05" %}
{% sleepBar "11/25 周三", "04:35", "12:45" %}
{% sleepBar "11/26 周四", "22:50", "06:45" %}
{% sleepBar "11/27 周五", "01:30", "09:15" %}

<style>
/* 时间轴容器 */
.time-axis {
  display: flex;
  align-items: center;
  gap: 12px; /* 和 .sleep-row 的 gap 保持一致 */
  margin-bottom: 8px;
  height: 20px;
  
  /* 左侧空白占位，宽度必须和 .sleep-label 的 flex-basis 完全一致 */
  .axis-label-spacer {
    flex: 0 0 90px;
  }

  /* 右侧刻度轨道 */
  .axis-track {
    flex: 1;
    position: relative;
  }

  /* 刻度文本 */
  .axis-track span {
    position: absolute;
    transform: translateX(-50%); /* 让文本中心对准网格线 */
    font-size: 0.75rem;
    color: #888;
    font-family: monospace; /* 推荐用等宽字体，数字更整齐 */
  }

  /* 修正首尾的溢出问题：让起点左对齐，终点右对齐 */
  .axis-track span:first-child {
    transform: none; /* 撤销居中，紧贴左侧 */
  }
  .axis-track span:last-child {
    transform: translateX(-100%); /* 撤销居中，紧贴右侧 */
  }
}



/* 每一行 */
.sleep-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

/* 左侧标签（日期） */
.sleep-label {
  flex: 0 0 90px;
  font-size: 0.85rem;
  color: #a0a0a0;
  text-align: right;
  font-weight: 500;
}

/* 轨道 */
.sleep-track {
  position: relative;
  flex: 1;
  height: 32px;
  background-color: #1e1e24;
  border-radius: 6px;
  
  /* 画 6 等份的网格线（每 4 小时一条） */
  background-image: repeating-linear-gradient(
    to right,
    transparent,
    transparent calc(100% / 6 - 1px),
    rgba(255, 255, 255, 0.08) calc(100% / 6 - 1px),
    rgba(255, 255, 255, 0.08) calc(100% / 6)
  );
  overflow: hidden;
}

/* 睡眠条 */
.sleep-bar {
  position: absolute;
  top: 4px;
  bottom: 4px;
  /* 用渐变色让它看起来更有活力 */
  background: linear-gradient(90deg, #6366f1, #3b82f6);
  border-radius: 4px;
  transition: all 0.2s ease;
  box-shadow: 0 2px 4px rgba(0,0,0,0.2);
  /* 确保宽度哪怕极短也能看见圆角 */
  min-width: 2px; 
}

.sleep-bar:hover {
  filter: brightness(1.2);
  transform: scaleY(1.05);
}

/* 浅色模式适配 */
@media (prefers-color-scheme: light) {
  .sleep-track { background-color: #f1f5f9; }
  .sleep-track {
    background-image: repeating-linear-gradient(
      to right, transparent, transparent calc(100% / 6 - 1px),
      rgba(0, 0, 0, 0.05) calc(100% / 6 - 1px), rgba(0, 0, 0, 0.05) calc(100% / 6)
    );
  }
  .sleep-label { color: #64748b; }
  .time-axis { color: #64748b; }
}
</style>
