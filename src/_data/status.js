import EleventyFetch from "@11ty/eleventy-fetch";

export default async function () {
  const url = "https://status.cafe/users/coyoteshkw/status.json";
  return await EleventyFetch(url, {
    duration: "3h",   // 缓存 1 小时；可改成 "1d" 等
    type: "json",
  });
}