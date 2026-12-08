// Read-only Pages implementation of the public catalogue API.
let pending;
function snapshot() {
  if (!pending) {
    pending = fetch(`${process.env.PUBLIC_URL}/catalogue.json`)
      .then(r => { if (!r.ok) throw new Error("Catalogue unavailable"); return r.json(); })
      .catch(error => { pending = undefined; throw error; });
  }
  return pending;
}
function fail(status, message) {
  const error = new Error(message);
  error.response = { status };
  throw error;
}
async function request(method, path, body, config = {}) {
  if (method === "GET" && path === "/menu-counts") {
    const response=await fetch(`${process.env.PUBLIC_URL}/menu-counts.json`);
    if(!response.ok) fail(response.status,"Menu counts unavailable");
    return {data:await response.json(),status:200};
  }
  const data = await snapshot();
  if (config.signal?.aborted) throw new DOMException("Aborted", "AbortError");
  const url = new URL(path, "https://catalogue.invalid");
  const params = new URLSearchParams(url.search);
  Object.entries(config.params || {}).forEach(([key, value]) => { if (value != null) params.set(key, value); });
  const publicEntries = data.entries.filter(e => e.published === true);
  let result;
  if (method === "POST" && url.pathname === "/entries/batch") {
    if (!Array.isArray(body?.slugs) || body.slugs.some(s => typeof s !== "string")) fail(422, "Invalid slugs");
    const slugs = new Set(body.slugs.slice(0, 300));
    result = data.entries.filter(e => slugs.has(e.slug));
  } else if (method === "GET") {
    if (url.pathname === "/") result = { message: "Leonida Companion API (static snapshot)" };
    else if (url.pathname === "/categories") result = data.categories;
    else if (url.pathname === "/regions") result = data.regions;
    else if (url.pathname === "/entries") result = publicEntries.filter(e => ["category", "region", "kind"].every(k => !params.get(k) || e[k] === params.get(k)));
    else if (url.pathname.startsWith("/entries/")) {
      result = data.entries.find(e => e.slug === decodeURIComponent(url.pathname.slice(9)));
      if (!result) fail(404, "Entry not found");
    } else if (url.pathname === "/search") {
      const raw = params.get("q") || "";
      if (raw.length > 80) fail(422, "Search exceeds 80 characters");
      const term = raw.trim().toLowerCase();
      result = term.length < 2 ? [] : publicEntries.filter(e => [e.title, e.subtitle, e.summary, e.manufacturer, e.sub_group, e.region, ...(Array.isArray(e.items) ? e.items : [])].some(v => typeof v === "string" && v.toLowerCase().includes(term))).slice(0, 40);
    } else fail(404, "Unknown endpoint");
  } else fail(404, "Unknown endpoint");
  return { data: result, status: 200 };
}
export const staticApi = {
  get: (path, config) => request("GET", path, undefined, config),
  post: (path, body, config) => request("POST", path, body, config),
};
