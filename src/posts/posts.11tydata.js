// 对当前文件夹内的每个文件都应用
// 这里用的是 .js 文件而不是 .json，这样以后可以承载更高级的逻辑
export default {
  layout: "layouts/post.liquid",
  tags: ["posts"],
  eleventyComputed: {
    permalink: (data) => {
      // If draft is set to true in front matter, suppress page output
      if (data.draft) {
        return false;
      }
      // filePathStem 形如 "/posts/essay/so-so-what"
      const stem = data.page.filePathStem.replace(/^\/posts\//, "");
      return `/posts/${stem}/`;
      // return `/posts/${data.page.fileSlug}/`;
    },
    eleventyExcludeFromCollections: (data) => {
      // If draft is true, also exclude it from all collections (feed, sitemap, listings)
      if (data.draft) {
        return true;
      }
      return data.eleventyExcludeFromCollections;
    },
  },
};
