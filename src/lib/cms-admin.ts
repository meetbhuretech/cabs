import "server-only";

import type { Prisma } from "@prisma/client";
import { ensureServiceContentDefaults } from "@/lib/fleet-categories-admin";
import { prisma } from "@/lib/prisma";
import type {
  AdminFaqDetail,
  AdminFaqListItem,
  AdminGalleryListItem,
  AdminServiceContentDetail,
  AdminServiceContentListItem,
  AdminTestimonialDetail,
  AdminTestimonialListItem,
} from "@/lib/cms-shared";

export type {
  AdminFaqDetail,
  AdminFaqListItem,
  AdminGalleryListItem,
  AdminServiceContentDetail,
  AdminServiceContentListItem,
  AdminTestimonialDetail,
  AdminTestimonialListItem,
} from "@/lib/cms-shared";

export { GALLERY_ASPECT_OPTIONS } from "@/lib/cms-shared";

export async function listAdminFaqs(q?: string): Promise<AdminFaqListItem[]> {
  const query = q?.trim();
  const where: Prisma.FaqWhereInput = query
    ? {
        OR: [
          { question: { contains: query, mode: "insensitive" } },
          { category: { contains: query, mode: "insensitive" } },
        ],
      }
    : {};

  return prisma.faq.findMany({
    where,
    orderBy: [{ sortOrder: "asc" }, { question: "asc" }],
    select: {
      id: true,
      question: true,
      category: true,
      sortOrder: true,
      isActive: true,
      updatedAt: true,
    },
  });
}

export async function getAdminFaq(id: string): Promise<AdminFaqDetail | null> {
  return prisma.faq.findUnique({ where: { id } });
}

export async function listAdminTestimonials(
  q?: string,
): Promise<AdminTestimonialListItem[]> {
  const query = q?.trim();
  const where: Prisma.TestimonialWhereInput = query
    ? {
        OR: [
          { name: { contains: query, mode: "insensitive" } },
          { location: { contains: query, mode: "insensitive" } },
          { quote: { contains: query, mode: "insensitive" } },
        ],
      }
    : {};

  return prisma.testimonial.findMany({
    where,
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      location: true,
      rating: true,
      sortOrder: true,
      isActive: true,
      updatedAt: true,
    },
  });
}

export async function getAdminTestimonial(
  id: string,
): Promise<AdminTestimonialDetail | null> {
  return prisma.testimonial.findUnique({ where: { id } });
}

export async function listAdminGalleryItems(
  q?: string,
): Promise<AdminGalleryListItem[]> {
  const query = q?.trim();
  const where: Prisma.GalleryItemWhereInput = query
    ? { label: { contains: query, mode: "insensitive" } }
    : {};

  return prisma.galleryItem.findMany({
    where,
    orderBy: [{ sortOrder: "asc" }, { label: "asc" }],
  });
}

export async function getAdminGalleryItem(
  id: string,
): Promise<AdminGalleryListItem | null> {
  return prisma.galleryItem.findUnique({ where: { id } });
}

export async function listAdminServiceContents(): Promise<
  AdminServiceContentListItem[]
> {
  await ensureServiceContentDefaults();
  return prisma.serviceContent.findMany({
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    select: {
      id: true,
      slug: true,
      title: true,
      shortTitle: true,
      sortOrder: true,
      isActive: true,
      updatedAt: true,
    },
  });
}

export async function getAdminServiceContent(
  id: string,
): Promise<AdminServiceContentDetail | null> {
  return prisma.serviceContent.findUnique({ where: { id } });
}
