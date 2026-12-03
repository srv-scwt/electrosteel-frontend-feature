import { Bebas_Neue, Montserrat, Poppins } from "next/font/google";
import "./globals.css";
import CookieConsent from "@/components/common/CookieConsent";
import Footer from "@/components/common/footer/Footer";
import Header from "@/components/common/header";
import RouteProgressBar from "@/components/common/RouteProgressBar";
import Script from "next/script";
import { buildMetadata, SITE_URL } from "@/utils/seo";

const GA_MEASUREMENT_ID = "G-XWV3KZGKH5";
const GOOGLE_SITE_VERIFICATION = "bi3Eb-nIxQc77-9DTP9gA71G8uV3OiPV0hSWRFHSiFM";

const bebasNeue = Bebas_Neue({
  subsets: ["latin"],
  weight: "400", 
  variable: "--font-bebas-neue",
});

// comment

// Montserrat is a variable font: omitting `weight` loads one file that covers
// 100–900, instead of nine separate files preloaded on every page.
const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
});

// Poppins is only used for a few small labels (weights 400/500/600), so it
// isn't preloaded on every route.
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-poppins",
  preload: false,
});

// Safety net for pages that render without CSS. The CDN in front of the site
// does not cache /_next/static, so every first-time visitor fetches CSS from
// the Node server; if that request fails (server restarting, a deploy in
// progress, a dropped connection) the page shows unstyled HTML. Browsers then
// cache CSS for a year, which is why it only ever hits first-time visits.
// This detects a failed Next.js stylesheet and reloads once. The
// sessionStorage guard allows at most one automatic reload per 30 seconds,
// so it can never loop.
const cssRecoveryScript = `
(function () {
  var KEY = "css-recovery-at";
  function isNextCss(el) {
    return el && el.tagName === "LINK" && /stylesheet/i.test(el.rel) &&
      (el.getAttribute("href") || "").indexOf("/_next/static/") !== -1;
  }
  function recover() {
    try {
      var last = Number(sessionStorage.getItem(KEY) || 0);
      if (Date.now() - last < 30000) return;
      sessionStorage.setItem(KEY, String(Date.now()));
    } catch (e) { return; }
    setTimeout(function () { location.reload(); }, 1000);
  }
  document.addEventListener("error", function (e) {
    if (isNextCss(e.target)) recover();
  }, true);
  window.addEventListener("load", function () {
    var links = document.querySelectorAll('link[rel="stylesheet"]');
    for (var i = 0; i < links.length; i++) {
      if (isNextCss(links[i]) && !links[i].sheet) { recover(); return; }
    }
  });
})();
`;

export const metadata = {
  ...buildMetadata({ currentURL: SITE_URL }),
  // Renders <meta name="google-site-verification" content="..." /> for Search Console.
  verification: {
    google: GOOGLE_SITE_VERIFICATION,
  },
};
// comment2212
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <script
          id="css-recovery"
          dangerouslySetInnerHTML={{ __html: cssRecoveryScript }}
        />
      </head>
      <body className={`${bebasNeue.variable} ${montserrat.variable} ${poppins.variable} antialiased`}>
        {/* Google Analytics (gtag.js). afterInteractive keeps it out of the
            critical path while still loading on every route. */}
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
          `}
        </Script>

        <RouteProgressBar />
        <Header/>
        {children}
        <Footer />
        <CookieConsent />
      </body>
    </html>
  );
}
