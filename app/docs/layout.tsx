import Image from "next/image";
import { Layout, Navbar } from "nextra-theme-docs";
import { getPageMap } from "nextra/page-map";
import { DownloadButton } from "@/components/DownloadButton";
import { SidebarAboveFooter } from "@/components/docs/SidebarAboveFooter";
import { Footer } from "@/components/Sections";
import { REPO_URL } from "@/lib/content";
import { getLatestRelease } from "@/lib/release";
import "nextra-theme-docs/style.css";
import "./docs.css";

// "Edit this page" opens the page's file (content/...) in this repository
const SITE_REPO_FILES = "https://github.com/dil-eight/runnir-landing/blob/main";

export default async function DocsLayout({ children }: { children: React.ReactNode }) {
  const [pageMap, release] = await Promise.all([getPageMap("/docs"), getLatestRelease()]);
  return (
    <Layout
      pageMap={pageMap}
      navbar={
        <Navbar
          logo={<Image src="/brand/logo-horizontal-light.png" alt="Runnir" width={130} height={49} className="h-8 w-auto lg:h-10" />}
          logoLink="/"
          projectLink={REPO_URL}
        >
          <div className="max-sm:hidden">
            <DownloadButton release={release} location="nav" size="sm" align="right" />
          </div>
        </Navbar>
      }
      footer={<Footer />}
      docsRepositoryBase={SITE_REPO_FILES}
      editLink="Edit this page"
      sidebar={{ defaultMenuCollapseLevel: 1 }}
      darkMode={false}
      feedback={{ content: null }}
      nextThemes={{ defaultTheme: "dark", forcedTheme: "dark" }}
    >
      <SidebarAboveFooter />
      {children}
    </Layout>
  );
}
