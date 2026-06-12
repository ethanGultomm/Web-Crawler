import * as cheerio from "cheerio";
import pLimit from "p-limit";

const startUrl = process.argv[2];
const MAX_PAGES = 100;
const limit = pLimit(10);
const links = new Set();
const visited = new Set();

async function crawl(url) {
    if (visited.has(url)){
        return;
    }
    visited.add(url);

    console.log("we crawlin:", url);
    const response = await fetch(url);
    const html = await response.text();

    const $ = cheerio.load(html);

    $("a").each((i, element) => {
        const href = $(element).attr("href");
        links.add(new URL(href, startUrl).href);
    });
}

await crawl(startUrl);  // parse the initial link

const roothost = new URL(startUrl).hostname;
const tasks = [];

for (const link of links){
    if (visited.size >= MAX_PAGES){
        break;
    }

    if (new URL(link).hostname !== roothost){
        continue;
    }
    tasks.push(limit(() => crawl(link)));
}

await Promise.all(tasks);

console.log("yo twin, here's all the links crawled:");
for (const link of visited){
    console.log(new URL(link).href);
}