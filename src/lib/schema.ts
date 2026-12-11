import { z } from "zod";

export const productSchema = z.object({
  item: z.string().min(1, "Item name is required"),
  packing: z.string().optional(),
  size: z.string().optional(),
  quantity: z.coerce.number().min(1).default(1),
  unitPrice: z.coerce.number().min(0, "Unit price must be positive"),
  discountPercentage: z.coerce.number().min(0).max(100).optional().default(0),
  discountAmount: z.coerce.number().optional().default(0),
});

export type Product = z.infer<typeof productSchema>;

export const invoiceSchema = z.object({
  // New field for saving/loading
  invoiceNameToSave: z.string().optional(),

  // Company Information
  companyLogo: z.string().optional(),
  companyName: z.string().min(1, "Company name is required"),
  companyTagline: z.string().optional(),
  companyAddress: z.string().min(1, "Company address is required"),
  companyPhone: z.string().min(1, "Phone number is required"),
  companyEmail: z.string().email("Invalid email address"),
  companyGst: z.string().min(1, "GST/NTN number is required"),

  // Invoice Details
  invoiceNumber: z.string().min(1, "Invoice number is required"),
  invoiceDate: z.date(),

  // Dealer Details
  dealerName: z.string().min(1, "Customer name is required"),
  dealerAddress: z.string().min(1, "Customer address is required"),
  dealerCity: z.string().min(1, "Area/City is required"),
  dealerPhone: z.string().optional(),


  // Product Table
  products: z.array(productSchema).min(1, "Please add at least one product."),

  // Totals
  specialDiscount: z.coerce.number().min(0).default(0),
  salesTax: z.coerce.number().min(0).max(100).default(0),
  advanceIncomeTax: z.coerce.number().min(0).max(100).default(0),

  // Footer
  authorizedSignatory: z.string().optional(),
});

export type Invoice = z.infer<typeof invoiceSchema>;
