/*
 * Product image audit.
 * Run with: node check-product-images.js
 * Checks HTTP status, content type, URL duplicates, and identical image bytes.
 */
const fs = require("node:fs");
const crypto = require("node:crypto");

const root = __dirname;
const imageSource = fs.readFileSync(`${root}/catalogImages.js`, "utf8");
const manifestBlock = imageSource.match(/const verifiedFashionPhotos = \[(.*?)\];/s)?.[1] || "";
const photoIds = [...manifestBlock.matchAll(/\b\d{6,8}\b/g)].map(match => Number(match[0]));
const manifestUrls = photoIds.map(id => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=600&h=800&fit=crop`);

async function inspectUrl(url) {
  try {
    const response = await fetch(url, { redirect: "follow" });
    const bytes = Buffer.from(await response.arrayBuffer());
    return {
      url,
      status: response.status,
      contentType: response.headers.get("content-type") || "",
      hash: crypto.createHash("sha256").update(bytes).digest("hex"),
      valid: response.ok && (response.headers.get("content-type") || "").startsWith("image/")
    };
  } catch (error) {
    return { url, status: 0, contentType: "", hash: "", valid: false, error: error.message };
  }
}

async function main() {
  // The React catalog renders the verified manifest directly: 100 premium products.
  const displayedProductUrls = manifestUrls.slice(0, 100);
  const results = [];
  for (let index = 0; index < displayedProductUrls.length; index += 12) {
    results.push(...await Promise.all(displayedProductUrls.slice(index, index + 12).map(inspectUrl)));
  }

  const duplicateGroups = values => Object.entries(values.reduce((groups, value, index) => {
    (groups[value] ||= []).push(index + 1);
    return groups;
  }, {})).filter(([, indexes]) => indexes.length > 1);
  const urlGroups = duplicateGroups(results.map(result => result.url));
  const hashGroups = duplicateGroups(results.filter(result => result.valid).map(result => result.hash));
  const report = {
    totalProducts: displayedProductUrls.length,
    uniqueImageUrls: new Set(displayedProductUrls).size,
    duplicateImageUrls: urlGroups.length,
    uniqueImageContent: new Set(results.filter(result => result.valid).map(result => result.hash)).size,
    duplicateImageContent: hashGroups.length,
    brokenImageLinks: results.filter(result => !result.valid).length,
    duplicateUrlProducts: urlGroups,
    duplicateContentProducts: hashGroups,
    brokenImages: results.filter(result => !result.valid).map(result => ({ url: result.url, status: result.status, error: result.error }))
  };
  console.log(JSON.stringify(report, null, 2));
  process.exitCode = report.duplicateImageUrls || report.duplicateImageContent || report.brokenImageLinks ? 1 : 0;
}

main();
