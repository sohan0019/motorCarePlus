import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Hero } from "@/components/home/hero";
import { QuickBooking } from "@/components/home/quick-booking";
import { FeaturedServices } from "@/components/home/featured-services";
import { FeaturedProducts } from "@/components/home/featured-products";

export const revalidate = 60;

export default function HomePage() {
  return <><SiteHeader /><main><Hero /><QuickBooking /><FeaturedServices /><FeaturedProducts /></main><SiteFooter /></>;
}
