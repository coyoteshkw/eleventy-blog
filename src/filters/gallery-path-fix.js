export default function normalizeSveltiaImageSrc(rawSrc) {
  if (typeof rawSrc !== "string") return "";

  const value = rawSrc.trim();
  if (!value) return "";

  // 1. 外部链接或协议相对链接直接放行
  if (/^(https?:)?\/\//i.test(value)) {
    return value;
  }

  // 2. 统一去掉前导 ./ 或 /，顺便把 /src/... 收口成 src/...
  const normalized = value
    .replace(/^(?:\.\/|\/)+/, "");

  // 3. 已经是 src/...，直接返回
  if (normalized.startsWith("src/")) {
    return normalized;
  }

  // 4. 其余站内相对路径补 src/
  return `src/${normalized}`;
}