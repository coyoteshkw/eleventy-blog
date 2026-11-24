---
title: My Third Post
date: 2026-02-18
description: Kicking off the blog with a short introduction.
tags:
  - coffee
---
This is the body of my third post, written in Markdown. Front matter and
Liquid tags both work inside `.md` files by default.

```js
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
```

{% image "./src/images/art2.jpeg", "A sunrise over the mountains" %}
