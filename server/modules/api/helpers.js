import mongoose from "mongoose";
import { makeSlug } from "../../shared/slug.js";

function plain(record) {
  return record?.toObject ? record.toObject() : record;
}

export function toPublicScheme(record) {
  const { _id, __v, slug, ...scheme } = plain(record);
  return { ...scheme, id: slug };
}

export function toPublicLoan(record) {
  const { _id, __v, slug, ...loan } = plain(record);
  return { ...loan, id: slug };
}

export function toPublicEnquiry(record) {
  const { _id, __v, ...enquiry } = plain(record);
  return { ...enquiry, id: String(_id) };
}

export function cleanId(value) {
  return String(value || "").trim().slice(0, 140);
}

export function toSlug(value) {
  return makeSlug(value);
}

export function handleRouteError(error, res) {
  if (error?.code === 11000) return res.status(409).json({ message: "A product with this name already exists." });
  if (error instanceof mongoose.Error.CastError || error?.name === "CastError") {
    return res.status(404).json({ message: "The requested record was not found." });
  }
  if (error instanceof mongoose.Error.ValidationError) return res.status(400).json({ message: "Some submitted fields are invalid." });
  return null;
}
