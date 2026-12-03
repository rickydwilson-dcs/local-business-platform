import categoriesJson from '@/content/categories.json';
import { CategorySchema, type Category } from '@/lib/content-schemas';

const categories: Category[] = categoriesJson.map((c) => CategorySchema.parse(c));

/** The seven service categories, in display order (`content/categories.json`). */
export function getCategories(): Category[] {
  return categories;
}
