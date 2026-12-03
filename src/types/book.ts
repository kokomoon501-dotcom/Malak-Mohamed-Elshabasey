export type BookCategory = 'رواية دينية' | 'كتاب' | 'أخرى';

export interface BookItem {
  id: string;
  title: string;
  author: string;
  category: BookCategory;
  coverImage: string;
  summary: string;
  review: string;
  rating: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface BookPayload {
  title: string;
  author: string;
  category: BookCategory;
  coverImage: string;
  summary: string;
  review: string;
  rating: number | null;
}
