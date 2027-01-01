import { z } from "zod";

const text = (max = 1000) => z.string().trim().max(max).optional().default("");
const requiredBilingualText = (max = 1000) => z.string().trim().min(1).max(max);

export const schemeSchema = z.object({
  id: z.string().trim().min(1).max(140).optional(),
  title: z.string().trim().min(2).max(180),
  badge: requiredBilingualText(100),
  summary: requiredBilingualText(600),
  tenure: requiredBilingualText(100),
  rate: requiredBilingualText(120),
  minimum: requiredBilingualText(240),
  contribution: requiredBilingualText(160),
  payout: requiredBilingualText(1200),
  eligibility: requiredBilingualText(1600),
  documents: requiredBilingualText(1600),
  criteria: requiredBilingualText(1600),
  description: requiredBilingualText(3000),
  titleMr: requiredBilingualText(180),
  badgeMr: requiredBilingualText(100),
  summaryMr: requiredBilingualText(600),
  tenureMr: requiredBilingualText(100),
  rateMr: requiredBilingualText(120),
  minimumMr: requiredBilingualText(240),
  contributionMr: requiredBilingualText(160),
  payoutMr: requiredBilingualText(1200),
  eligibilityMr: requiredBilingualText(1600),
  documentsMr: requiredBilingualText(1600),
  criteriaMr: requiredBilingualText(1600),
  descriptionMr: requiredBilingualText(3000),
  published: z.boolean().optional().default(true),
  featuredOnHome: z.boolean().optional().default(false),
}).strict();

export const loanSchema = z.object({
  id: z.string().trim().min(1).max(140).optional(),
  category: requiredBilingualText(100),
  name: z.string().trim().min(2).max(180),
  icon: text(80),
  summary: requiredBilingualText(600),
  amount: requiredBilingualText(240),
  tenure: requiredBilingualText(120),
  rate: requiredBilingualText(120),
  detail: requiredBilingualText(3000),
  eligibility: requiredBilingualText(1600),
  categoryMr: requiredBilingualText(100),
  nameMr: requiredBilingualText(180),
  summaryMr: requiredBilingualText(600),
  amountMr: requiredBilingualText(240),
  tenureMr: requiredBilingualText(120),
  rateMr: requiredBilingualText(120),
  detailMr: requiredBilingualText(3000),
  eligibilityMr: requiredBilingualText(1600),
  published: z.boolean().optional().default(true),
}).strict();

export const enquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(7).max(30).regex(/^[0-9+()\s.-]+$/),
  branch: text(160),
  topic: z.string().trim().min(2).max(180),
  message: z.string().trim().min(10).max(3000),
}).strict();

export const enquiryPatchSchema = z.object({
  status: z.enum(["New", "Read", "Resolved"]).optional(),
}).strict().refine((value) => Object.keys(value).length > 0);

export const schemeVisibilityPatchSchema = z.object({
  featuredOnHome: z.boolean(),
}).strict();

export const loginSchema = z.object({
  username: z.string().trim().min(1).max(80),
  password: z.string().min(14).max(72).refine((value) => Buffer.byteLength(value, "utf8") <= 72),
  totpCode: z.string().regex(/^\d{6}$/).optional(),
}).strict();

