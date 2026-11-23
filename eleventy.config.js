import eleventyNavigationPlugin from "@11ty/eleventy-navigation";
import Image from "@11ty/eleventy-img";
import { feedPlugin } from "@11ty/eleventy-plugin-rss";
import pluginSEO from "eleventy-plugin-seo";
import siteData from "./src/_data/site.json" with { type: "json" };

export default function (eleventyConfig) {
  eleventyConfig.addPlugin(eleventyNavigationPlugin);

  // 告诉11ty不处理以下文件，直接放入编译结果中
  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/js");
  eleventyConfig.addPassthroughCopy("src/images");

  eleventyConfig.setLiquidOptions({
    // 将 LiquidJS 实例的默认 locale 锁定为 en-US
    locale: "en-US",
  });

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

  eleventyConfig.addCollection("tagList", function (collectionApi) {
    const tagSet = new Set();
    collectionApi.getAll().forEach((item) => {
      (item.data.tags || []).forEach((tag) => tagSet.add(tag));
    });

    // Structural tags that shouldn't show up as browsable categories
    ["posts", "gallery", "all", "nav"].forEach((tag) => tagSet.delete(tag));

    return [...tagSet];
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

  // SEO
  eleventyConfig.addPlugin(pluginSEO, {
    title: siteData.title,
    description: siteData.description,
    url: siteData.url,
    author: siteData.author,
    twitter: siteData.twitterHandle || "",
  });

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

  return {
    dir: {
      input: "src",
      includes: "_includes",
      data: "_data",
      output: "_site",
    },
  };
}
