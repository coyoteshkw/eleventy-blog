---
title: Doodles
description: 画着玩
images:
  - src: /media/20261227-c839a70b7c14.webp
    alt: 黄色水桶的扁平图标，带深蓝色轮廓、弧形提手和浅青色桶口。
    caption: 一个水桶🪣
  - src: /media/doodles/20261228-73b4a7010c56.webp
    alt: ''
    caption: 一份礼物
  - src: /media/christ-at-the-column-by-antonello-da-messina-louvre-rf-1992.jpg
    alt: ''
    caption: ''
class_name: gallery
eleventyNavigation:
  key: Doodles
  order: 7
layout: layouts/base.liquid
---

<!-- 最好用sveltia写 -->
<h1>{{ title }}</h1>
<p>{{ description }}</p>

<p>
{% for img in images %}
  <img src="{{ img.src }}" alt="{{ img.alt }}" loading="lazy">
{% endfor %}
<p>
