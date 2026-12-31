---
title: Doodles
description: 我的各种潦草小画，也包括临摹
images:
  - src: /media/doodles/20261231-46bca3c8e67d.webp
  - src: /media/doodles/20261228-73b4a7010c56.webp
    caption: 一份礼物
  - src: /media/doodles/20261228-c3b5c9290275.webp
  - src: /media/doodles/20261228-0aa3d361ac0a.webp
  - src: /media/doodles/20261228-28fde678be8d.webp
  - src: /media/doodles/20261228-79d10c2a3a69.webp
  - src: /media/doodles/20261228-206992a5aa8d.webp
  - src: /media/doodles/20261228-2d2f4c39eac3.webp
  - src: /media/doodles/20261228-38f024d537b2.webp
  - src: /media/doodles/20261228-5d767901ae0a.webp
  - src: /media/doodles/20261228-73d0cb150f3a.webp
  - src: /media/doodles/20261228-74a62652b9c8.webp
  - src: /media/doodles/20261228-b49036c85530.webp
  - src: /media/doodles/20261228-b4e1141b57a7.gif
  - src: /media/doodles/20261228-bd43156b5d26.webp
  - src: /media/doodles/20261228-c69c5f85f13a.webp
  - src: /media/doodles/20261228-cf8e9ff920dc.webp
  - src: /media/doodles/20261228-515f60f05f49.webp
  - src: /media/doodles/20261228-a47a4d33b5c2.webp
  - src: /media/doodles/20261228-23a6075cbf9a.webp
  - src: /media/doodles/20261228-3290f0156b15.webp
  - src: /media/doodles/20261228-3fb7e2756518.webp
  - src: /media/doodles/20261228-3be5b33d846e.webp
  - src: /media/doodles/20261228-75961e0bae21.webp
  - src: /media/doodles/20261228-785fd19bad56.webp
  - src: /media/doodles/20261228-8c5097b4cde1.webp
  - src: /media/doodles/20261228-9ae608b02e81.webp
  - src: /media/doodles/20261228-d6d69629819e.webp
  - src: /media/doodles/20261228-e1183ef0da2d.webp
  - src: /media/doodles/20261228-e372e58eac38.webp
  - src: /media/doodles/20261228-0dc03494d3d4.webp
  - src: /media/doodles/20261228-1e9c6c40ac30.webp
  - src: /media/doodles/20261228-2cbc5d9a8f58.webp
  - src: /media/doodles/20261228-4f8fd32e11f9.webp
  - src: /media/doodles/20261228-77ff220ff7ee.webp
  - src: /media/doodles/20261228-b9279747af5a.webp
  - src: /media/doodles/20261228-de2d133e7d94.webp
  - src: /media/doodles/20261228-dd71bed8aa2b.webp
  - src: /media/doodles/20261228-808d69e7581a.webp
  - src: /media/doodles/20261228-017810270659.webp
  - src: /media/doodles/20261228-22ecaa920352.webp
  - src: /media/doodles/20261228-baeb73f871f2.webp
  - src: /media/doodles/20261228-35c83c830fa8.webp
  - src: /media/doodles/20261228-608d577f03b1.webp
  - src: /media/doodles/20261228-492ece4330ff.webp
  - src: /media/doodles/20261228-1b320fcba427.webp
  - src: /media/doodles/20261228-6372c93035ef.webp
  - src: /media/doodles/20261228-b05e1319deb2.webp
  - src: /media/doodles/20261228-b3aa72de7b54.webp
  - src: /media/doodles/20261228-a63b4b042142.webp
  - src: /media/doodles/20261228-cbb9b0a25460.webp
  - src: /media/doodles/20261228-f3d63fe8ecdf.webp
  - src: /media/doodles/20261228-9f6b0469f7b7.webp
  - src: /media/doodles/20261228-fd299c2e0c2a.webp
  - src: /media/doodles/20261228-8d042d71ca77.webp
  - src: /media/doodles/20261228-bba85ebafc9a.webp
  - src: /media/doodles/20261228-a966dff88ceb.webp
  - src: /media/doodles/20261228-ebe8c62c90e1.webp
  - src: /media/doodles/20261228-21fb063d41c9.webp
  - src: /media/doodles/20261228-d699e18c0a28.webp
  - src: /media/doodles/20261228-ff9ccb17b007.webp
  - src: /media/doodles/20261228-450221d81a80.webp
  - src: /media/doodles/20261228-a47a4d33b5c2.webp
  - src: /media/doodles/20261228-98dab3df248a.webp
  - src: /media/doodles/20261228-0d08eaeffa12.webp
class_name: gallery
eleventyNavigation:
  key: Doodles
  order: 7
layout: layouts/base.liquid
---

<!-- 最好用sveltia写 -->
<h1>{{ title }}</h1>
<p>非专业，纯画着玩的，大多是临摹。如果你看见下面一片白，那就是网络不好，因为这些图片大多只有20kb 💃</p>

<article>
<p>
{% for img in images %}
  <img src="{{ img.src }}" alt="{{ img.alt }}" loading="lazy">
{% endfor %}
<p>
<article>
