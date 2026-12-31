import { Suspense, lazy } from 'react'
import HomePage from './pages/HomePage'

/* Routes as data, not JSX.
 *
 * vite-react-ssg needs the route table at build time so it can walk it, render
 * each path in Node and write real HTML to disk. A <Routes> tree only exists
 * once React is running in a browser, which is exactly the problem this file
 * solves: the site was shipping 67 characters of text to Google — no content,
 * no <h1>, nothing to rank.
 *
 * The homepage is imported eagerly; it is the only route most visitors see, and
 * lazy-loading it would keep it out of the prerendered output for no gain.
 */
const StudiosPage = lazy(() => import('./pages/StudiosPage'))
const TrainerizeAlternative = lazy(() => import('./pages/TrainerizeAlternative'))
const CoachPage = lazy(() => import('./pages/CoachPage'))
const PricingPage = lazy(() => import('./pages/PricingPage'))
const NutritionPage = lazy(() => import('./pages/features/NutritionPage'))
const VideoReviewPage = lazy(() => import('./pages/features/VideoReviewPage'))
const PaymentsPage = lazy(() => import('./pages/features/PaymentsPage'))
const AssistantPage = lazy(() => import('./pages/features/AssistantPage'))
const MindbodyAlternative = lazy(() => import('./pages/compare/MindbodyAlternative'))
const EverfitAlternative = lazy(() => import('./pages/compare/EverfitAlternative'))
const TruecoachAlternative = lazy(() => import('./pages/compare/TruecoachAlternative'))
const OnlineCoachingPage = lazy(() => import('./pages/OnlineCoachingPage'))
const AboutPage = lazy(() => import('./pages/AboutPage'))
const ContactPage = lazy(() => import('./pages/ContactPage'))
const FaqPage = lazy(() => import('./pages/FaqPage'))
const BlogIndex = lazy(() => import('./pages/blog/BlogIndex'))
const BlogPost = lazy(() => import('./pages/blog/BlogPost'))
const NotFound = lazy(() => import('./pages/NotFound'))
const LegalLayout = lazy(() => import('./layouts/LegalLayout'))
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'))
const TermsOfService = lazy(() => import('./pages/TermsOfService'))
const Impressum = lazy(() => import('./pages/Impressum'))
const Goodbye = lazy(() => import('./pages/Goodbye'))
const GrowthPitch = lazy(() => import('./pages/GrowthPitch'))
const SchweizPage = lazy(() => import('./pages/SchweizPage'))
const UmzugPage = lazy(() => import('./pages/UmzugPage'))
const FussballPage = lazy(() => import('./pages/FussballPage'))
const EishockeyPage = lazy(() => import('./pages/EishockeyPage'))
const HockeySurGlacePage = lazy(() => import('./pages/HockeySurGlacePage'))
const HockeySuGhiaccioPage = lazy(() => import('./pages/HockeySuGhiaccioPage'))
const IceHockeyPage = lazy(() => import('./pages/IceHockeyPage'))
const GroupPage = lazy(() => import('./pages/GroupPage'))
const CrossfitPage = lazy(() => import('./pages/CrossfitPage'))
const TeamPresentation = lazy(() => import('./pages/TeamPresentation'))
const DeckPresentation = lazy(() => import('./pages/DeckPresentation'))
const BusinessCasePage = lazy(() => import('./pages/BusinessCasePage'))
const BestellenPage = lazy(() => import('./pages/BestellenPage'))
const NdaPage = lazy(() => import('./pages/NdaPage'))
const UnterlagenPage = lazy(() => import('./pages/UnterlagenPage'))
const PrognosePage = lazy(() => import('./pages/PrognosePage'))
const AnnagassePage = lazy(() => import('./pages/AnnagassePage'))
const AuthCallback = lazy(() => import('./pages/AuthCallback'))
const StripeTitanSuccess = lazy(() => import('./pages/StripeTitanSuccess'))

const wrap = (node) => (
  <Suspense fallback={<div className="min-h-screen bg-paper" />}>{node}</Suspense>
)

export const routes = [
  { path: '/', element: <HomePage /> },
  { path: '/de', element: <HomePage lang="de" /> },
  { path: '/fr', element: <HomePage lang="fr" /> },
  { path: '/it', element: <HomePage lang="it" /> },

  /* The studio door. Lazy because a coach arriving on the homepage never needs
     it, but prerendered like the homepage — it has to rank on its own. */
  { path: '/studios', element: wrap(<StudiosPage />) },

  /* The coach product, the homepage until 2026-10-04. Prerendered with its
     own title, h1 and FAQ so its search traffic carries on. */
  { path: '/coach', element: wrap(<CoachPage />) },
  /* /enterprise is the homepage now (2026-10-04); the host answers it with a
     301 (render.yaml), this catches a stale in-app link. */
  { path: '/enterprise', element: <HomePage legacy /> },

  /* The whole price ladder on this domain, so the pricing query has a page a
     crawler can read. The app's own pricing page is behind the login domain. */
  { path: '/pricing', element: wrap(<PricingPage />) },

  /* One page per feature a coach searches for on its own. Same shape
     (components/site/FeaturePage), different data. */
  { path: '/nutrition', element: wrap(<NutritionPage />) },
  { path: '/video-review', element: wrap(<VideoReviewPage />) },
  { path: '/payments', element: wrap(<PaymentsPage />) },
  { path: '/sales-assistant', element: wrap(<AssistantPage />) },

  /* Answers the highest-intent query in the category. Prerendered — an AI
     answer can only quote numbers it can read in the first response. */
  { path: '/trainerize-alternative', element: wrap(<TrainerizeAlternative />) },

  /* SEO package pages (2026-10-08, from Caitlin's Stage 1 page plan): the
     coach front door, three more switching pages, and the trust pages. */
  { path: '/online-coaching-software', element: wrap(<OnlineCoachingPage />) },
  { path: '/mindbody-alternative', element: wrap(<MindbodyAlternative />) },
  { path: '/everfit-alternative', element: wrap(<EverfitAlternative />) },
  { path: '/truecoach-alternative', element: wrap(<TruecoachAlternative />) },
  { path: '/about', element: wrap(<AboutPage />) },
  { path: '/contact', element: wrap(<ContactPage />) },
  { path: '/faq', element: wrap(<FaqPage />) },

  /* The blog (2026-10-08). Posts come from src/content/blog/posts.js; only
     live ones are prerendered (vite.config.js) and listed in the sitemap
     (scripts/postbuild-blog.mjs). An unknown slug renders the 404 page. */
  { path: '/blog', element: wrap(<BlogIndex />) },
  { path: '/blog/:slug', element: wrap(<BlogPost />) },

  { path: '/growth', element: wrap(<GrowthPitch />) },
  /* The gym product for Swiss studios, German, CHF (public since 2026-10-16).
     /club is the same page as Anas shares it: one extra sentence, noindex,
     canonical to /de/. */
  { path: '/schweiz', element: <HomePage lang="de" legacy /> },
  { path: '/club', element: wrap(<SchweizPage club />) },
  /* The move to Prometheus as a service, German, public (2026-12-12). */
  { path: '/umzug', element: wrap(<UmzugPage />) },
  /* The team product per sport, German, public (2026-10-22), one layout
     (components/site/TeamSportPage). The meeting version is
     /praesentation-team/. */
  { path: '/fussball', element: wrap(<FussballPage />) },
  { path: '/eishockey', element: wrap(<EishockeyPage />) },
  /* /eishockey/ in French, Italian and English (2026-11-18), same layout. */
  { path: '/hockey-sur-glace', element: wrap(<HockeySurGlacePage />) },
  { path: '/hockey-su-ghiaccio', element: wrap(<HockeySuGhiaccioPage />) },
  { path: '/ice-hockey', element: wrap(<IceHockeyPage />) },
  /* Studio Light for CrossFit boxes in Asia, English, USD (2026-10-26). Unlinked,
     noindex, Disallow in robots.txt, not in the sitemap. */
  { path: '/crossfit', element: wrap(<CrossfitPage />) },
  /* Group training and workshops, German, CHF (2026-12-31): the walk-through for a
     call, then sent as a link. Unlinked, noindex, not in the sitemap. */
  { path: '/group', element: wrap(<GroupPage />) },
  /* The team-sport presentation (2026-10-16). Unlinked, noindex, Disallow in
     robots.txt, not in the sitemap. Prerendered so the host serves it as a
     file; the club's name comes from ?fuer= in the browser only. */
  { path: '/praesentation-team', element: wrap(<TeamPresentation />) },
  /* Encrypted decks for one meeting (2026-11-05), ?d=<slug>, public/decks/.
     Unlinked, noindex, Disallow in robots.txt, not in the sitemap. */
  { path: '/praesentation', element: wrap(<DeckPresentation />) },
  /* Balboa's deck without a code (owner, 2026-11-12). Same rules otherwise. */
  { path: '/balboa', element: wrap(<DeckPresentation slug="balboa" />) },
  /* SPORTORT's deck behind an access code, with live links (owner, 2026-12-04). */
  { path: '/sportort', element: wrap(<DeckPresentation slug="sportort" />) },
  /* Zone 4 Performance's deck behind an access code (owner, 2026-12-07). Since
     2026-12-11 the answer to their requirements list, with their own studio
     photo (from z4p.ch) behind the code field and du-form. */
  { path: '/z4p', element: wrap(<DeckPresentation slug="z4p" backdrop={['/login/z4p-gym.jpg']} hint="Du hast den Code von Daniele erhalten." />) },
  /* The business case for advisors, sent as a link. noindex, Disallow. */
  { path: '/business-case', element: wrap(<BusinessCasePage />) },
  /* The order form for gyms (2026-10-25). Same rules: unlinked, noindex,
     Disallow in robots.txt, not in the sitemap; the link goes out after a
     conversation. ?tarif= is read in the browser only. */
  { path: '/bestellen', element: wrap(<BestellenPage />) },
  { path: '/nda', element: wrap(<NdaPage />) },
  { path: '/unterlagen', element: wrap(<UnterlagenPage />) },
  /* Five-year forecast for a gym takeover, a tool for the owner and the
     investors (2026-12-06). Access code, noindex, Disallow, unlinked. */
  { path: '/prognose', element: wrap(<PrognosePage />) },
  /* Usage concept for the landlord's agent, St. Annagasse 9 (2026-12-07).
     Unlinked, noindex, Disallow in robots.txt, not in the sitemap. */
  { path: '/annagasse', element: wrap(<AnnagassePage />) },

  /* NOT prerendered — see PRERENDERED_PATHS and vite.config.js.
   *
   * Both read window.location during render to pick the value out of the URL
   * fragment, which has no meaning in Node and would crash the build. They are
   * also pure runtime redirects: an OAuth return and a Stripe return. There is
   * nothing here a crawler should index. */
  { path: '/auth/callback', element: wrap(<AuthCallback />) },
  { path: '/stripe/success', element: wrap(<StripeTitanSuccess />) },

  {
    element: wrap(<LegalLayout />),
    children: [
      { path: '/privacy', element: wrap(<PrivacyPolicy />) },
      { path: '/terms', element: wrap(<TermsOfService />) },
      { path: '/impressum', element: wrap(<Impressum />) },
      { path: '/goodbye', element: wrap(<Goodbye />) },
    ],
  },

  /* Prerendered at /404 and copied to dist/404.html, which the host serves —
     with a real 404 status — for anything that matches no file. The wildcard
     catches the same case client-side, after a wrong in-app link. */
  { path: '/404', element: wrap(<NotFound />) },
  { path: '*', element: wrap(<NotFound />) },
]
