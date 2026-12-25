import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Hero } from "@/components/home/hero";
import { HomeSections } from "@/components/home/home-sections";
import { HomeDataProvider } from "@/components/home/home-data-provider";
import { HomeCallToAction } from "@/components/home/home-call-to-action";
import { WorkshopLocation } from "@/components/home/workshop-location";

export default function HomePage() {
  return <><SiteHeader /><HomeDataProvider><main><Hero /><HomeSections /><HomeCallToAction /><WorkshopLocation /></main></HomeDataProvider><SiteFooter className="home-site-footer" /></>;
}
