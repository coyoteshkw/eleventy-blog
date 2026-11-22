import eleventyNavigationPlugin from "@11ty/eleventy-navigation";
import Image from "@11ty/eleventy-img";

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

  return {
    dir: {
      input: "src",
      includes: "_includes",
      data: "_data",
      output: "_site",
    },
  };
}
