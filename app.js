/**
 * Prayam Mathematics Classes — Main React Application Entry
 */
(function () {
  const { useState, useEffect, useCallback } = React;
  const html = window.PrayamHtml;

  const {
    SiteHeader,
    SiteFooter,
    ToastBanner,
    VideoModal,
    LightboxModal,
    MobileAppDock
  } = window.PrayamSharedUI;

  const {
    HomePage,
    AboutSection,
    TeacherSpotlight,
    CoursesSection,
    AchieversSection,
    AchievementsSection,
    VideosSection,
    GallerySection,
    ContactSection,
    MaintenanceOfflineScreen
  } = window.PrayamPublicPages;

  const { AdmissionFormSection, StatusCheckerSection } = window.PrayamAdmission;
  const PortalShell = window.PrayamPortalShell;

  const PAGE_ROUTES = new Set([
    "home",
    "about",
    "courses",
    "achievers",
    "achievements",
    "videos",
    "gallery",
    "admission",
    "status-check",
    "contact",
    "portal"
  ]);

  function parseRoute() {
    const hash = (window.location.hash || "").replace(/^#\/?/, "").trim();
    if (hash && PAGE_ROUTES.has(hash)) return hash;
    const initial = window.PRAYAM_INITIAL_ROUTE || "home";
    return PAGE_ROUTES.has(initial) ? initial : "home";
  }

  function applyThemeAndSeo(siteConfig) {
    if (!siteConfig) return;
    const theme = siteConfig.advancedTheme || {};
    const root = document.documentElement;
    if (theme.navy) root.style.setProperty("--navy", theme.navy);
    if (theme.navyLight) root.style.setProperty("--navy-light", theme.navyLight);
    if (theme.navyDeep) root.style.setProperty("--navy-deep", theme.navyDeep);
    if (theme.gold) root.style.setProperty("--gold", theme.gold);
    if (theme.goldLight) root.style.setProperty("--gold-light", theme.goldLight);
    if (theme.headingFont) root.style.setProperty("--font-heading", theme.headingFont);
    if (theme.bodyFont) root.style.setProperty("--font-body", theme.bodyFont);

    const seo = siteConfig.seo || {};
    if (seo.title && (!window.PRAYAM_INITIAL_ROUTE || window.PRAYAM_INITIAL_ROUTE === "home")) {
      document.title = seo.title;
    }
    const setMeta = (selector, attr, val) => {
      if (!val) return;
      let el = document.querySelector(selector);
      if (el) el.setAttribute(attr, val);
    };
    setMeta('meta[name="description"]', "content", seo.description);
    setMeta('meta[name="keywords"]', "content", seo.keywords);
    setMeta('meta[property="og:title"]', "content", seo.ogTitle || seo.title);
    setMeta('meta[property="og:description"]', "content", seo.ogDescription || seo.description);

    if (seo.googleSiteVerification) {
      let gsc = document.querySelector('meta[name="google-site-verification"]');
      if (!gsc) {
        gsc = document.createElement("meta");
        gsc.setAttribute("name", "google-site-verification");
        document.head.appendChild(gsc);
      }
      gsc.setAttribute("content", seo.googleSiteVerification);
    }
  }

  function App() {
    const [data, setData] = useState(() => ({
      mode: "loading",
      ...window.PRAYAM_DEFAULTS
    }));
    const [route, setRoute] = useState(parseRoute);
    const [currentUser, setCurrentUser] = useState(null);
    const [preselectedCourse, setPreselectedCourse] = useState("");
    const [activeVideo, setActiveVideo] = useState(null);
    const [activeGallery, setActiveGallery] = useState(null);
    const [toast, setToast] = useState(null);
    const [installPromptEvent, setInstallPromptEvent] = useState(null);

    const showToast = useCallback((message, type = "info") => {
      setToast({ message, type, id: Date.now() });
      setTimeout(() => {
        setToast((curr) => (curr && curr.message === message ? null : curr));
      }, 4500);
    }, []);

    const refreshPublicData = useCallback(async () => {
      const fresh = await window.PrayamBackend.getBootstrapData();
      setData(fresh);
      applyThemeAndSeo(fresh.siteConfig);
    }, []);

    useEffect(() => {
      refreshPublicData();
      const unsubPublic = window.PrayamBackend.subscribePublicData((fresh) => {
        setData(fresh);
        applyThemeAndSeo(fresh.siteConfig);
      });
      const unsub = window.PrayamBackend.onAuthChange((user) => {
        setCurrentUser(user);
      });
      const onHash = () => setRoute(parseRoute());
      const onInstallPrompt = (e) => {
        e.preventDefault();
        setInstallPromptEvent(e);
      };
      window.addEventListener("hashchange", onHash);
      window.addEventListener("beforeinstallprompt", onInstallPrompt);

      if ("serviceWorker" in navigator && window.location.protocol.startsWith("http")) {
        navigator.serviceWorker.register("./sw.js").catch(() => {});
      }

      return () => {
        unsubPublic && unsubPublic();
        unsub && unsub();
        window.removeEventListener("hashchange", onHash);
        window.removeEventListener("beforeinstallprompt", onInstallPrompt);
      };
    }, [refreshPublicData]);

    async function handleInstallApp() {
      if (!installPromptEvent) return;
      installPromptEvent.prompt();
      const choice = await installPromptEvent.userChoice.catch(() => null);
      if (choice && choice.outcome === "accepted") {
        showToast("Installing Prayam Mathematics Classes App...", "success");
      }
      setInstallPromptEvent(null);
    }

    function navigate(target) {
      const next = PAGE_ROUTES.has(target) ? target : "home";
      window.location.hash = "#" + next;
      setRoute(next);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function handleApplyCourse(courseTitle) {
      setPreselectedCourse(courseTitle);
      navigate("admission");
    }

    function handlePreviewPatch(sectionKey, nextValue) {
      setData((prev) => {
        const updated = {
          ...prev,
          siteConfig: {
            ...prev.siteConfig,
            [sectionKey]: nextValue
          }
        };
        applyThemeAndSeo(updated.siteConfig);
        return updated;
      });
    }

    async function handleLogout() {
      await window.PrayamBackend.logout();
      setCurrentUser(null);
      showToast("Signed out safely.", "info");
      navigate("home");
    }

    const isAdminUser =
      currentUser && (currentUser.role === "admin" || currentUser.role === "advanced_admin");
    const isAdminEntryPage =
      window.PRAYAM_PORTAL_HINT === "Admin Dashboard" ||
      window.PRAYAM_PORTAL_HINT === "Advanced Admin Panel";
    const isOfflineMode = Boolean(data.siteConfig?.maintenance?.offlineMode);
    const isOfflineLocked = isOfflineMode && !isAdminUser && !isAdminEntryPage;
    const isHmsView = (route === "portal" && isAdminUser) || isAdminEntryPage;
    const hidePublicChrome = isHmsView;

    return html`
      <div className="app-shell">
        <div className=${isOfflineLocked ? "site-offline-blur" : ""} aria-hidden=${isOfflineLocked ? "true" : undefined}>
          ${!hidePublicChrome
            ? html`<${SiteHeader}
                siteConfig=${data.siteConfig}
                currentUser=${currentUser}
                activeRoute=${route}
                onNavigate=${navigate}
                canInstallApp=${Boolean(installPromptEvent)}
                onInstallApp=${handleInstallApp}
              />`
            : null}

          <main>
            ${route === "portal" && !isOfflineLocked
              ? html`<${PortalShell}
                  currentUser=${currentUser}
                  data=${data}
                  onLoginSuccess=${(user) => setCurrentUser(user)}
                  onLogout=${handleLogout}
                  onRefreshPublic=${refreshPublicData}
                  onPreviewPatch=${handlePreviewPatch}
                  onPlayVideo=${setActiveVideo}
                  onToast=${showToast}
                  onNavigate=${navigate}
                />`
              : html`<div>
                  ${route === "home" || isOfflineLocked
                    ? html`<${HomePage}
                        data=${data}
                        preselectedCourse=${preselectedCourse}
                        onApplyCourse=${handleApplyCourse}
                        onNavigate=${navigate}
                        onPlayVideo=${setActiveVideo}
                        onOpenGallery=${setActiveGallery}
                        onToast=${showToast}
                      />`
                    : null}

                  ${!isOfflineLocked && route === "about"
                    ? html`<div>
                        <${AboutSection} siteConfig=${data.siteConfig} expanded=${true} />
                        <${TeacherSpotlight} siteConfig=${data.siteConfig} onNavigate=${navigate} />
                      </div>`
                    : null}

                  ${!isOfflineLocked && route === "courses"
                    ? html`<${CoursesSection}
                        courses=${data.courses}
                        expanded=${true}
                        onApplyCourse=${handleApplyCourse}
                        onNavigate=${navigate}
                      />`
                    : null}

                  ${!isOfflineLocked && route === "achievers"
                    ? html`<${AchieversSection} achievers=${data.achievers} expanded=${true} />`
                    : null}

                  ${!isOfflineLocked && route === "achievements"
                    ? html`<${AchievementsSection} achievements=${data.achievements} expanded=${true} />`
                    : null}

                  ${!isOfflineLocked && route === "videos"
                    ? html`<${VideosSection}
                        videos=${data.videos}
                        expanded=${true}
                        onPlayVideo=${setActiveVideo}
                      />`
                    : null}

                  ${!isOfflineLocked && route === "gallery"
                    ? html`<${GallerySection}
                        gallery=${data.gallery}
                        expanded=${true}
                        onOpenItem=${setActiveGallery}
                      />`
                    : null}

                  ${!isOfflineLocked && route === "admission"
                    ? html`<div>
                        <${AdmissionFormSection}
                          courses=${data.courses}
                          contact=${data.siteConfig?.contact}
                          preselectedCourse=${preselectedCourse}
                          onToast=${showToast}
                        />
                        <${StatusCheckerSection} />
                      </div>`
                    : null}

                  ${!isOfflineLocked && route === "status-check" ? html`<${StatusCheckerSection} />` : null}

                  ${!isOfflineLocked && route === "contact"
                    ? html`<${ContactSection} siteConfig=${data.siteConfig} onToast=${showToast} />`
                    : null}
                </div>`}
          </main>

          ${!hidePublicChrome
            ? html`<${SiteFooter}
                siteConfig=${data.siteConfig}
                courses=${data.courses}
                onNavigate=${navigate}
              />`
            : null}

          ${!hidePublicChrome
            ? html`<${MobileAppDock} activeRoute=${route} onNavigate=${navigate} />`
            : null}
        </div>

        ${isOfflineLocked ? html`<${MaintenanceOfflineScreen} siteConfig=${data.siteConfig} />` : null}

        <${VideoModal} video=${activeVideo} onClose=${() => setActiveVideo(null)} />
        <${LightboxModal} item=${activeGallery} onClose=${() => setActiveGallery(null)} />
        <${ToastBanner} toast=${toast} onClose=${() => setToast(null)} />
      </div>
    `;
  }

  const rootEl = document.getElementById("root");
  if (rootEl) {
    ReactDOM.createRoot(rootEl).render(html`<${App} />`);
  }
})();
