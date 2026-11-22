// 对当前文件夹内的每个文件都应用
// 这里用的是 .js 文件而不是 .json，这样以后可以承载更高级的逻辑
export default {
  layout: "layouts/post.liquid",
  tags: ["posts"],
  permalink: "/blog/{{ page.fileSlug }}/",
};
