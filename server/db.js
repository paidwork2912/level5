import mongoose from "mongoose";
import { config } from "./config.js";

mongoose.set("strictQuery", true);

const timestamps = { timestamps: true, versionKey: false };
const adminConfigSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, maxlength: 80 },
  email: { type: String, default: "", maxlength: 254 },
}, timestamps);

const depositSchemeSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true, maxlength: 140 },
  title: { type: String, required: true, maxlength: 180 }, badge: { type: String, default: "", maxlength: 100 },
  summary: { type: String, default: "", maxlength: 600 }, tenure: { type: String, default: "", maxlength: 100 },
  rate: { type: String, default: "", maxlength: 120 }, minimum: { type: String, default: "", maxlength: 240 },
  contribution: { type: String, default: "", maxlength: 160 }, payout: { type: String, default: "", maxlength: 1200 },
  eligibility: { type: String, default: "", maxlength: 1600 }, documents: { type: String, default: "", maxlength: 1600 },
  criteria: { type: String, default: "", maxlength: 1600 }, description: { type: String, default: "", maxlength: 3000 },
  titleMr: { type: String, default: "", maxlength: 180 }, badgeMr: { type: String, default: "", maxlength: 100 },
  summaryMr: { type: String, default: "", maxlength: 600 }, tenureMr: { type: String, default: "", maxlength: 100 },
  rateMr: { type: String, default: "", maxlength: 120 }, minimumMr: { type: String, default: "", maxlength: 240 },
  contributionMr: { type: String, default: "", maxlength: 160 }, payoutMr: { type: String, default: "", maxlength: 1200 },
  eligibilityMr: { type: String, default: "", maxlength: 1600 }, documentsMr: { type: String, default: "", maxlength: 1600 },
  criteriaMr: { type: String, default: "", maxlength: 1600 }, descriptionMr: { type: String, default: "", maxlength: 3000 },
  published: { type: Boolean, default: true },
  featuredOnHome: { type: Boolean, default: false },
}, timestamps);
depositSchemeSchema.index({ published: 1, updatedAt: -1 });

const loanProductSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true, maxlength: 140 }, category: { type: String, default: "Retail", maxlength: 100 },
  name: { type: String, required: true, maxlength: 180 }, icon: { type: String, default: "Landmark", maxlength: 80 },
  summary: { type: String, default: "", maxlength: 600 }, amount: { type: String, default: "", maxlength: 240 },
  tenure: { type: String, default: "", maxlength: 120 }, rate: { type: String, default: "", maxlength: 120 },
  detail: { type: String, default: "", maxlength: 3000 }, eligibility: { type: String, default: "", maxlength: 1600 },
  categoryMr: { type: String, default: "", maxlength: 100 }, nameMr: { type: String, default: "", maxlength: 180 },
  summaryMr: { type: String, default: "", maxlength: 600 }, amountMr: { type: String, default: "", maxlength: 240 },
  tenureMr: { type: String, default: "", maxlength: 120 }, rateMr: { type: String, default: "", maxlength: 120 },
  detailMr: { type: String, default: "", maxlength: 3000 }, eligibilityMr: { type: String, default: "", maxlength: 1600 },
  published: { type: Boolean, default: true },
}, timestamps);
loanProductSchema.index({ published: 1, updatedAt: -1 });

const enquirySchema = new mongoose.Schema({
  name: { type: String, required: true, maxlength: 120 }, email: { type: String, required: true, maxlength: 254 },
  phone: { type: String, required: true, maxlength: 30 }, branch: { type: String, default: "", maxlength: 160 },
  topic: { type: String, required: true, maxlength: 180 }, message: { type: String, required: true, maxlength: 3000 },
  status: { type: String, enum: ["New", "Read", "Resolved"], default: "New" },
}, timestamps);
enquirySchema.index({ status: 1, createdAt: -1 });

const noticeSchema = new mongoose.Schema({
  title: { type: String, default: "", maxlength: 180 },
  titleMr: { type: String, default: "", maxlength: 180 },
  message: { type: String, default: "", maxlength: 1200 },
  messageMr: { type: String, default: "", maxlength: 1200 },
  imageUrl: { type: String, required: true, maxlength: 300 },
  active: { type: Boolean, default: true },
  position: { type: Number, required: true, min: 1, max: 3 },
}, timestamps);
noticeSchema.index({ active: 1, position: 1 });

export const AdminConfig = mongoose.models.AdminConfig || mongoose.model("AdminConfig", adminConfigSchema);
export const DepositScheme = mongoose.models.DepositScheme || mongoose.model("DepositScheme", depositSchemeSchema);
export const LoanProduct = mongoose.models.LoanProduct || mongoose.model("LoanProduct", loanProductSchema);
export const Enquiry = mongoose.models.Enquiry || mongoose.model("Enquiry", enquirySchema);
export const Notice = mongoose.models.Notice || mongoose.model("Notice", noticeSchema);

export async function connectDatabase() {
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 10000 });
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}
