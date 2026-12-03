import { z } from 'zod';

export function isValidDateKey(value) {
  const parts = String(value).split('-').map(Number);

  if (parts.length !== 3 || parts.some((part) => !Number.isInteger(part))) {
    return false;
  }

  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

const dateKeySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Geçerli bir tarih girin')
  .refine(isValidDateKey, 'Geçerli bir tarih girin');

export const transactionSchema = z.object({
  id: z.string().min(1),
  type: z.enum(['expense', 'income']),
  amount: z.number().int().positive(),
  categoryId: z.string().min(1),
  date: dateKeySchema,
  note: z.string().max(160).default(''),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const transactionFormSchema = z.object({
  type: z.enum(['expense', 'income']),
  amount: z.number().int().positive(),
  categoryId: z.string().min(1),
  date: dateKeySchema,
  note: z.string().max(160),
});

export const categorySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(32),
  icon: z.string().min(1),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  type: z.enum(['expense', 'income']),
  isSystem: z.boolean().default(false),
});

export const categoryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Kategori adı girin')
    .max(32, 'Kategori adı en fazla 32 karakter olabilir'),
  icon: z.string().min(1, 'Bir ikon seçin'),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Geçerli bir renk seçin'),
  type: z.enum(['expense', 'income']),
});

export const budgetSchema = z.object({
  id: z.string().min(1),
  categoryId: z.string().min(1),
  limit: z.number().int().positive(),
});

export const budgetFormSchema = z.object({
  categoryId: z.string().min(1),
  limit: z.number().int().positive(),
});

export const settingsSchema = z.object({
  displayName: z.string().min(1).max(40).default('Esen'),
  currency: z.enum(['TRY', 'USD', 'EUR']).default('TRY'),
  locale: z.string().min(2).default('tr-TR'),
});

export const profileFormSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, 'Görünen ad girin')
    .max(40, 'Görünen ad en fazla 40 karakter olabilir'),
  currency: z.enum(['TRY', 'USD', 'EUR']),
});

export const appStateSchema = z.object({
  version: z.literal(1),
  transactions: z.array(transactionSchema).default([]),
  categories: z.array(categorySchema).min(1),
  budgets: z.array(budgetSchema).default([]),
  settings: settingsSchema,
  seededAt: z.string().min(1),
});

export function validateAppState(data) {
  return appStateSchema.safeParse(data);
}
