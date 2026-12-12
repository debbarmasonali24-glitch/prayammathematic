/**
 * Advanced Admin Panel — Classic Hospital Management System (HMS) Executive Console
 * Strictly restricted to role === 'advanced_admin'.
 */
(function () {
  const { useState, useEffect } = React;
  const html = window.PrayamHtml;
  const { StatusBadge } = window.PrayamSharedUI;

  function AdvancedAdminPanel({
    currentUser,
    data,
    onRefreshPublic,
    onPreviewPatch,
    onToast,
    onNavigate,
    onLogout
  }) {
    if (currentUser?.role !== "advanced_admin") {
      return html`
        <div className="alert-error">
          Access Denied: Only Advanced Administrators can access system-level layout, RBAC, and analytics controls.
        </div>
      `;
    }

    const [tab, setTab] = useState("analytics");
    const [theme, setTheme] = useState(data.siteConfig?.advancedTheme || {});
    const [navigation, setNavigation] = useState(data.siteConfig?.navigation || []);
    const [maintenance, setMaintenance] = useState(data.siteConfig?.maintenance || {});
    const [users, setUsers] = useState([]);
    const [admissions, setAdmissions] = useState([]);
    const [students, setStudents] = useState([]);
    const [logs, setLogs] = useState([]);
    const [newStaff, setNewStaff] = useState({
      fullName: "",
      email: "",
      password: "",
      role: "admin",
      permissions: {
        manageAdmissions: true,
        manageStudents: true,
        manageMaterials: true,
        manageTests: true,
        manageContent: true,
        manageSettings: false
      }
    });

    async function loadSystemData() {
      try {
        const [u, adm, stu, l] = await Promise.all([
          window.PrayamBackend.listUsers(),
          window.PrayamBackend.listAdmissions(),
          window.PrayamBackend.listStudents(),
          window.PrayamBackend.listActivityLogs()
        ]);
        setUsers(u);
        setAdmissions(adm);
        setStudents(stu);
        setLogs(l);
      } catch (err) {
        onToast && onToast(err.message || "Failed to load advanced analytics.", "error");
      }
    }

    useEffect(() => {
      loadSystemData();
    }, []);

    useEffect(() => {
      setTheme(data.siteConfig?.advancedTheme || {});
      setNavigation(data.siteConfig?.navigation || []);
      setMaintenance(data.siteConfig?.maintenance || {});
    }, [data.siteConfig]);

    function updateTheme(patch) {
      const next = { ...theme, ...patch };
      setTheme(next);
      onPreviewPatch && onPreviewPatch("advancedTheme", next);
    }

    async function saveTheme() {
      await window.PrayamBackend.saveSiteConfig("advancedTheme", theme, currentUser);
      onToast && onToast("Advanced layout, styling & promo settings saved!", "success");
      onRefreshPublic && onRefreshPublic();
    }

    async function saveNav() {
      await window.PrayamBackend.saveSiteConfig("navigation", navigation, currentUser);
      onToast && onToast("Navigation menu updated!", "success");
      onRefreshPublic && onRefreshPublic();
    }

    const stats = {
      totalAdmissions: admissions.length,
      pending: admissions.filter((a) => a.status === "Pending").length,
      review: admissions.filter((a) => a.status === "Under Review").length,
      approved: admissions.filter((a) => a.status === "Approved").length,
      rejected: admissions.filter((a) => a.status === "Rejected").length,
      activeStudents: students.filter((s) => s.status === "active").length,
      staffCount: users.filter((u) => ["teacher", "admin", "advanced_admin"].includes(u.role)).length
    };

    const vis = theme.sectionVisibility || {};
    const promo = theme.promoBanner || {};
    const branding = data.siteConfig?.branding || {};

    const navGroups = [
      {
        heading: "EXECUTIVE ANALYTICS",
        items: [
          { id: "analytics", code: "01", label: "Stats & Audit Log" },
          { id: "rbac", code: "02", label: "Staff & Permissions" }
        ]
      },
      {
        heading: "LAYOUT & ARCHITECTURE",
        items: [
          { id: "sections-promo", code: "03", label: "Sections & Banners" },
          { id: "styling", code: "04", label: "Colours & Typography" },
          { id: "navigation", code: "05", label: "Navigation Menu" }
        ]
      },
      {
        heading: "ADMINISTRATION HMS",
        items: [{ id: "full-admin", code: "06", label: "CMS, UPI & Maintenance" }]
      }
    ];

    return html`
      <div className="hms-shell">
        <aside className="hms-sidebar hms-sidebar-exec">
          <div className="hms-sidebar-brand">
            <img
              src=${branding.emblemUrl || "Prayam Classes Archer Emblem.png"}
              alt="Prayam Emblem"
              className="hms-brand-logo"
            />
            <div>
              <strong>PRAYAM EXEC</strong>
              <small>ADVANCED ADMIN HMS</small>
            </div>
          </div>

          <div className="hms-sidebar-status">
            <span className=${"hms-dot " + (maintenance.offlineMode ? "dot-red" : "dot-green")}></span>
            <span>${maintenance.offlineMode ? "SITE OFFLINE" : "SERVER ONLINE"}</span>
          </div>

          <nav className="hms-nav">
            ${navGroups.map(
              (group) => html`
                <div key=${group.heading} className="hms-nav-group">
                  <div className="hms-nav-heading">${group.heading}</div>
                  ${group.items.map(
                    (item) => html`
                      <button
                        key=${item.id}
                        type="button"
                        className=${"hms-nav-item " + (tab === item.id ? "active" : "")}
                        onClick=${() => setTab(item.id)}
                      >
                        <span className="hms-nav-code">${item.code}</span>
                        <span className="hms-nav-label">${item.label}</span>
                      </button>
                    `
                  )}
                </div>
              `
            )}
          </nav>
        </aside>

        <div className="hms-main">
          <div className="hms-topbar">
            <div>
              <div className="hms-breadcrumb">
                PRAYAM INSTITUTE ERP / ADVANCED ADMIN / <span>${tab.toUpperCase()}</span>
              </div>
              <strong>${currentUser.fullName || currentUser.email}</strong>
              <small>
                • Super Role: ${currentUser.role} • ${window.PrayamBackend.isLiveFirebase() ? "Cloud Firestore" : "Local Storage"}
              </small>
            </div>
            <div className="inline-actions">
              <button type="button" className="hms-btn hms-btn-outline" onClick=${() => onNavigate && onNavigate("home")}>
                View Public Site
              </button>
              <button type="button" className="hms-btn hms-btn-danger" onClick=${onLogout}>
                Sign Out
              </button>
            </div>
          </div>

          <div className="hms-workspace">
            ${tab === "analytics"
              ? html`<div className="hms-stack">
                  <div className="hms-kpi-grid">
                    <div className="hms-kpi-card kpi-navy">
                      <small>TOTAL APPLICATIONS</small>
                      <strong>${stats.totalAdmissions}</strong>
                      <span>${stats.pending} Pending • ${stats.review} Review</span>
                    </div>
                    <div className="hms-kpi-card kpi-teal">
                      <small>APPROVED / REJECTED</small>
                      <strong>${stats.approved} / ${stats.rejected}</strong>
                      <span>Manual Verification</span>
                    </div>
                    <div className="hms-kpi-card kpi-amber">
                      <small>ACTIVE STUDENTS</small>
                      <strong>${stats.activeStudents}</strong>
                      <span>Portal Enrolled</span>
                    </div>
                    <div className="hms-kpi-card kpi-slate">
                      <small>STAFF & ADMINS</small>
                      <strong>${stats.staffCount}</strong>
                      <span>RBAC Controlled</span>
                    </div>
                  </div>

                  <fieldset className="hms-fieldset">
                    <legend>Firebase Content Sync & System Audit Log</legend>
                    <div className="panel-card-header" style=${{ marginBottom: "12px" }}>
                      <small>All website updates, admissions, and UPI changes are logged chronologically.</small>
                      <button
                        type="button"
                        className="hms-btn hms-btn-teal"
                        onClick=${async () => {
                          try {
                            await window.PrayamBackend.seedDefaultsToFirestore(currentUser);
                            onToast && onToast("Default content synced to database!", "success");
                            onRefreshPublic && onRefreshPublic();
                            loadSystemData();
                          } catch (err) {
                            onToast && onToast(err.message || "Failed to sync defaults.", "error");
                          }
                        }}
                      >
                        Sync Default Content to Firestore
                      </button>
                    </div>
                    <div className="hms-table-wrap">
                      <table className="hms-table">
                        <thead>
                          <tr>
                            <th>Timestamp</th>
                            <th>Operator</th>
                            <th>Role</th>
                            <th>Action</th>
                            <th>Details</th>
                          </tr>
                        </thead>
                        <tbody>
                          ${logs.slice(0, 30).map(
                            (l) => html`
                              <tr key=${l.id}>
                                <td className="hms-mono">${(l.timestamp || "").replace("T", " ").slice(0, 19)}</td>
                                <td>${l.actorName}</td>
                                <td><span className="badge-gold">${l.actorRole}</span></td>
                                <td><strong>${l.action}</strong></td>
                                <td>${l.details}</td>
                              </tr>
                            `
                          )}
                        </tbody>
                      </table>
                    </div>
                  </fieldset>
                </div>`
              : null}

            ${tab === "sections-promo"
              ? html`<div className="hms-stack">
                  <fieldset className="hms-fieldset">
                    <legend>Homepage Section Visibility Matrix</legend>
                    <div className="checkbox-grid">
                      ${Object.keys(vis).map(
                        (key) => html`
                          <label key=${key} className="checkbox-pill">
                            <input
                              type="checkbox"
                              checked=${vis[key] !== false}
                              onChange=${(e) =>
                                updateTheme({
                                  sectionVisibility: { ...vis, [key]: e.target.checked }
                                })
                              }
                            />
                            <span>Show "${key}"</span>
                          </label>
                        `
                      )}
                    </div>
                  </fieldset>

                  <fieldset className="hms-fieldset">
                    <legend>Hero Promotional Banner</legend>
                    <label className="hms-check-label" style=${{ marginBottom: "14px" }}>
                      <input
                        type="checkbox"
                        checked=${Boolean(promo.enabled)}
                        onChange=${(e) =>
                          updateTheme({ promoBanner: { ...promo, enabled: e.target.checked } })
                        }
                      />
                      <span>Enable Hero Promotional Banner</span>
                    </label>
                    <div className="hms-form-grid">
                      <div className="form-group">
                        <label>Badge Label</label>
                        <input
                          type="text"
                          value=${promo.badge || ""}
                          onInput=${(e) => updateTheme({ promoBanner: { ...promo, badge: e.target.value } })}
                        />
                      </div>
                      <div className="form-group">
                        <label>Banner Title</label>
                        <input
                          type="text"
                          value=${promo.title || ""}
                          onInput=${(e) => updateTheme({ promoBanner: { ...promo, title: e.target.value } })}
                        />
                      </div>
                    </div>
                    <div className="hms-form-grid">
                      <div className="form-group">
                        <label>Subtitle</label>
                        <input
                          type="text"
                          value=${promo.subtitle || ""}
                          onInput=${(e) => updateTheme({ promoBanner: { ...promo, subtitle: e.target.value } })}
                        />
                      </div>
                      <div className="form-group">
                        <label>CTA Label</label>
                        <input
                          type="text"
                          value=${promo.ctaLabel || ""}
                          onInput=${(e) => updateTheme({ promoBanner: { ...promo, ctaLabel: e.target.value } })}
                        />
                      </div>
                    </div>
                    <button type="button" className="hms-btn hms-btn-primary" onClick=${saveTheme}>
                      Save Section & Banner Settings
                    </button>
                  </fieldset>
                </div>`
              : null}

            ${tab === "styling"
              ? html`<fieldset className="hms-fieldset">
                  <legend>Global Colours, Typography & Hero Layout</legend>
                  <div className="hms-form-grid">
                    <div className="form-group">
                      <label>Primary Navy</label>
                      <input type="color" value=${theme.navy || "#071a35"} onInput=${(e) => updateTheme({ navy: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Deep Navy</label>
                      <input type="color" value=${theme.navyDeep || "#041126"} onInput=${(e) => updateTheme({ navyDeep: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Golden Yellow Accent</label>
                      <input type="color" value=${theme.gold || "#d6ad55"} onInput=${(e) => updateTheme({ gold: e.target.value })} />
                    </div>
                  </div>
                  <div className="hms-form-grid">
                    <div className="form-group">
                      <label>Heading Typography</label>
                      <select
                        value=${theme.headingFont || '"Playfair Display", Georgia, serif'}
                        onChange=${(e) => updateTheme({ headingFont: e.target.value })}
                      >
                        <option value='"Playfair Display", Georgia, serif'>Playfair Display (Academic Serif)</option>
                        <option value='"DM Sans", Arial, sans-serif'>DM Sans (Modern Geometric)</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Body Typography</label>
                      <select
                        value=${theme.bodyFont || '"DM Sans", Arial, sans-serif'}
                        onChange=${(e) => updateTheme({ bodyFont: e.target.value })}
                      >
                        <option value='"DM Sans", Arial, sans-serif'>DM Sans</option>
                        <option value='system-ui, -apple-system, sans-serif'>System UI</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Hero Layout Mode</label>
                      <select
                        value=${theme.heroVariant || "split"}
                        onChange=${(e) => updateTheme({ heroVariant: e.target.value })}
                      >
                        <option value="split">Split Two-Column</option>
                        <option value="centered">Centered Stack</option>
                      </select>
                    </div>
                  </div>
                  <button type="button" className="hms-btn hms-btn-primary" onClick=${saveTheme}>
                    Apply & Persist Theme Settings
                  </button>
                </fieldset>`
              : null}

            ${tab === "navigation"
              ? html`<fieldset className="hms-fieldset">
                  <legend>Header Navigation Menu Manager</legend>
                  <div className="resource-list">
                    ${navigation.map(
                      (item, idx) => html`
                        <div key=${item.id} className="resource-row">
                          <div className="inline-actions" style=${{ flex: 1 }}>
                            <input
                              type="text"
                              value=${item.label}
                              onInput=${(e) => {
                                const copy = [...navigation];
                                copy[idx] = { ...item, label: e.target.value };
                                setNavigation(copy);
                              }}
                              style=${{ maxWidth: "220px" }}
                            />
                            <small>Route: #${item.target}</small>
                          </div>
                          <label className="checkbox-pill">
                            <input
                              type="checkbox"
                              checked=${item.visible !== false}
                              onChange=${(e) => {
                                const copy = [...navigation];
                                copy[idx] = { ...item, visible: e.target.checked };
                                setNavigation(copy);
                              }}
                            />
                            <span>Visible</span>
                          </label>
                        </div>
                      `
                    )}
                  </div>
                  <button type="button" className="hms-btn hms-btn-primary" style=${{ marginTop: "16px" }} onClick=${saveNav}>
                    Save Navigation Menu
                  </button>
                </fieldset>`
              : null}

            ${tab === "rbac"
              ? html`<div className="hms-stack">
                  <fieldset className="hms-fieldset">
                    <legend>Create Admin or Teacher Account with Granular Permissions</legend>
                    <form
                      onSubmit=${async (e) => {
                        e.preventDefault();
                        try {
                          await window.PrayamBackend.createPortalAccount(newStaff, currentUser);
                          onToast && onToast(`${newStaff.role} account created!`, "success");
                          setNewStaff({
                            fullName: "",
                            email: "",
                            password: "",
                            role: "admin",
                            permissions: {
                              manageAdmissions: true,
                              manageStudents: true,
                              manageMaterials: true,
                              manageTests: true,
                              manageContent: true,
                              manageSettings: false
                            }
                          });
                          loadSystemData();
                        } catch (err) {
                          onToast && onToast(err.message, "error");
                        }
                      }}
                    >
                      <div className="hms-form-grid">
                        <div className="form-group">
                          <label>Full Name *</label>
                          <input type="text" required value=${newStaff.fullName} onInput=${(e) => setNewStaff({ ...newStaff, fullName: e.target.value })} />
                        </div>
                        <div className="form-group">
                          <label>Email *</label>
                          <input type="email" required value=${newStaff.email} onInput=${(e) => setNewStaff({ ...newStaff, email: e.target.value })} />
                        </div>
                      </div>
                      <div className="hms-form-grid">
                        <div className="form-group">
                          <label>Password *</label>
                          <input type="password" required minLength="6" value=${newStaff.password} onInput=${(e) => setNewStaff({ ...newStaff, password: e.target.value })} />
                        </div>
                        <div className="form-group">
                          <label>Role *</label>
                          <select value=${newStaff.role} onChange=${(e) => setNewStaff({ ...newStaff, role: e.target.value })}>
                            <option value="teacher">Teacher</option>
                            <option value="admin">Admin</option>
                            <option value="advanced_admin">Advanced Admin</option>
                          </select>
                        </div>
                      </div>
                      <div className="checkbox-grid" style=${{ marginBottom: "16px" }}>
                        ${Object.keys(newStaff.permissions).map(
                          (perm) => html`
                            <label key=${perm} className="checkbox-pill">
                              <input
                                type="checkbox"
                                checked=${Boolean(newStaff.permissions[perm])}
                                onChange=${(e) =>
                                  setNewStaff({
                                    ...newStaff,
                                    permissions: { ...newStaff.permissions, [perm]: e.target.checked }
                                  })
                                }
                              />
                              <span>${perm}</span>
                            </label>
                          `
                        )}
                      </div>
                      <button type="submit" className="hms-btn hms-btn-primary">Create Staff Account</button>
                    </form>
                  </fieldset>

                  <fieldset className="hms-fieldset">
                    <legend>User & Role Directory</legend>
                    <div className="hms-table-wrap">
                      <table className="hms-table">
                        <thead><tr><th>Name / Email</th><th>Role</th><th>Status</th><th>Action</th></tr></thead>
                        <tbody>
                          ${users.map(
                            (u) => html`
                              <tr key=${u.uid}>
                                <td><strong>${u.fullName}</strong><br /><small>${u.email}</small></td>
                                <td><span className="badge-gold">${u.role}</span></td>
                                <td><${StatusBadge} status=${u.status} /></td>
                                <td>
                                  ${u.uid !== currentUser.uid
                                    ? html`<button
                                        type="button"
                                        className="hms-btn hms-btn-outline"
                                        onClick=${async () => {
                                          const next = u.status === "active" ? "inactive" : "active";
                                          await window.PrayamBackend.updateUserAccount(u.uid, { status: next }, currentUser);
                                          loadSystemData();
                                        }}
                                      >
                                        ${u.status === "active" ? "Deactivate" : "Activate"}
                                      </button>`
                                    : html`<small>Active Session</small>`}
                                </td>
                              </tr>
                            `
                          )}
                        </tbody>
                      </table>
                    </div>
                  </fieldset>
                </div>`
              : null}

            ${tab === "full-admin"
              ? html`<${window.PrayamAdminDashboard}
                  currentUser=${currentUser}
                  data=${data}
                  onRefreshPublic=${onRefreshPublic}
                  onPreviewPatch=${onPreviewPatch}
                  onToast=${onToast}
                  embedded=${true}
                />`
              : null}
          </div>
        </div>
      </div>
    `;
  }

  window.PrayamAdvancedAdminPanel = AdvancedAdminPanel;
})();
