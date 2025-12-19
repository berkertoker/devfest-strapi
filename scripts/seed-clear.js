/**
 * Seed verilerini temizleyen script
 * Kullanim: npm run seed:clear
 */

const { createStrapi } = require("@strapi/strapi");

async function main() {
  const strapi = await createStrapi({ distDir: "./dist" }).load();
  await strapi.start();

  console.log("\n🗑️  Seed verilerini temizleme islemi baslatiliyor...\n");

  let deletedPosts = 0;
  let deletedAuthors = 0;
  let deletedCategories = 0;

  try {
    // 1️⃣ Once Post'lari sil (relation'lar nedeniyle)
    console.log("📄 Yazilar siliniyor...");
    const posts = await strapi.db.query("api::post.post").findMany({});
    for (const post of posts) {
      await strapi.db.query("api::post.post").delete({
        where: { id: post.id },
      });
      deletedPosts++;
    }
    console.log(`  ✅ ${deletedPosts} yazi silindi`);

    // 2️⃣ Author'lari sil
    console.log("\n👤 Yazarlar siliniyor...");
    const authors = await strapi.db.query("api::author.author").findMany({});
    for (const author of authors) {
      await strapi.db.query("api::author.author").delete({
        where: { id: author.id },
      });
      deletedAuthors++;
    }
    console.log(`  ✅ ${deletedAuthors} yazar silindi`);

    // 3️⃣ Category'leri sil
    console.log("\n📁 Kategoriler siliniyor...");
    const categories = await strapi.db
      .query("api::category.category")
      .findMany({});
    for (const category of categories) {
      await strapi.db.query("api::category.category").delete({
        where: { id: category.id },
      });
      deletedCategories++;
    }
    console.log(`  ✅ ${deletedCategories} kategori silindi`);

  } catch (err) {
    console.error(`❌ Hata: ${err.message}`);
  }

  console.log("\n" + "=".repeat(60));
  console.log("🧹 Temizlik tamamlandi!");
  console.log("=".repeat(60));
  console.log(`   🗑️  Silinen yazi     : ${deletedPosts}`);
  console.log(`   🗑️  Silinen yazar    : ${deletedAuthors}`);
  console.log(`   🗑️  Silinen kategori : ${deletedCategories}`);
  console.log("=".repeat(60) + "\n");

  await strapi.destroy();
  process.exit(0);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
