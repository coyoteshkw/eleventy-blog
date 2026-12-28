---
title: A Second Post
description: A follow-up post to test collections and pagination.
date: 2026-01-22
modified: 2026-12-28T01:04:32+08:00
tags:
  - eleventy
featured: false
draft: false
category: []
keywords: ''
---

Some more content here.

gallery test

![](/media/jeune-pecheur-dans-un-port-par-dionisio-baixeras-verdaguer.jpg)

<figure><img src="/media/christ-at-the-column-by-antonello-da-messina-louvre-rf-1992.jpg" alt=""><figcaption>christ at the column by antonello</figcaption></figure>

_Photo by Wilfredo Rodríguez (Wilfredor) via_ [_Wikimedia Commons_](https://commons.wikimedia.org/wiki/File:Christ_at_the_Column_by_Antonello_da_Messina_%28Louvre_RF_1992-10%29.jpg)_, Public domain_

<figure><img src="/media/sheep-beardog.webp" alt=""><figcaption>a dog like bear</figcaption></figure>

<ul class="studio-feed__list">
  <li>
    <picture>
      <img
        src="https://img.055933.xyz/random?type=img&orientation=landscape"
        alt="A notepad, mechanical pencil, phone and plant on very brightly lit desk"
        draggable="false"
        class="radius"
        width="890"
        height="593"
    /></picture>
  </li>
  <li>
    <picture>
      <img
        src="/media/art2.jpeg"
        alt="Two screens with bird’s eye shots of evergreen forests as background"
        draggable="false"
        class="radius"
        width="3718"
        height="1954"
    /></picture>
  </li>
  <li>
    <picture>
      <img
        src="https://img.055933.xyz/random?type=img"
        alt="Man sketching in notepad with laptop and SLR camera in shot on wooden desk"
        draggable="false"
        class="radius"
        width="890"
        height="595"
    /></picture>
  </li>
  <li>
    <picture>
      <img
        src="https://img.055933.xyz/random?type=img&orientation=landscape"
        alt="Smiling woman, wearing a blue shirt with an out of focus person in the foreground"
        draggable="false"
        class="radius"
        width="890"
        height="602"
    /></picture>
  </li>
  <li>
    <picture>
      <img
        src="https://img.055933.xyz/random?type=img"
        alt="Studio environment with benches of desks"
        draggable="false"
        class="radius"
        width="890"
        height="668"
    /></picture>
  </li>
  <li>
    <picture>
      <img
        src="https://img.055933.xyz/random?type=img&orientation=landscape"
        alt="Table tennis table inside a bare-brick room with lots of light"
        draggable="false"
        class="radius"
        width="890"
        height="668"
    /></picture>
  </li>
</ul>

<style>
/* 画廊：横向滚动 + 固定宽高比卡片 + object-fit: cover 裁切。
   卡片尺寸集中在两个变量里，改这里就能调整整体外观。 */*
*.studio-feed__list {*
    *--card-w: 16rem;*
    *--card-ratio: 16 / 10;                    /* 教程截图常用比例，裁切最少 */
    --card-h: calc(var(--card-w) * 10 / 16);  /* aspect-ratio 的 fallback 用 */

    display: flex;
    overflow-x: auto;
    /* 横向滚动容器会把 overflow-y 隐式变成 auto，容易冒出纵向滚动条 */*
    *overflow-y: hidden;*
    *-webkit-overflow-scrolling: touch;*
    *list-style-type: none;*
    *margin-block-start: 1em;*
    *margin-block-end: 1em;*
    *padding: 0;*
    *unicode-bidi: isolate;*
*}*
*/* flex-shrink: 0 禁止收缩，卡片才能溢出产生横向滚动。
   先写 height 作为旧浏览器 fallback，再用 @supports 交给 aspect-ratio。 */
.studio-feed__list > * {
    flex-shrink: 0;
    width: var(--card-w);
    height: var(--card-h);        /* fallback：老浏览器用这个 */*
    *margin: 0 0 1rem;*
*}*
*/* 支持 aspect-ratio 的浏览器：高度自动按比例算，宽度变了也能跟随 */
@supports (aspect-ratio: 1) {
    .studio-feed__list > * {
        height: auto;
        aspect-ratio: var(--card-ratio);
    }
}
/* <picture> 撑满卡片，否则 img 的 height:100% 没有参照，object-fit 会失效 */
.studio-feed__list > * picture {
    display: block;
    height: 100%;
    width: 100%;
}
/* 图片填满卡片，超出部分按中心裁切 */
.studio-feed__list > * img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
    border-radius: .25rem;
}
.studio-feed__list > * + * {
    margin-inline-start: 1.33rem;
}
@media (min-width: 37em) {
    .studio-feed__list {
        --card-w: 28rem;
        --card-h: calc(var(--card-w) * 10 / 16);
    }
}
.studio-feed__list::-webkit-scrollbar {
    height: 1rem;
}
.studio-feed__list::-webkit-scrollbar-thumb {
    background-color: #38445b;
    border-radius: .25rem;
}
.studio-feed__list::-webkit-scrollbar-track {
    background-color: transparent;
    border: 1px solid #505c73;
    border-radius: .25rem;
}
</style>

Photo by JackyM59 via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Jeune_p%C3%AAcheur_dans_un_port_par_Dionisio_Baixeras-Verdaguer.jpg), Public domain
