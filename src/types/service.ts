export interface Service {
  id: string;
  name: string;
  nameKey: string;
  description: string;
  categoryId: string;
  categoryName: string;
  specialtyId: string;
  price: number;
  discountPrice: number | null;
  currency: string;
  duration: number;
  isPopular: boolean;
  imageUrl: string | null;
}

export interface ServiceCategory {
  id: string;
  name: string;
  nameKey: string;
  icon: string;
  serviceCount: number;
  services: Service[];
}

export interface PromoCode {
  code: string;
  discountPercent: number;
  discountAmount: number | null;
  validUntil: string;
  applicableServiceIds: string[];
  minAmount: number;
  isValid: boolean;
  description: string;
}
