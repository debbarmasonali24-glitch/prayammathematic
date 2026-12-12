/**
 * Unified Portal Login & Role-Based Dashboard Router
 */
(function () {
  const { useState } = React;
  const html = window.PrayamHtml;

  function PortalShell({
    currentUser,
    data,
    onLoginSuccess,
    onLogout,
    onRefreshPublic,
    onPreviewPatch,
    onPlayVideo,
    onToast,
    onNavigate
  }) {
    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [missingProfile, setMissingProfile] = useState(null);
    const isLive = window.PrayamBackend.isLiveFirebase();

    async function handleLogin(e) {
      e.preventDefault();
      setError("");
      setMissingProfile(null);
      setLoading(true);
      try {
        const user = await window.PrayamBackend.login(identifier, password);
        onLoginSuccess && onLoginSuccess(user);
        onToast && onToast(`Signed in as ${user.fullName || user.email}`, "success");
      } catch (err) {
        setError(err.message || "Authentication failed.");
        if (err.missingProfileUid) {
          setMissingProfile({ uid: err.missingProfileUid, email: err.missingProfileEmail });
        }
      } finally {
        setLoading(false);
      }
    }

    if (!currentUser) {
      const isAdminConsole =
        window.PRAYAM_PORTAL_HINT === "Admin Dashboard" ||
        window.PRAYAM_PORTAL_HINT === "Advanced Admin Panel";

      if (isAdminConsole) {
        return html`
          <section className="hms-login-shell" id="portal">
            <div className="hms-login-box">
              <div className="hms-login-header">
                <img
                  src=${data.siteConfig?.branding?.emblemUrl || "Prayam Classes Archer Emblem.png"}
                  alt="Prayam HMS"
                  className="hms-brand-logo"
                />
                <div>
                  <strong>PRAYAM INSTITUTE HMS</strong>
                  <small>${window.PRAYAM_PORTAL_HINT} â€¢ Authorized Access Only</small>
                </div>
              </div>

              <div className="hms-login-body">
                <div className="hms-alert-strip">
                  <strong>Database:</strong> ${isLive ? "Live Cloud Firestore" : "Local Browser Storage"} â€¢${" "}
                  <strong>Website:</strong> ${data.siteConfig?.maintenance?.offlineMode ? "OFFLINE" : "ONLINE"}
                </div>

                ${error ? html`<div className="alert-error">${error}</div>` : null}

                ${missingProfile
                  ? html`<div className="firebase-status-box" style=${{ marginTop: "0", marginBottom: "16px" }}>
                      <strong>First-Time Admin Setup</strong>
                      <p>Create document in <strong>Firestore â†’ users â†’ ${missingProfile.uid}</strong>:</p>
                      <pre style=${{ fontSize: "11px", overflowX: "auto", background: "#f7f8fb", padding: "10px", borderRadius: "4px" }}>${JSON.stringify(
                        {
                          uid: missingProfile.uid,
                          email: missingProfile.email,
                          fullName: "Pratik Saha (Pratik Sir)",
                          role: "admin",
                          status: "active",
                          permissions: {
                            manageAdmissions: true,
                            manageStudents: true,
                            manageMaterials: true,
                            manageTests: true,
                            manageContent: true,
                            manageSettings: true
                          }
                        },
                        null,
                        2
                      )}</pre>
                    </div>`
                  : null}

                <form onSubmit=${handleLogin}>
                  <div className="form-group">
                    <label htmlFor="hms-admin-id">Administrator Email *</label>
                    <input
                      id="hms-admin-id"
                      type="email"
                      required
                      value=${identifier}
                      onInput=${(e) => setIdentifier(e.target.value)}
                      placeholder="admin@example.com"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="hms-admin-pw">Password *</label>
                    <input
                      id="hms-admin-pw"
                      type="password"
                      required
                      value=${password}
                      onInput=${(e) => setPassword(e.target.value)}
                    />
                  </div>
                  <div className="inline-actions" style=${{ justifyContent: "space-between", marginTop: "12px" }}>
                    <a href="index.html" className="hms-btn hms-btn-outline">â† Public Site</a>
                    <button type="submit" className="hms-btn hms-btn-primary" disabled=${loading}>
                      ${loading ? "Verifying..." : "Open HMS Console â†’"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </section>
        `;
      }

      return html`
        <section className="section portal-auth-section" id="portal">
          <div className="container login-grid">
            <div className="login-content">
              <div className="section-label">SECURE INSTITUTE PORTAL</div>
              <h2>${window.PRAYAM_PORTAL_HINT || "Student, Teacher &"} <span>${window.PRAYAM_PORTAL_HINT ? "Login" : "Admin Access"}</span></h2>
              <p>
                Sign in with the credentials issued by Prayam Mathematics Classes. Your role
                determines access to the Student Portal, Teacher Panel, or Admin Dashboard.
              </p>
              <div className="filter-pills" style=${{ marginTop: "16px", marginBottom: "8px" }}>
                <a href="student.html" className="filter-pill">Student Portal</a>
                <a href="teacher.html" className="filter-pill">Teacher Panel</a>
                <a href="admin.html" className="filter-pill">Admin Panel</a>
              </div>

              <div className="firebase-status-box">
                <strong>
                  Backend Status: ${isLive ? "Connected to Live Firebase" : "Local Browser Persistence Mode"}
                </strong>
                ${!isLive
                  ? html`<p>
                      Paste your Firebase Web App config into <code>firebase-config.js</code> to
                      switch to live Firebase Auth, Cloud Firestore & Storage. While testing
                      locally in this browser, you can sign in with these starter local accounts:
                    </p>
                    <ul className="local-creds-list">
                      <li><strong>Student:</strong> <code>student@prayam.local</code> (or <code>PMC-STU-101</code>) / <code>PrayamStu@2027</code></li>
                      <li><strong>Teacher:</strong> <code>teacher@prayam.local</code> / <code>PrayamTeach@2027</code></li>
                      <li><strong>Admin:</strong> <code>admin@prayam.local</code> / <code>PrayamAdmin@2027</code></li>
                    </ul>`
                  : html`<p>
                      Firebase Authentication & Firestore Security Rules are active. Only
                      staff-activated accounts can sign in.
                    </p>`}
              </div>
            </div>

            <div className="login-card">
              <div className="login-card-icon">âŒ˜</div>
              <h3>Portal Sign In</h3>
              <p>Use your institute-provided email (or Student ID in local mode).</p>

              ${error ? html`<div className="alert-error">${error}</div>` : null}

              ${missingProfile
                ? html`<div className="firebase-status-box" style=${{ marginTop: "0", marginBottom: "16px" }}>
                    <strong>First-Time Advanced Admin Setup</strong>
                    <p>
                      Create this document in <strong>Firestore â†’ users â†’ ${missingProfile.uid}</strong>:
                    </p>
                    <pre style=${{ fontSize: "11px", overflowX: "auto", background: "#f7f8fb", padding: "10px", borderRadius: "4px" }}>${JSON.stringify(
                      {
                        uid: missingProfile.uid,
                        email: missingProfile.email,
                        fullName: "Pratik Saha (Pratik Sir)",
                        role: "advanced_admin",
                        status: "active",
                        permissions: {
                          manageAdmissions: true,
                          manageStudents: true,
                          manageMaterials: true,
                          manageTests: true,
                          manageContent: true,
                          manageSettings: true
                        }
                      },
                      null,
                      2
                    )}</pre>
                  </div>`
                : null}

              <form onSubmit=${handleLogin}>
                <div className="form-group">
                  <label htmlFor="portal-id">Email or Student ID *</label>
                  <input
                    id="portal-id"
                    type="text"
                    required
                    value=${identifier}
                    onInput=${(e) => setIdentifier(e.target.value)}
                    placeholder="name@example.com"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="portal-pw">Password *</label>
                  <input
                    id="portal-pw"
                    type="password"
                    required
                    value=${password}
                    onInput=${(e) => setPassword(e.target.value)}
                  />
                </div>

                <button type="submit" className="btn btn-primary form-submit" disabled=${loading}>
                  ${loading ? "Signing In..." : "Sign In to Portal â†’"}
                </button>
              </form>

              <small className="form-disclaimer">
                Note: Submitting an admission form does not create a student login automatically.
                Accounts are activated by teachers or admins after admission approval.
              </small>
            </div>
          </div>
        </section>
      `;
    }

    const roleTitles = {
      student: "Student Portal",
      teacher: "Teacher Dashboard",
      admin: "Admin Dashboard",
      advanced_admin: "Advanced Admin Panel"
    };

    const isStandaloneAdvancedPage = window.PRAYAM_PORTAL_HINT === "Advanced Admin Panel";

    if (currentUser.role === "admin" || (currentUser.role === "advanced_admin" && !isStandaloneAdvancedPage)) {
      return html`
        <section className="hms-portal-wrapper" id="portal">
          <${window.PrayamAdminDashboard}
            currentUser=${currentUser}
            data=${data}
            onRefreshPublic=${onRefreshPublic}
            onPreviewPatch=${onPreviewPatch}
            onToast=${onToast}
            onNavigate=${onNavigate}
            onLogout=${onLogout}
          />
        </section>
      `;
    }

    if (currentUser.role === "advanced_admin" && isStandaloneAdvancedPage) {
      return html`
        <section className="hms-portal-wrapper" id="portal">
          <${window.PrayamAdvancedAdminPanel}
            currentUser=${currentUser}
            data=${data}
            onRefreshPublic=${onRefreshPublic}
            onPreviewPatch=${onPreviewPatch}
            onToast=${onToast}
            onNavigate=${onNavigate}
            onLogout=${onLogout}
          />
        </section>
      `;
    }

    return html`
      <section className="section portal-workspace-section" id="portal">
        <div className="container">
          <div className="portal-topbar">
            <div>
              <span className="badge-gold">${roleTitles[currentUser.role] || currentUser.role}</span>
              <h2>Welcome, <span>${currentUser.fullName || currentUser.email}</span></h2>
              <small>
                ${isLive ? "Connected to Firebase Cloud" : "Local Browser Storage Mode"} â€¢ Role:${" "}
                <strong>${currentUser.role}</strong>
              </small>
            </div>
            <div className="inline-actions">
              <button type="button" className="btn btn-outline" onClick=${() => onNavigate("home")}>
                â† Public Website
              </button>
              <button type="button" className="btn btn-primary" onClick=${onLogout}>
                Sign Out
              </button>
            </div>
          </div>

          ${currentUser.role === "student"
            ? html`<${window.PrayamStudentPortal}
                currentUser=${currentUser}
                data=${data}
                onPlayVideo=${onPlayVideo}
                onToast=${onToast}
              />`
            : currentUser.role === "teacher"
            ? html`<${window.PrayamTeacherPanel}
                currentUser=${currentUser}
                data=${data}
                onRefreshPublic=${onRefreshPublic}
                onToast=${onToast}
              />`
            : html`<div className="alert-error">
                Your account role is unrecognized or inactive. Please contact Prayam Mathematics Classes.
              </div>`}
        </div>
      </section>
    `;
  }

  window.PrayamPortalShell = PortalShell;
})();

