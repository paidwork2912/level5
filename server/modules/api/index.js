import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { requireAdmin } from "../auth/middleware.js";
import { DepositScheme, Enquiry, LoanProduct } from "../../db.js";
import { enquiryPatchSchema, enquirySchema, loanSchema, schemeSchema, schemeVisibilityPatchSchema } from "../../validation.js";
import { cleanId, handleRouteError, toPublicEnquiry, toPublicLoan, toPublicScheme, toSlug } from "./helpers.js";
import { Notice } from "../../db.js";
import { noticeFieldsSchema, removeNoticeImage, saveNoticeImage, toPublicNotice } from "./notices.js";
import { requireTrustedOrigin } from "../../security.js";
import { requestContext, writeAuditEvent } from "../../audit.js";

const enquiryLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: "draft-8", legacyHeaders: false });
const pageLimit = 250;

function sendValidationError(res) {
  return res.status(400).json({ message: "Some submitted fields are missing or invalid." });
}

function sendDatabaseError(error, res, next) {
  const handled = handleRouteError(error, res);
  if (handled) return handled;
  return next(error);
}

function createProductRoutes(router, { Model, schema, toPublic, titleField }) {
  router.get("/", async (_req, res, next) => {
    try {
      const rows = await Model.find().sort({ updatedAt: -1 }).limit(pageLimit).lean();
      return res.json(rows.map(toPublic));
    } catch (error) { return next(error); }
  });

  router.post("/", async (req, res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return sendValidationError(res);
    try {
      const { id, ...fields } = parsed.data;
      if (Model === DepositScheme && fields.featuredOnHome && fields.published) {
        const featuredCount = await DepositScheme.countDocuments({ featuredOnHome: true, published: true });
        if (featuredCount >= 3) return res.status(409).json({ message: "Choose no more than three published schemes for the home page." });
      }
      const created = await Model.create({ ...fields, slug: toSlug(id || fields[titleField]) });
      return res.status(201).json(toPublic(created));
    } catch (error) { return sendDatabaseError(error, res, next); }
  });

  router.put("/:id", async (req, res, next) => {
    const parsed = schema.safeParse({ ...req.body, id: req.params.id });
    if (!parsed.success) return sendValidationError(res);
    try {
      const { id, ...fields } = parsed.data;
      if (Model === DepositScheme && fields.featuredOnHome && fields.published) {
        const featuredCount = await DepositScheme.countDocuments({ slug: { $ne: cleanId(req.params.id) }, featuredOnHome: true, published: true });
        if (featuredCount >= 3) return res.status(409).json({ message: "Choose no more than three published schemes for the home page." });
      }
      const updated = await Model.findOneAndUpdate({ slug: cleanId(req.params.id) }, fields, { new: true, runValidators: true });
      if (!updated) return res.status(404).json({ message: "The requested record was not found." });
      return res.json(toPublic(updated));
    } catch (error) { return sendDatabaseError(error, res, next); }
  });

  router.delete("/:id", async (req, res, next) => {
    try {
      const result = await Model.deleteOne({ slug: cleanId(req.params.id) });
      if (!result.deletedCount) return res.status(404).json({ message: "The requested record was not found." });
      return res.status(204).end();
    } catch (error) { return sendDatabaseError(error, res, next); }
  });
}

export function createPublicRouter() {
  const router = Router();
  router.get("/schemes", async (_req, res, next) => {
    try {
      const rows = await DepositScheme.find({ published: true }).sort({ createdAt: 1 }).lean();
      return res.json(rows.map(toPublicScheme));
    } catch (error) { return next(error); }
  });
  router.get("/loans", async (_req, res, next) => {
    try {
      const rows = await LoanProduct.find({ published: true }).sort({ createdAt: 1 }).lean();
      return res.json(rows.map(toPublicLoan));
    } catch (error) { return next(error); }
  });
  router.get("/notices", async (_req, res, next) => {
    try {
      const rows = await Notice.find({ active: true }).sort({ position: 1 }).limit(3).lean();
      return res.json(rows.map(toPublicNotice));
    } catch (error) { return next(error); }
  });
  router.post("/enquiries", requireTrustedOrigin, enquiryLimit, async (req, res, next) => {
    const parsed = enquirySchema.safeParse(req.body);
    if (!parsed.success) return sendValidationError(res);
    try {
      const created = await Enquiry.create(parsed.data);
      writeAuditEvent("public.enquiry.created", { ...requestContext(req), status: 201 });
      return res.status(201).json({ id: String(created._id), status: created.status, createdAt: created.createdAt });
    } catch (error) { return next(error); }
  });
  return router;
}

export function createProtectedAdminRouter() {
  const router = Router();
  router.use(requireAdmin);

  router.get("/overview", async (_req, res, next) => {
    try {
      const [depositSchemes, loanProducts, enquiries] = await Promise.all([
        DepositScheme.countDocuments(), LoanProduct.countDocuments(), Enquiry.countDocuments(),
      ]);
      return res.json({ depositSchemes, loanProducts, enquiries });
    } catch (error) { return next(error); }
  });

  router.get("/notices", async (_req, res, next) => {
    try {
      const rows = await Notice.find().sort({ position: 1 }).limit(3).lean();
      return res.json(rows.map(toPublicNotice));
    } catch (error) { return next(error); }
  });
  router.post("/notices", async (req, res, next) => {
    const { imageData, ...noticeInput } = req.body || {};
    const parsed = noticeFieldsSchema.safeParse(noticeInput);
    if (!parsed.success || !imageData) return sendValidationError(res);
    try {
      if (await Notice.countDocuments() >= 3) return res.status(409).json({ message: "You can manage up to three notice panels." });
      if (await Notice.exists({ position: parsed.data.position })) return res.status(409).json({ message: "That notice position is already in use." });
      const imageUrl = await saveNoticeImage(imageData);
      try {
        const created = await Notice.create({ ...parsed.data, imageUrl });
        return res.status(201).json(toPublicNotice(created));
      } catch (error) { await removeNoticeImage(imageUrl); throw error; }
    } catch (error) {
      if (error.message?.startsWith("Choose") || error.message?.startsWith("Notice images") || error.message?.startsWith("The image content")) return res.status(400).json({ message: error.message });
      return sendDatabaseError(error, res, next);
    }
  });
  router.put("/notices/:id", async (req, res, next) => {
    const { imageData, ...noticeInput } = req.body || {};
    const parsed = noticeFieldsSchema.safeParse(noticeInput);
    if (!parsed.success || (imageData && typeof imageData !== "string")) return sendValidationError(res);
    try {
      const current = await Notice.findById(cleanId(req.params.id));
      if (!current) return res.status(404).json({ message: "The requested notice was not found." });
      if (await Notice.exists({ _id: { $ne: current._id }, position: parsed.data.position })) return res.status(409).json({ message: "That notice position is already in use." });
      const oldImage = current.imageUrl;
      let newImage = oldImage;
      if (imageData) newImage = await saveNoticeImage(imageData);
      Object.assign(current, parsed.data, { imageUrl: newImage });
      await current.save();
      if (newImage !== oldImage) await removeNoticeImage(oldImage);
      return res.json(toPublicNotice(current));
    } catch (error) {
      if (error.message?.startsWith("Choose") || error.message?.startsWith("Notice images") || error.message?.startsWith("The image content")) return res.status(400).json({ message: error.message });
      return sendDatabaseError(error, res, next);
    }
  });
  router.delete("/notices/:id", async (req, res, next) => {
    try {
      const deleted = await Notice.findByIdAndDelete(cleanId(req.params.id));
      if (!deleted) return res.status(404).json({ message: "The requested notice was not found." });
      await removeNoticeImage(deleted.imageUrl);
      return res.status(204).end();
    } catch (error) { return sendDatabaseError(error, res, next); }
  });

  const schemes = Router();
  createProductRoutes(schemes, { Model: DepositScheme, schema: schemeSchema, toPublic: toPublicScheme, titleField: "title" });
  schemes.patch("/:id/home-feature", async (req, res, next) => {
    const parsed = schemeVisibilityPatchSchema.safeParse(req.body);
    if (!parsed.success) return sendValidationError(res);
    try {
      const current = await DepositScheme.findOne({ slug: cleanId(req.params.id) });
      if (!current) return res.status(404).json({ message: "The requested record was not found." });
      if (parsed.data.featuredOnHome && current.published) {
        const count = await DepositScheme.countDocuments({ slug: { $ne: current.slug }, featuredOnHome: true, published: true });
        if (count >= 3) return res.status(409).json({ message: "Only three published schemes can be selected for the home page." });
      }
      current.featuredOnHome = parsed.data.featuredOnHome;
      await current.save();
      return res.json(toPublicScheme(current));
    } catch (error) { return sendDatabaseError(error, res, next); }
  });
  router.use("/schemes", schemes);
  const loans = Router();
  createProductRoutes(loans, { Model: LoanProduct, schema: loanSchema, toPublic: toPublicLoan, titleField: "name" });
  router.use("/loans", loans);

  router.get("/enquiries", async (req, res, next) => {
    try {
      const status = req.query.status;
      const filter = ["New", "Read", "Resolved"].includes(status) ? { status } : {};
      const rows = await Enquiry.find(filter).sort({ createdAt: -1 }).limit(pageLimit).lean();
      return res.json(rows.map(toPublicEnquiry));
    } catch (error) { return next(error); }
  });
  router.patch("/enquiries/:id", async (req, res, next) => {
    const parsed = enquiryPatchSchema.safeParse(req.body);
    if (!parsed.success) return sendValidationError(res);
    try {
      const updated = await Enquiry.findByIdAndUpdate(cleanId(req.params.id), parsed.data, { new: true, runValidators: true });
      if (!updated) return res.status(404).json({ message: "The requested record was not found." });
      return res.json(toPublicEnquiry(updated));
    } catch (error) { return sendDatabaseError(error, res, next); }
  });
  router.delete("/enquiries/:id", async (req, res, next) => {
    try {
      const deleted = await Enquiry.findByIdAndDelete(cleanId(req.params.id));
      if (!deleted) return res.status(404).json({ message: "The requested record was not found." });
      return res.status(204).end();
    } catch (error) { return sendDatabaseError(error, res, next); }
  });
  return router;
}
