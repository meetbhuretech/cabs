import { siteImages } from "@/data/media";
import type { GalleryItem } from "@/types";

export const galleryItems: GalleryItem[] = [
  {
    id: "fleet-sedan",
    label: "Sedan taxi ready for city pickup",
    aspect: "wide",
    image: siteImages.fleetSedan.src,
  },
  {
    id: "airport",
    label: "Airport taxi transfer",
    aspect: "square",
    image: siteImages.airport.src,
  },
  {
    id: "innova",
    label: "SUV taxi for outstation travel",
    aspect: "square",
    image: siteImages.fleetSuv.src,
  },
  {
    id: "family",
    label: "Highway taxi journey",
    aspect: "wide",
    image: siteImages.highway.src,
  },
  {
    id: "city",
    label: "City taxi rides",
    aspect: "tall",
    image: siteImages.city.src,
  },
  {
    id: "night",
    label: "Night taxi on the road",
    aspect: "square",
    image: siteImages.night.src,
  },
];
