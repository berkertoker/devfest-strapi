/**
 * Author, Category ve Post verilerini JSON'dan iceri aktaran script
 * Kullanim: npm run seed
 */

const fs = require("fs");
const path = require("path");
const { createStrapi } = require("@strapi/strapi");

async function main() {
  const strapi = await createStrapi({ distDir: "./dist" }).load();
  await strapi.start();
  console.log("\n📝 JSON uzerinden Blog seed islemi baslatiliyor...\n");

  const dataPath = path.join(__dirname, "..", "data", "seed");

  const authors = JSON.parse(
    fs.readFileSync(path.join(dataPath, "authors.json"), "utf-8")
  );
  const categories = JSON.parse(
    fs.readFileSync(path.join(dataPath, "categories.json"), "utf-8")
  );
  const posts = JSON.parse(
    fs.readFileSync(path.join(dataPath, "posts.json"), "utf-8")
  );

  let createdAuthors = 0;
  let createdCategories = 0;
  let createdPosts = 0;
  let skipped = 0;

  const authorMap = {};
  const categoryMap = {};

  // 1️⃣ Authors
  console.log("👤 Yazarlar ekleniyor...");
  for (const author of authors) {
    try {
      const existing = await strapi.db.query("api::author.author").findOne({
        where: { email: author.email },
      });

      if (existing) {
        console.log(`  ⏩ Zaten var: ${author.name}`);
        authorMap[author.email] = existing.id;
        skipped++;
        continue;
      }

      const created = await strapi.db.query("api::author.author").create({
        data: {
          name: author.name,
          bio: author.bio,
          email: author.email,
          publishedAt: new Date(),
        },
      });

      authorMap[author.email] = created.id;
      console.log(`  ✅ Eklendi: ${author.name}`);
      createdAuthors++;
    } catch (err) {
      console.error(`  ❌ Hata (${author.name}): ${err.message}`);
    }
  }

  // 2️⃣ Categories (i18n destekli - tr locale)
  console.log("\n📁 Kategoriler ekleniyor...");
  for (const category of categories) {
    try {
      const existing = await strapi.db.query("api::category.category").findOne({
        where: { slug: category.slug },
      });

      if (existing) {
        console.log(`  ⏩ Zaten var: ${category.name}`);
        categoryMap[category.slug] = existing.id;
        skipped++;
        continue;
      }

      const created = await strapi.db.query("api::category.category").create({
        data: {
          name: category.name,
          slug: category.slug,
          description: category.description,
          locale: "tr",
          publishedAt: new Date(),
        },
      });

      categoryMap[category.slug] = created.id;
      console.log(`  ✅ Eklendi: ${category.name}`);
      createdCategories++;
    } catch (err) {
      console.error(`  ❌ Hata (${category.name}): ${err.message}`);
    }
  }

  // 3️⃣ Posts (i18n destekli - tr locale)
  console.log("\n📄 Yazilar ekleniyor...");
  for (const post of posts) {
    try {
      const existing = await strapi.db.query("api::post.post").findOne({
        where: { slug: post.slug },
      });

      if (existing) {
        console.log(`  ⏩ Zaten var: ${post.title}`);
        skipped++;
        continue;
      }

      const authorEmail = authors[post.authorIndex]?.email;
      const authorId = authorMap[authorEmail];
      const categoryId = categoryMap[post.categorySlug];

      await strapi.db.query("api::post.post").create({
        data: {
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          content: post.content,
          author: authorId,
          category: categoryId,
          locale: "tr",
          publishedAt: new Date(),
        },
      });

      console.log(`  ✅ Eklendi: ${post.title}`);
      createdPosts++;
    } catch (err) {
      console.error(`  ❌ Hata (${post.title}): ${err.message}`);
    }
  }

  console.log("\n" + "=".repeat(60));
  console.log("🎉 Seed islemi tamamlandi!");
  console.log("=".repeat(60));
  console.log(`   ➕ Yeni yazar sayisi    : ${createdAuthors}`);
  console.log(`   ➕ Yeni kategori sayisi : ${createdCategories}`);
  console.log(`   ➕ Yeni yazi sayisi     : ${createdPosts}`);
  console.log(`   ⏭️  Atlanan kayit        : ${skipped}`);
  console.log("=".repeat(60) + "\n");

  await strapi.destroy();
  process.exit(0);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
