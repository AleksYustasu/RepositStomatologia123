export interface Promotion {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  category: PromotionCategory;
  discountPercent: number | null;
  discountAmount: number | null;
  validFrom: string;
  validUntil: string;
  promoCode: string | null;
  applicableServiceIds: string[];
  applicableSpecialtyIds: string[];
  terms: string;
  isActive: boolean;
  priority: number;
}

export type PromotionCategory =
  | 'all'
  | 'whitening'
  | 'braces'
  | 'implants'
  | 'cleaning'
  | 'general'
  | 'pediatric';

export interface PromotionFilter {
  category?: PromotionCategory;
  isActive?: boolean;
}
