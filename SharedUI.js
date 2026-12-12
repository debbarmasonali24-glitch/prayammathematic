/**
 * Shared UI components: Brand Logo, Header, Footer, Modals, Toast, Status Badges
 */
(function () {
  const { useState } = React;
  const html = window.PrayamHtml;

  function BrandLogo({ branding, dark = false }) {
    const showEmblem = branding?.showEmblem !== false && branding?.emblemUrl;
    return html`
      <span className=${"brand " + (dark ? "brand-footer" : "")}>
        ${showEmblem
          ? html`<img
              src=${branding.emblemUrl}
              alt="Prayam Mathematics Classes Emblem"
              className="brand-emblem-img"
            />`
          : html`<div className="brand-logo">P<span>M</span></div>`}
        <div className="brand-text">
          <strong>${branding?.instituteName || "PRAYAM"}</strong>
          <small>${branding?.subtitle || "MATHEMATICS CLASSES"}</small>
        </div>
      </span>
    `;
  }

  function ToastBanner({ toast, onClose }) {
    if (!toast) return null;
    return html`
      <div className=${"toast-banner toast-" + (toast.type || "info")} role="status">
        <span>${toast.message}</span>
        <button type="button" className="toast-close" onClick=${onClose} aria-label="Dismiss notification">
          ×
        </button>
      </div>
    `;
  }

  function StatusBadge({ status }) {
    const map = {
      Pending: "badge-pending",
      "Under Review": "badge-review",
      Approved: "badge-approved",
      Rejected: "badge-rejected",
      active: "badge-approved",
      inactive: "badge-rejected"
    };
    return html`<span className=${"status-badge " + (map[status] || "badge-pending")}>${status}</span>`;
  }

  function VideoModal({ video, onClose }) {
    if (!video) return null;
    const ytId = window.PrayamBackend.extractYoutubeId(video.youtubeUrl);
    const isDriveUrl = String(video.youtubeUrl || "").includes("drive.google.com");
    const driveConverted =
      isDriveUrl && window.PrayamGoogleDrive
        ? window.PrayamGoogleDrive.convertShareUrl(video.youtubeUrl)
        : null;
    const embedSrc = ytId
      ? `https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1`
      : driveConverted?.id
      ? driveConverted.previewEmbedUrl
      : "";

    return html`
      <div className="modal-backdrop" onClick=${onClose}>
        <div className="modal-card modal-video" onClick=${(e) => e.stopPropagation()}>
          <div className="modal-header">
            <div>
              <small className="modal-eyebrow">${video.classLevel} • ${video.topic}</small>
              <h3>${video.title}</h3>
            </div>
            <button type="button" className="modal-close" onClick=${onClose} aria-label="Close video">
              ×
            </button>
          </div>
          <div className="modal-body">
            ${embedSrc
              ? html`<div className="video-embed-wrap">
                  <iframe
                    src=${embedSrc}
                    title=${video.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                </div>`
              : html`<div className="video-placeholder-box">
                  <p>
                    No YouTube or Google Drive video link has been attached to this card yet.
                    Add one in the Teacher Panel or Admin Master Upload Studio.
                  </p>
                </div>`}
            <p className="modal-desc">${video.description}</p>
          </div>
        </div>
      </div>
    `;
  }

  function LightboxModal({ item, onClose }) {
    if (!item) return null;
    return html`
      <div className="modal-backdrop" onClick=${onClose}>
        <div className="modal-card modal-lightbox" onClick=${(e) => e.stopPropagation()}>
          <div className="modal-header">
            <div>
              <small className="modal-eyebrow">${item.category}</small>
              <h3>${item.title}</h3>
            </div>
            <button type="button" className="modal-close" onClick=${onClose} aria-label="Close image">
              ×
            </button>
          </div>
          <div className="modal-body">
            <img src=${item.imageUrl} alt=${item.title} className="lightbox-img" />
            <p className="modal-desc">${item.caption}</p>
          </div>
        </div>
      </div>
    `;
  }

  function SiteHeader({ siteConfig, currentUser, activeRoute, onNavigate, canInstallApp, onInstallApp }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const bar = siteConfig.announcementBar || {};
    const maint = siteConfig.maintenance || {};
    const navItems = (siteConfig.navigation || []).filter((n) => n.visible !== false);

    function handleNav(target, e) {
      if (e) e.preventDefault();
      setMenuOpen(false);
      onNavigate(target);
    }

    const portalLabel = currentUser
      ? currentUser.role === "student"
        ? "Student Portal"
        : currentUser.role === "teacher"
        ? "Teacher Panel"
        : "Admin Dashboard"
      : "Portal Login";

    return html`
      <header className="header-wrapper">
        ${maint.bannerEnabled && !maint.offlineMode
          ? html`<div className="maintenance-bar" role="alert">
              <span className="maint-pill">MAINTENANCE NOTICE</span>
              <p>${maint.bannerText || "Scheduled maintenance notice."}</p>
            </div>`
          : null}

        ${bar.enabled
          ? html`<div className="announcement-bar">
              <p>${bar.text}</p>
              <a href="#admission" onClick=${(e) => handleNav("admission", e)}>
                ${bar.ctaText || "Apply Now →"}
              </a>
            </div>`
          : null}

        <div className=${"site-header " + (menuOpen ? "menu-open" : "")}>
          <div className="container nav-container">
            <a href="#home" className="brand-link" onClick=${(e) => handleNav("home", e)}>
              <${BrandLogo} branding=${siteConfig.branding} />
            </a>

            <nav className="main-nav" aria-label="Primary navigation">
              ${navItems.map(
                (item) => html`
                  <a
                    key=${item.id}
                    href=${"#" + item.target}
                    className=${activeRoute === item.target ? "active" : ""}
                    onClick=${(e) => handleNav(item.target, e)}
                  >
                    ${item.label}
                  </a>
                `
              )}
            </nav>

            <div className="nav-actions">
              ${canInstallApp
                ? html`<button
                    type="button"
                    className="btn btn-gold nav-install-btn"
                    onClick=${onInstallApp}
                    title="Install Prayam Maths App on Desktop or Phone"
                  >
                    Install App ↓
                  </button>`
                : null}
              <a
                href="#status-check"
                className="status-nav-link"
                onClick=${(e) => handleNav("status-check", e)}
              >
                Track Status
              </a>
              <a
                href="#portal"
                className="login-link"
                onClick=${(e) => handleNav("portal", e)}
              >
                ${portalLabel}
              </a>
              <a
                href="#admission"
                className="btn btn-primary nav-cta"
                onClick=${(e) => handleNav("admission", e)}
              >
                Admissions <span>↗</span>
              </a>
            </div>

            <button
              type="button"
              className="menu-toggle"
              aria-label="Toggle navigation menu"
              onClick=${() => setMenuOpen((v) => !v)}
            >
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>
        </div>
      </header>
    `;
  }

  function SiteFooter({ siteConfig, courses, onNavigate }) {
    const contact = siteConfig.contact || {};
    const branding = siteConfig.branding || {};
    const social = contact.social || {};

    return html`
      <footer className="site-footer">
        <div className="container">
          <div className="footer-main">
            <div className="footer-brand">
              <a href="#home" onClick=${(e) => { e.preventDefault(); onNavigate("home"); }}>
                <${BrandLogo} branding=${branding} dark=${true} />
              </a>
              <p>${branding.footerDescription}</p>
              <div className="footer-social">
                ${social.youtube
                  ? html`<a href=${social.youtube} target="_blank" rel="noopener noreferrer">YouTube</a>`
                  : null}
                ${social.facebook
                  ? html`<a href=${social.facebook} target="_blank" rel="noopener noreferrer">Facebook</a>`
                  : null}
                ${social.instagram
                  ? html`<a href=${social.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>`
                  : null}
                ${contact.mapsLink
                  ? html`<a href=${contact.mapsLink} target="_blank" rel="noopener noreferrer">Google Maps ↗</a>`
                  : null}
              </div>
            </div>

            <div className="footer-column">
              <h4>Quick Links</h4>
              <a href="#about" onClick=${(e) => { e.preventDefault(); onNavigate("about"); }}>About Us</a>
              <a href="#achievers" onClick=${(e) => { e.preventDefault(); onNavigate("achievers"); }}>Achievers</a>
              <a href="#achievements" onClick=${(e) => { e.preventDefault(); onNavigate("achievements"); }}>Achievements</a>
              <a href="#videos" onClick=${(e) => { e.preventDefault(); onNavigate("videos"); }}>Video Library</a>
              <a href="#gallery" onClick=${(e) => { e.preventDefault(); onNavigate("gallery"); }}>Gallery</a>
            </div>

            <div className="footer-column">
              <h4>Courses & Portals</h4>
              ${(courses || []).slice(0, 4).map(
                (c) => html`
                  <a
                    key=${c.id}
                    href="#courses"
                    onClick=${(e) => { e.preventDefault(); onNavigate("courses"); }}
                  >
                    ${c.title}
                  </a>
                `
              )}
              <a href="#admission" onClick=${(e) => { e.preventDefault(); onNavigate("admission"); }}>Online Admission</a>
              <a href="#status-check" onClick=${(e) => { e.preventDefault(); onNavigate("status-check"); }}>Check Application Status</a>
              <a href="#portal" onClick=${(e) => { e.preventDefault(); onNavigate("portal"); }}>Student / Staff Portal</a>
            </div>

            <div className="footer-column footer-contact">
              <h4>Contact</h4>
              <p>${contact.addressLine1 || "Ram Nagar 1, Agartala"}</p>
              <p>${contact.addressLine2 || "Tripura, India"}</p>
              <p>${contact.phone}</p>
              <p>${contact.officeHours}</p>
              <a
                href="#contact"
                className="footer-contact-link"
                onClick=${(e) => { e.preventDefault(); onNavigate("contact"); }}
              >
                Contact & Directions →
              </a>
            </div>
          </div>

          <div className="footer-bottom">
            <p>${branding.copyrightText || "© 2027 Prayam Mathematics Classes. All rights reserved."}</p>
            <p>Ram Nagar 1, Agartala, Tripura • Concept-First Mathematics Education</p>
          </div>
        </div>
      </footer>
    `;
  }

  function MobileAppDock({ activeRoute, onNavigate }) {
    const tabs = [
      { id: "home", icon: "⌂", label: "Home" },
      { id: "courses", icon: "∑", label: "Courses" },
      { id: "admission", icon: "✎", label: "Apply" },
      { id: "videos", icon: "▶", label: "Videos" },
      { id: "portal", icon: "⌘", label: "Portal" }
    ];
    return html`
      <nav className="mobile-app-dock" aria-label="App quick navigation">
        ${tabs.map(
          (t) => html`
            <button
              key=${t.id}
              type="button"
              className=${"dock-item " + (activeRoute === t.id ? "active" : "")}
              onClick=${() => onNavigate(t.id)}
            >
              <span className="dock-icon">${t.icon}</span>
              <span className="dock-label">${t.label}</span>
            </button>
          `
        )}
      </nav>
    `;
  }

  window.PrayamSharedUI = {
    BrandLogo,
    ToastBanner,
    StatusBadge,
    VideoModal,
    LightboxModal,
    SiteHeader,
    SiteFooter,
    MobileAppDock
  };
})();
