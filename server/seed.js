import { config, assertServerConfig } from "./config.js";
import { AdminConfig, DepositScheme, LoanProduct, connectDatabase, disconnectDatabase } from "./db.js";
import { depositSchemes } from "../src/features/deposits/data.js";
import { loanProducts } from "../src/features/loans/data.js";

assertServerConfig();

try {
  await connectDatabase();
  await AdminConfig.findOneAndUpdate(
    { username: config.adminUsername },
    { $set: { username: config.adminUsername } },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  for (const { id, ...scheme } of depositSchemes) {
    const featuredOnHome = ["dhanvarsha-thev-yojana", "jay-jawan", "monthly-special"].includes(id);
    const existing = await DepositScheme.findOne({ slug: id }).select("featuredOnHome").lean();
    const fields = { ...scheme, slug: id };
    if (!existing || typeof existing.featuredOnHome !== "boolean") fields.featuredOnHome = featuredOnHome;
    await DepositScheme.findOneAndUpdate({ slug: id }, { $set: fields }, { upsert: true, new: true, setDefaultsOnInsert: true });
  }
  for (const { id, ...loan } of loanProducts) {
    await LoanProduct.findOneAndUpdate({ slug: id }, { $set: { ...loan, slug: id } }, { upsert: true, new: true, setDefaultsOnInsert: true });
  }
  console.log(`Seeded ${depositSchemes.length} deposit schemes and ${loanProducts.length} loan products. Admin username is configured; password hash remains in .env.`);
} catch (error) {
  const message = String(error?.message || "").replace(/mongodb(?:\+srv)?:\/\/[^\s"']+/gi, "mongodb://<redacted>");
  console.error("Database seed failed.", {
    name: error?.name || "Error",
    code: error?.code || error?.codeName || "UNKNOWN",
    message: message.slice(0, 500) || "No additional details were provided.",
  });
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
