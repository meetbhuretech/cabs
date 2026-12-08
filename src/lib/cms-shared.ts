import type { GalleryAspect } from "@prisma/client";

export type AdminFaqListItem = {
  id: string;
  question: string;
  category: string;
  sortOrder: number;
  isActive: boolean;
  updatedAt: Date;
};

export type AdminFaqDetail = AdminFaqListItem & { answer: string };

export type AdminTestimonialListItem = {
  id: string;
  name: string;
  location: string;
  rating: number;
  sortOrder: number;
  isActive: boolean;
  updatedAt: Date;
};

export type AdminTestimonialDetail = AdminTestimonialListItem & { quote: string };

export type AdminGalleryListItem = {
  id: string;
  label: string;
  imageUrl: string;
  aspect: GalleryAspect;
  sortOrder: number;
  isActive: boolean;
  updatedAt: Date;
};

export type AdminServiceContentListItem = {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  sortOrder: number;
  isActive: boolean;
  updatedAt: Date;
};

export type AdminServiceContentDetail = AdminServiceContentListItem & {
  description: string;
  heroTitle: string;
  heroDescription: string;
  highlights: string[];
  idealFor: string[];
  inclusions: string[];
};

export const GALLERY_ASPECT_OPTIONS: {
  value: GalleryAspect;
  label: string;
}[] = [
  { value: "SQUARE", label: "Square" },
  { value: "WIDE", label: "Wide" },
  { value: "TALL", label: "Tall" },
];
