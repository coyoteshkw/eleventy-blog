import Fetch from "@11ty/eleventy-fetch";

const ACCT = "coyoteshkw@mastodon.social".replace(/^@/, "");
const TAG = ""; // 留空 "" 则不过滤标签
const FETCH_LIMIT = 30; // 先抓多少条原始嘟文（过滤标签前）
const DISPLAY_LIMIT = 10; // 最多展示多少条
const FETCH_OPTS = { headers: { "User-Agent": "11ty-now-page-build" } };

export default async function () {
  try {
    const account = await Fetch(
      `https://mastodon.social/api/v1/accounts/lookup?acct=${encodeURIComponent(ACCT)}`,
      { duration: "1d", type: "json", fetchOptions: FETCH_OPTS }
    );

    const url = new URL(`https://mastodon.social/api/v1/accounts/${account.id}/statuses`);
    url.searchParams.set("limit", String(FETCH_LIMIT));
    url.searchParams.set("exclude_replies", "true");
    url.searchParams.set("exclude_reblogs", "true");

    const raw = await Fetch(url.toString(), {
      duration: "6h",
      type: "json",
      fetchOptions: FETCH_OPTS,
    });

    const filtered = TAG
      ? raw.filter((s) => s.tags?.some((t) => t.name?.toLowerCase() === TAG.toLowerCase()))
      : raw;

    return filtered.slice(0, DISPLAY_LIMIT).map((s) => ({
      id: s.id,
      url: s.url,
      createdAt: s.created_at,
      content: s.content,
      spoiler: s.spoiler_text || "",
      sensitive: Boolean(s.sensitive),
      media: (s.media_attachments || [])
        .filter((m) => m.type === "image")
        .map((m) => ({ url: m.preview_url || m.url, alt: m.description || "" })),
    }));
  } catch (err) {
    console.warn("[11ty mastodon] 拉取失败:", err.message);
    return [];
  }
}