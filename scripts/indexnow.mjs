// Tells Bing, Yandex, Seznam and Naver which pages exist, right after a deploy.
// npm run indexnow
import { INDEXNOW_KEY, SITE } from "../site.config.mjs";

const sitemap = await fetch(`${SITE}/sitemap.xml`);
if (!sitemap.ok) throw new Error(`${SITE}/sitemap.xml answered ${sitemap.status}`);
const urlList = [...(await sitemap.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
if (!urlList.length) throw new Error("The sitemap lists no pages");

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: new URL(SITE).host, key: INDEXNOW_KEY, keyLocation: `${SITE}/${INDEXNOW_KEY}.txt`, urlList }),
});
// 200 and 202 both mean received
if (!res.ok) throw new Error(`IndexNow answered ${res.status}: ${await res.text()}`);
console.log(`Sent ${urlList.length} pages of ${SITE} (${res.status})`);
