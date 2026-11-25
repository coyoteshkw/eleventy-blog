---
title: 我的睡眠记录
---


## 本周睡眠记录

<div class="time-axis">
  <span style="left: 0%;">20:00</span>
  <span style="left: 25%;">02:00</span>
  <span style="left: 50%;">08:00</span>
  <span style="left: 75%;">14:00</span>
  <span style="left: 100%;">20:00</span>
</div>

{% sleepBar "11/23 周一", "06:10", "14:00" %}
{% sleepBar "11/24 周二", "05:45", "13:05" %}
{% sleepBar "11/25 周三", "04:35", "12:45" %}
{% sleepBar "11/26 周四", "22:50", "06:45" %}
{% sleepBar "11/27 周五", "01:30", "09:15" %}

<style>
/* 图表容器 */
.time-axis {
  position: relative;
  height: 20px;
  margin-left: 100px; /* 留出左侧标签的宽度 */
  margin-bottom: 10px;
  font-size: 0.75rem;
  color: #888;
}

.time-axis span {
  position: absolute;
  transform: translateX(-50%); /* 让文字居中对齐刻度线 */
}

/* 修正首尾文字的溢出问题 */
.time-axis span:first-child { transform: translateX(0); }
.time-axis span:last-child { transform: translateX(-100%); }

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
  background-color: #1e1e24; /* 深色模式底色，浅色模式改成 #f3f4f6 */
  border-radius: 6px;
  /* 背景网格线：每4小时一条细线，对应 16.66% */
  background-image: repeating-linear-gradient(
    to right,
    transparent,
    transparent calc(100% / 6 - 1px),
    rgba(255, 255, 255, 0.08) calc(100% / 6 - 1px),
    rgba(255, 255, 255, 0.08) calc(100% / 6)
  );
  overflow: hidden; /* 防溢出 */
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
