import rawSiteConfig from "../../config/site.json";

export interface SiteRouteConfig {
  home: string;
  resume: string;
  blog: string;
}

export interface SiteRoutes {
  HOME: string;
  RESUME: string;
  BLOG: string;
}

export interface SiteConfig {
  siteUrl: string;
  pdfDownloadFilename: string;
  blogTitleSuffix: string;
  copyrightYear: string;
  routes: SiteRouteConfig;
}

export const SITE_CONFIG: SiteConfig = rawSiteConfig;

export const ROUTES: SiteRoutes = {
  HOME: SITE_CONFIG.routes.home,
  RESUME: SITE_CONFIG.routes.resume,
  BLOG: SITE_CONFIG.routes.blog,
};
