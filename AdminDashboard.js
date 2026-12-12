/**
 * Admin Dashboard â€” Classic Hospital Management System (HMS) Style Administration Panel
 * Includes: Website CMS + Live Preview, Courses, Achievers, Gallery, Testimonials,
 * Contact & SEO, UPI Payment Section (Activate Later), Server Maintenance & Offline Mode,
 * Staff Accounts, and Academic Operations.
 */
(function () {
  const { useState, useEffect } = React;
  const html = window.PrayamHtml;
  const { StatusBadge } = window.PrayamSharedUI;

  function AdminDashboard({
    currentUser,
    data,
    onRefreshPublic,
    onPreviewPatch,
    onToast,
    onNavigate,
    onLogout,
    embedded = false
  }) {
    const [tab, setTab] = useState("overview");
    const [saving, setSaving] = useState(false);

    // Editable SiteConfig states
    const [hero, setHero] = useState(data.siteConfig?.hero || {});
    const [annBar, setAnnBar] = useState(data.siteConfig?.announcementBar || {});
    const [branding, setBranding] = useState(data.siteConfig?.branding || {});
    const [about, setAbout] = useState(data.siteConfig?.about || {});
    const [teacher, setTeacher] = useState(data.siteConfig?.teacher || {});
    const [contact, setContact] = useState(data.siteConfig?.contact || {});
    const [seo, setSeo] = useState(data.siteConfig?.seo || {});
    const [theme, setTheme] = useState(data.siteConfig?.advancedTheme || {});
    const [maintenance, setMaintenance] = useState(data.siteConfig?.maintenance || {});
    const [upiSettings, setUpiSettings] = useState(data.siteConfig?.upiSettings || {});
    const [driveCfg, setDriveCfg] = useState(data.siteConfig?.googleDrive || {});
    const [driveConnected, setDriveConnected] = useState(false);
    const [driveFiles, setDriveFiles] = useState([]);
    const [driveUploadFile, setDriveUploadFile] = useState(null);
    const [driveShareInput, setDriveShareInput] = useState("");
    const [driveConverted, setDriveConverted] = useState(null);

    // Master Upload Studio state (One Side Details, Other Side Image/Video)
    const [masterTarget, setMasterTarget] = useState("achiever");
    const [masterForm, setMasterForm] = useState({
      title: "",
      subtitle: "",
      metric: "",
      year: "2027",
      category: "Classroom Photographs",
      classLevel: "Class 10",
      topic: "Mathematics",
      description: "",
      mediaUrl: ""
    });
    const [masterFiles, setMasterFiles] = useState([]);
    const [masterPreview, setMasterPreview] = useState("");
    const [masterBusy, setMasterBusy] = useState(false);
    const [masterProgress, setMasterProgress] = useState("");

    // Collections & Lists
    const [courseForm, setCourseForm] = useState({
      id: "",
      title: "",
      classes: "",
      subjects: "",
      description: "",
      schedule: "",
      symbol: "âˆ‘",
      order: 1,
      imageUrl: "assets/course-placeholder.svg",
      featured: false
    });
    const [achForm, setAchForm] = useState({
      id: "",
      name: "",
      exam: "",
      marks: "",
      year: "",
      description: "",
      photoUrl: "assets/student-placeholder.svg"
    });
    const [milestoneForm, setMilestoneForm] = useState({
      category: "Institute Milestone",
      year: "",
      title: "",
      description: ""
    });
    const [galForm, setGalForm] = useState({
      title: "",
      category: "Classroom Photographs",
      imageUrl: "",
      caption: ""
    });
    const [testiForm, setTestiForm] = useState({ quote: "", author: "", relation: "" });
    const [teacherAcct, setTeacherAcct] = useState({ fullName: "", email: "", password: "" });

    const [users, setUsers] = useState([]);
    const [enquiries, setEnquiries] = useState([]);
    const [admissions, setAdmissions] = useState([]);
    const [students, setStudents] = useState([]);
    const [feePayments, setFeePayments] = useState([]);

    useEffect(() => {
      setHero(data.siteConfig?.hero || {});
      setAnnBar(data.siteConfig?.announcementBar || {});
      setBranding(data.siteConfig?.branding || {});
      setAbout(data.siteConfig?.about || {});
      setTeacher(data.siteConfig?.teacher || {});
      setContact(data.siteConfig?.contact || {});
      setSeo(data.siteConfig?.seo || {});
      setTheme(data.siteConfig?.advancedTheme || {});
      setMaintenance(data.siteConfig?.maintenance || {});
      setUpiSettings(data.siteConfig?.upiSettings || {});
      setDriveCfg(data.siteConfig?.googleDrive || {});
    }, [data.siteConfig]);

    async function loadAdminLists() {
      try {
        const [u, enq, adm, stu, fees] = await Promise.all([
          window.PrayamBackend.listUsers(),
          window.PrayamBackend.listEnquiries(),
          window.PrayamBackend.listAdmissions(),
          window.PrayamBackend.listStudents(),
          window.PrayamBackend.listFeePayments()
        ]);
        setUsers(u);
        setEnquiries(enq);
        setAdmissions(adm);
        setStudents(stu);
        setFeePayments(fees);
      } catch (_) {}
    }

    useEffect(() => {
      loadAdminLists();
    }, []);

    function liveUpdate(sectionKey, nextObj) {
      onPreviewPatch && onPreviewPatch(sectionKey, nextObj);
    }

    async function saveSection(sectionKey, payload, label) {
      setSaving(true);
      try {
        await window.PrayamBackend.saveSiteConfig(sectionKey, payload, currentUser);
        onToast && onToast(`${label} saved!`, "success");
        onRefreshPublic && onRefreshPublic();
      } catch (err) {
        onToast && onToast(err.message || `Failed to save ${label}.`, "error");
      } finally {
        setSaving(false);
      }
    }

    async function handleUploadToField(folder, file, setter, fieldName, sectionKey) {
      if (!file) return;
      try {
        const url = await window.PrayamBackend.uploadFile(folder, file);
        setter((prev) => {
          const next = { ...prev, [fieldName]: url };
          if (sectionKey) liveUpdate(sectionKey, next);
          return next;
        });
        onToast && onToast("File uploaded!", "success");
      } catch (err) {
        onToast && onToast(err.message || "File upload failed.", "error");
      }
    }

    const menuGroups = [
      {
        heading: "SYSTEM & UPLOAD",
        items: [
          { id: "overview", code: "01", label: "Control Desk" },
          { id: "master-upload", code: "00", label: "Master Upload Studio", badge: "AUTO" },
          {
            id: "maintenance",
            code: "02",
            label: "Server Maintenance",
            badge: maintenance.offlineMode ? "OFFLINE" : maintenance.bannerEnabled ? "NOTICE" : "LIVE"
          },
          {
            id: "upi",
            code: "03",
            label: "UPI Billing & Fees",
            badge: upiSettings.enabled ? "ACTIVE" : "LATER"
          }
        ]
      },
      {
        heading: "WEBSITE RECORDS",
        items: [
          { id: "home-about", code: "04", label: "Home, Brand & About" },
          { id: "courses", code: "05", label: `Courses (${(data.courses || []).length})` },
          { id: "achievers", code: "06", label: "Achievers & Awards" },
          { id: "gallery-testi", code: "07", label: "Gallery & Voices" },
          { id: "contact-seo", code: "08", label: "Contact, Maps & SEO" }
        ]
      },
      {
        heading: "STAFF & ACADEMIC OPS",
        items: [
          { id: "staff", code: "09", label: "Staff & Enquiries" },
          { id: "operations", code: "10", label: "Admissions & Academic" },
          {
            id: "gdrive",
            code: "11",
            label: "Google Drive API",
            badge: driveConnected ? "LINKED" : "SETUP"
          }
        ]
      }
    ];

    function cleanBaseName(fileName) {
      return String(fileName || "Item")
        .replace(/\.[^/.]+$/, "")
        .replace(/[_-]+/g, " ")
        .trim();
    }

    async function publishSingleMasterEntry(entryTitle, entrySubtitle, entryMetric, mediaUrl) {
      if (masterTarget === "achiever") {
        await window.PrayamBackend.saveCollectionItem(
          "achievers",
          {
            name: entryTitle,
            exam: entrySubtitle || masterForm.classLevel || "Mathematics",
            marks: entryMetric || "",
            year: masterForm.year || "2027",
            description: masterForm.description,
            photoUrl: mediaUrl || "assets/student-placeholder.svg",
            isPlaceholder: false
          },
          currentUser
        );
      } else if (masterTarget === "achievement") {
        await window.PrayamBackend.saveCollectionItem(
          "achievements",
          {
            title: entryTitle,
            category: entrySubtitle || "Institute Milestone",
            year: masterForm.year || "2027",
            description: masterForm.description
          },
          currentUser
        );
      } else if (masterTarget === "gallery") {
        if (!mediaUrl) throw new Error("Select a photo or paste a Google Drive image link.");
        await window.PrayamBackend.saveCollectionItem(
          "gallery",
          {
            title: entryTitle,
            category: masterForm.category,
            imageUrl: mediaUrl,
            caption: masterForm.description
          },
          currentUser
        );
      } else if (masterTarget === "video") {
        await window.PrayamBackend.saveCollectionItem(
          "videos",
          {
            title: entryTitle,
            classLevel: masterForm.classLevel,
            topic: masterForm.topic,
            youtubeUrl: mediaUrl,
            description: masterForm.description
          },
          currentUser
        );
      } else if (masterTarget === "course") {
        await window.PrayamBackend.saveCollectionItem(
          "courses",
          {
            title: entryTitle,
            classes: entrySubtitle || masterForm.classLevel,
            subjects: masterForm.topic,
            schedule: entryMetric || "[Batch Timings]",
            description: masterForm.description,
            imageUrl: mediaUrl || "assets/course-placeholder.svg",
            symbol: "∑",
            order: (data.courses || []).length + 1
          },
          currentUser
        );
      } else if (masterTarget === "teacher_photo") {
        if (!mediaUrl) throw new Error("Select Sir's photo or paste an image link.");
        const nextHero = { ...hero, teacherImage: mediaUrl };
        const nextTeacher = { ...teacher, image: mediaUrl };
        await window.PrayamBackend.saveSiteConfig("hero", nextHero, currentUser);
        await window.PrayamBackend.saveSiteConfig("teacher", nextTeacher, currentUser);
        setHero(nextHero);
        setTeacher(nextTeacher);
      }
    }

    async function handleMasterUploadSubmit(e) {
      e.preventDefault();
      setMasterBusy(true);
      setMasterProgress("");
      try {
        const folder =
          masterTarget === "gallery"
            ? "gallery"
            : masterTarget === "achiever"
            ? "achievers"
            : masterTarget === "teacher_photo"
            ? "branding"
            : "courses";

        if (masterFiles.length > 0) {
          let doneCount = 0;
          for (let i = 0; i < masterFiles.length; i++) {
            const item = masterFiles[i];
            setMasterProgress(`Uploading ${i + 1} of ${masterFiles.length}: ${item.file.name}`);
            const uploadedUrl = await window.PrayamBackend.uploadFile(folder, item.file, {
              googleDriveConfig: driveCfg
            });
            const entryTitle =
              (item.customTitle || "").trim() ||
              (masterFiles.length === 1 && masterForm.title ? masterForm.title.trim() : cleanBaseName(item.file.name));
            const entrySubtitle = (item.customSubtitle || masterForm.subtitle || "").trim();
            const entryMetric = (item.customMetric || masterForm.metric || "").trim();
            await publishSingleMasterEntry(entryTitle, entrySubtitle, entryMetric, uploadedUrl);
            doneCount++;
          }
          onToast && onToast(`Uploaded & published ${doneCount} item(s) across all devices!`, "success");
        } else {
          let finalMediaUrl = String(masterForm.mediaUrl || "").trim();
          if (finalMediaUrl.includes("drive.google.com") && window.PrayamGoogleDrive) {
            const conv = window.PrayamGoogleDrive.convertShareUrl(finalMediaUrl);
            if (conv.id) {
              finalMediaUrl = masterTarget === "video" ? finalMediaUrl : conv.directImageUrl;
            }
          }
          const fallbackTitle =
            masterForm.title.trim() ||
            (masterTarget === "teacher_photo" ? "Sir's Photo" : "Prayam Item");
          await publishSingleMasterEntry(
            fallbackTitle,
            masterForm.subtitle,
            masterForm.metric,
            finalMediaUrl
          );
          onToast && onToast(`Published to ${masterTarget.toUpperCase()} across all devices!`, "success");
        }

        setMasterForm({
          title: "",
          subtitle: "",
          metric: "",
          year: "2027",
          category: "Classroom Photographs",
          classLevel: "Class 10",
          topic: "Mathematics",
          description: "",
          mediaUrl: ""
        });
        setMasterFiles([]);
        setMasterPreview("");
        setMasterProgress("");
        onRefreshPublic && onRefreshPublic();
      } catch (err) {
        onToast && onToast(err.message || "Master upload failed.", "error");
      } finally {
        setMasterBusy(false);
        setMasterProgress("");
      }
    }

    const pendingAdm = admissions.filter((a) => a.status === "Pending").length;
    const isLiveFb = window.PrayamBackend.isLiveFirebase();

    const workspaceContent = html`
      <div className="hms-content-inner">
        ${tab === "master-upload"
          ? html`<fieldset className="hms-fieldset">
              <legend>Master Upload Studio â€” Auto-Routes to Target Website Card</legend>
              <div className="hms-alert-strip">
                <strong>Media Routing:</strong>${" "}
                ${driveConnected
                  ? "Connected to Google Drive â€” uploaded photos/videos save to Drive and sync to all devices via Firestore."
                  : "Images compress & sync across all devices via Firestore (or connect Google Drive in tab 11 for large PDFs/videos)."}
              </div>
              <form onSubmit=${handleMasterUploadSubmit}>
                <div className="master-upload-grid">
                  <div className="hms-stack">
                    <div className="form-group">
                      <label>1. Select Target Card / Section *</label>
                      <select
                        value=${masterTarget}
                        onChange=${(e) => setMasterTarget(e.target.value)}
                      >
                        <option value="achiever">Achiever Card (Our Achievers Section)</option>
                        <option value="achievement">Institute Achievement / Milestone</option>
                        <option value="gallery">Gallery Photograph (Gallery Section)</option>
                        <option value="video">Educational Video (Video Library)</option>
                        <option value="course">Course Card (Courses Section)</option>
                        <option value="teacher_photo">Sir's Photo (Hero & Teacher Section)</option>
                      </select>
                    </div>

                    ${masterTarget !== "teacher_photo"
                      ? html`<div className="form-group">
                          <label>
                            ${masterTarget === "achiever"
                              ? "Student Name (or leave blank to use photo filenames)"
                              : masterTarget === "video"
                              ? "Video Title (or leave blank to use video filenames)"
                              : "Title (optional when uploading multiple files)"}
                          </label>
                          <input
                            type="text"
                            required=${masterFiles.length === 0}
                            value=${masterForm.title}
                            onInput=${(e) => setMasterForm({ ...masterForm, title: e.target.value })}
                          />
                        </div>`
                      : null}

                    ${masterTarget === "achiever" || masterTarget === "achievement" || masterTarget === "course"
                      ? html`<div className="hms-form-grid">
                          <div className="form-group">
                            <label>
                              ${masterTarget === "achiever"
                                ? "Class / Exam"
                                : masterTarget === "course"
                                ? "Target Classes *"
                                : "Category"}
                            </label>
                            <input
                              type="text"
                              required=${masterTarget === "course"}
                              value=${masterForm.subtitle}
                              onInput=${(e) => setMasterForm({ ...masterForm, subtitle: e.target.value })}
                            />
                          </div>
                          ${masterTarget === "achiever" || masterTarget === "course"
                            ? html`<div className="form-group">
                                <label>${masterTarget === "achiever" ? "Marks / % / Rank (Optional)" : "Batch Schedule"}</label>
                                <input
                                  type="text"
                                  value=${masterForm.metric}
                                  onInput=${(e) => setMasterForm({ ...masterForm, metric: e.target.value })}
                                  placeholder=${masterTarget === "achiever" ? "Optional" : ""}
                                />
                              </div>`
                            : null}
                        </div>`
                      : null}

                    ${masterTarget === "achiever" || masterTarget === "achievement"
                      ? html`<div className="form-group">
                          <label>Academic Year *</label>
                          <input
                            type="text"
                            required
                            value=${masterForm.year}
                            onInput=${(e) => setMasterForm({ ...masterForm, year: e.target.value })}
                          />
                        </div>`
                      : null}

                    ${masterTarget === "gallery"
                      ? html`<div className="form-group">
                          <label>Gallery Category *</label>
                          <select
                            value=${masterForm.category}
                            onChange=${(e) => setMasterForm({ ...masterForm, category: e.target.value })}
                          >
                            <option>Classroom Photographs</option>
                            <option>Institute Events</option>
                            <option>Student Activities</option>
                            <option>Educational Seminars</option>
                            <option>Award Ceremonies</option>
                            <option>Institute Celebrations</option>
                          </select>
                        </div>`
                      : null}

                    ${masterTarget === "video" || masterTarget === "course"
                      ? html`<div className="hms-form-grid">
                          <div className="form-group">
                            <label>Class Level</label>
                            <select
                              value=${masterForm.classLevel}
                              onChange=${(e) => setMasterForm({ ...masterForm, classLevel: e.target.value })}
                            >
                              ${["Class 6", "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12", "Competitive", "JEE"].map(
                                (c) => html`<option key=${c} value=${c}>${c}</option>`
                              )}
                            </select>
                          </div>
                          <div className="form-group">
                            <label>${masterTarget === "video" ? "Topic" : "Subjects"}</label>
                            <input
                              type="text"
                              value=${masterForm.topic}
                              onInput=${(e) => setMasterForm({ ...masterForm, topic: e.target.value })}
                            />
                          </div>
                        </div>`
                      : null}

                    ${masterTarget !== "teacher_photo"
                      ? html`<div className="form-group">
                          <label>Description / Caption</label>
                          <textarea
                            rows="3"
                            value=${masterForm.description}
                            onInput=${(e) => setMasterForm({ ...masterForm, description: e.target.value })}
                          ></textarea>
                        </div>`
                      : null}
                  </div>

                  <div className="master-media-pane">
                    <div className="form-group">
                      <label>2. Select Multiple Photos / Videos Together (Ctrl+Click or Multi-Select)</label>
                      <input
                        type="file"
                        multiple=${masterTarget !== "teacher_photo"}
                        accept=${masterTarget === "video" ? "video/*,image/*" : "image/*"}
                        onChange=${(e) => {
                          const list = Array.from(e.target.files || []).map((f) => ({
                            file: f,
                            previewUrl: f.type.startsWith("image/") ? URL.createObjectURL(f) : "",
                            customTitle: cleanBaseName(f.name),
                            customSubtitle: masterForm.subtitle || "",
                            customMetric: masterForm.metric || ""
                          }));
                          setMasterFiles(list);
                          setMasterPreview(list[0]?.previewUrl || "");
                        }}
                      />
                    </div>

                    ${masterFiles.length > 0
                      ? html`<div className="master-batch-wrap">
                          <div className="master-preview-head">
                            SELECTED FILES (${masterFiles.length}) — WILL AUTO-CREATE ${masterFiles.length} CARD(S)
                          </div>
                          <div className="master-batch-grid">
                            ${masterFiles.map(
                              (item, idx) => html`
                                <div key=${idx} className="master-batch-item">
                                  ${item.previewUrl
                                    ? html`<img src=${item.previewUrl} alt=${item.customTitle} />`
                                    : html`<div className="master-batch-file">${item.file.name}</div>`}
                                  <input
                                    type="text"
                                    value=${item.customTitle}
                                    placeholder="Title / Name"
                                    onInput=${(e) => {
                                      const copy = [...masterFiles];
                                      copy[idx] = { ...item, customTitle: e.target.value };
                                      setMasterFiles(copy);
                                    }}
                                  />
                                  ${masterTarget === "achiever"
                                    ? html`<input
                                        type="text"
                                        value=${item.customMetric}
                                        placeholder="Marks (Optional)"
                                        onInput=${(e) => {
                                          const copy = [...masterFiles];
                                          copy[idx] = { ...item, customMetric: e.target.value };
                                          setMasterFiles(copy);
                                        }}
                                      />`
                                    : null}
                                  <button
                                    type="button"
                                    className="hms-btn hms-btn-danger"
                                    style=${{ padding: "4px 8px", fontSize: "10px" }}
                                    onClick=${() => setMasterFiles(masterFiles.filter((_, j) => j !== idx))}
                                  >
                                    Remove
                                  </button>
                                </div>
                              `
                            )}
                          </div>
                        </div>`
                      : null}

                    <div className="form-group">
                      <label>Or Paste Google Drive Share Link / YouTube URL</label>
                      <input
                        type="url"
                        value=${masterForm.mediaUrl}
                        onInput=${(e) => {
                          const val = e.target.value;
                          setMasterForm({ ...masterForm, mediaUrl: val });
                          if (val.includes("drive.google.com") && window.PrayamGoogleDrive) {
                            const conv = window.PrayamGoogleDrive.convertShareUrl(val);
                            setMasterPreview(conv.directImageUrl || "");
                          } else if (val.match(/\.(png|jpg|jpeg|webp|svg)$/i)) {
                            setMasterPreview(val);
                          }
                        }}
                        placeholder="https://drive.google.com/file/d/... or https://youtube.com/..."
                      />
                    </div>

                    ${masterFiles.length === 0
                      ? html`<div className="master-preview-card">
                          <div className="master-preview-head">LIVE TARGET CARD PREVIEW: ${masterTarget.toUpperCase()}</div>
                          ${masterPreview
                            ? html`<img src=${masterPreview} alt="Upload preview" className="master-preview-img" />`
                            : html`<div className="master-preview-empty">Select photos together above or paste a Drive link to preview</div>`}
                          <div className="master-preview-meta">
                            <strong>${masterForm.title || "Card Title"}</strong>
                            <small>${masterForm.subtitle || masterForm.category || masterForm.classLevel}</small>
                            ${masterForm.metric ? html`<span>${masterForm.metric}</span>` : null}
                          </div>
                        </div>`
                      : null}

                    ${masterProgress ? html`<div className="hms-alert-strip">${masterProgress}</div>` : null}

                    <button type="submit" className="hms-btn hms-btn-teal" style=${{ width: "100%", padding: "12px" }} disabled=${masterBusy}>
                      ${masterBusy
                        ? masterProgress || "Uploading & Syncing..."
                        : masterFiles.length > 0
                        ? `Upload & Publish All ${masterFiles.length} Item(s) →`
                        : "Upload & Publish to Selected Card →"}
                    </button>
                  </div>
                </div>
              </form>
            </fieldset>`
          : null}

        ${tab === "overview"
          ? html`<div className="hms-stack">
              <div className="hms-kpi-grid">
                <div className="hms-kpi-card kpi-navy">
                  <small>ADMISSION APPLICATIONS</small>
                  <strong>${admissions.length}</strong>
                  <span>${pendingAdm} Pending Review</span>
                </div>
                <div className="hms-kpi-card kpi-teal">
                  <small>ENROLLED STUDENTS</small>
                  <strong>${students.length}</strong>
                  <span>${(data.courses || []).length} Active Courses</span>
                </div>
                <div className="hms-kpi-card kpi-amber">
                  <small>SERVER STATUS</small>
                  <strong>${maintenance.offlineMode ? "OFFLINE" : "ONLINE"}</strong>
                  <span>${maintenance.bannerEnabled ? "Maintenance Bar ON" : "Normal Operation"}</span>
                </div>
                <div className="hms-kpi-card kpi-slate">
                  <small>UPI PAYMENT MODULE</small>
                  <strong>${upiSettings.enabled ? "ACTIVE" : "INACTIVE"}</strong>
                  <span>${upiSettings.enabled ? `${feePayments.length} Records` : "Scheduled for Later"}</span>
                </div>
              </div>

              <fieldset className="hms-fieldset">
                <legend>Quick System Toggles (Hospital Management Desk)</legend>
                <div className="hms-quick-grid">
                  <div className="hms-toggle-tile">
                    <div>
                      <strong>Server Maintenance Notification Bar</strong>
                      <small>Displays a top alert bar across all pages without taking the site offline.</small>
                    </div>
                    <button
                      type="button"
                      className=${"hms-btn " + (maintenance.bannerEnabled ? "hms-btn-danger" : "hms-btn-primary")}
                      onClick=${() => {
                        const next = { ...maintenance, bannerEnabled: !maintenance.bannerEnabled };
                        setMaintenance(next);
                        liveUpdate("maintenance", next);
                        saveSection("maintenance", next, "Maintenance Banner");
                      }}
                    >
                      ${maintenance.bannerEnabled ? "Disable Notice Bar" : "Enable Notice Bar"}
                    </button>
                  </div>

                  <div className="hms-toggle-tile">
                    <div>
                      <strong>Website Offline Mode (Full Maintenance)</strong>
                      <small>Takes the entire public website offline; only Admin/Advanced Admin can sign in.</small>
                    </div>
                    <button
                      type="button"
                      className=${"hms-btn " + (maintenance.offlineMode ? "hms-btn-success" : "hms-btn-danger")}
                      onClick=${() => {
                        const next = {
                          ...maintenance,
                          offlineMode: !maintenance.offlineMode,
                          bannerEnabled: !maintenance.offlineMode ? true : maintenance.bannerEnabled
                        };
                        setMaintenance(next);
                        liveUpdate("maintenance", next);
                        saveSection("maintenance", next, "Website Offline Mode");
                      }}
                    >
                      ${maintenance.offlineMode ? "Bring Website Online" : "Take Website Offline"}
                    </button>
                  </div>

                  <div className="hms-toggle-tile">
                    <div>
                      <strong>UPI Payment Section</strong>
                      <small>Keep inactive now or activate later when you are ready to accept UPI fee payments.</small>
                    </div>
                    <button
                      type="button"
                      className=${"hms-btn " + (upiSettings.enabled ? "hms-btn-outline" : "hms-btn-teal")}
                      onClick=${() => setTab("upi")}
                    >
                      ${upiSettings.enabled ? "Manage Active UPI" : "Configure UPI (Inactive)"}
                    </button>
                  </div>
                </div>
              </fieldset>

              <fieldset className="hms-fieldset">
                <legend>Recent Admission & Enquiry Register</legend>
                <div className="hms-table-wrap">
                  <table className="hms-table">
                    <thead>
                      <tr>
                        <th>App ID</th>
                        <th>Student Name</th>
                        <th>Class & Course</th>
                        <th>Contact</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${!admissions.length
                        ? html`<tr><td colSpan="5" className="hms-empty-cell">No admission records logged yet.</td></tr>`
                        : admissions.slice(0, 8).map(
                            (a) => html`
                              <tr key=${a.applicationId}>
                                <td className="hms-mono">${a.applicationId}</td>
                                <td><strong>${a.studentName}</strong></td>
                                <td>${a.studentClass} â€¢ ${a.course}</td>
                                <td>${a.contactNumber}</td>
                                <td><${StatusBadge} status=${a.status} /></td>
                              </tr>
                            `
                          )}
                    </tbody>
                  </table>
                </div>
              </fieldset>
            </div>`
          : null}

        ${tab === "maintenance"
          ? html`<div className="hms-stack">
              <fieldset className="hms-fieldset">
                <legend>Server Maintenance Notification Bar & Website Offline Control</legend>
                <div className="hms-alert-strip">
                  <strong>Current State:</strong>${" "}
                  ${maintenance.offlineMode
                    ? "WEBSITE IS OFFLINE FOR ALL PUBLIC VISITORS (Only Admins see preview + portal)."
                    : maintenance.bannerEnabled
                    ? "PUBLIC WEBSITE ONLINE WITH MAINTENANCE NOTIFICATION BAR."
                    : "WEBSITE ONLINE â€” NORMAL OPERATION."}
                </div>

                <div className="hms-checkbox-row">
                  <label className="hms-check-label">
                    <input
                      type="checkbox"
                      checked=${Boolean(maintenance.bannerEnabled)}
                      onChange=${(e) => {
                        const next = { ...maintenance, bannerEnabled: e.target.checked };
                        setMaintenance(next);
                        liveUpdate("maintenance", next);
                      }}
                    />
                    <span>Show Top Server Maintenance Notification Bar</span>
                  </label>

                  <label className="hms-check-label hms-check-danger">
                    <input
                      type="checkbox"
                      checked=${Boolean(maintenance.offlineMode)}
                      onChange=${(e) => {
                        const next = {
                          ...maintenance,
                          offlineMode: e.target.checked,
                          bannerEnabled: e.target.checked ? true : maintenance.bannerEnabled
                        };
                        setMaintenance(next);
                        liveUpdate("maintenance", next);
                      }}
                    />
                    <span>Enable Website Offline Mode (Takes Public Site Offline)</span>
                  </label>
                </div>

                <div className="hms-form-grid">
                  <div className="form-group">
                    <label>Maintenance Notification Bar Message</label>
                    <input
                      type="text"
                      value=${maintenance.bannerText || ""}
                      onInput=${(e) => {
                        const next = { ...maintenance, bannerText: e.target.value };
                        setMaintenance(next);
                        liveUpdate("maintenance", next);
                      }}
                    />
                  </div>
                  <div className="form-group">
                    <label>Offline Screen Heading</label>
                    <input
                      type="text"
                      value=${maintenance.offlineTitle || ""}
                      onInput=${(e) => {
                        const next = { ...maintenance, offlineTitle: e.target.value };
                        setMaintenance(next);
                        liveUpdate("maintenance", next);
                      }}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Offline Screen Message</label>
                  <textarea
                    rows="2"
                    value=${maintenance.offlineMessage || ""}
                    onInput=${(e) => {
                      const next = { ...maintenance, offlineMessage: e.target.value };
                      setMaintenance(next);
                      liveUpdate("maintenance", next);
                    }}
                  ></textarea>
                </div>

                <div className="form-group">
                  <label>Estimated Restoration / Emergency Contact Note</label>
                  <input
                    type="text"
                    value=${maintenance.eta || ""}
                    onInput=${(e) => {
                      const next = { ...maintenance, eta: e.target.value };
                      setMaintenance(next);
                      liveUpdate("maintenance", next);
                    }}
                  />
                </div>

                <button
                  type="button"
                  className="hms-btn hms-btn-primary"
                  disabled=${saving}
                  onClick=${() => saveSection("maintenance", maintenance, "Server Maintenance Settings")}
                >
                  Save & Apply Maintenance State
                </button>
              </fieldset>
            </div>`
          : null}

        ${tab === "upi"
          ? html`<div className="hms-stack">
              <fieldset className="hms-fieldset">
                <legend>UPI Fee Integration Module (Activate When Ready)</legend>
                <div className="hms-alert-strip">
                  <strong>Activation Status:</strong>${" "}
                  ${upiSettings.enabled
                    ? "ACTIVE â€” Public Fee Payment & UPI QR Section is live on the website."
                    : "INACTIVE (PRE-CONFIGURED FOR LATER ACTIVATION) â€” Hidden from public visitors until you enable it below."}
                </div>

                <label className="hms-check-label" style=${{ marginBottom: "16px" }}>
                  <input
                    type="checkbox"
                    checked=${Boolean(upiSettings.enabled)}
                    onChange=${(e) =>
                      setUpiSettings({
                        ...upiSettings,
                        enabled: e.target.checked,
                        activationStatus: e.target.checked
                          ? "Active on Website"
                          : "Inactive (Scheduled for Later Activation)"
                      })
                    }
                  />
                  <span>Activate UPI Fee Payment Section on Public Website</span>
                </label>

                <div className="hms-form-grid">
                  <div className="form-group">
                    <label>Payee / Institute Display Name</label>
                    <input
                      type="text"
                      value=${upiSettings.payeeName || ""}
                      onInput=${(e) => setUpiSettings({ ...upiSettings, payeeName: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>UPI ID (VPA)</label>
                    <input
                      type="text"
                      value=${upiSettings.upiId || ""}
                      onInput=${(e) => setUpiSettings({ ...upiSettings, upiId: e.target.value })}
                      placeholder="example@okaxis"
                    />
                  </div>
                </div>

                <div className="hms-form-grid">
                  <div className="form-group">
                    <label>Merchant Code (Optional)</label>
                    <input
                      type="text"
                      value=${upiSettings.merchantCode || ""}
                      onInput=${(e) => setUpiSettings({ ...upiSettings, merchantCode: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Upload UPI QR Code Image</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange=${(e) =>
                        handleUploadToField("branding", e.target.files?.[0], setUpiSettings, "qrImageUrl")
                      }
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Payment Instructions for Parents / Students</label>
                  <textarea
                    rows="2"
                    value=${upiSettings.instructions || ""}
                    onInput=${(e) => setUpiSettings({ ...upiSettings, instructions: e.target.value })}
                  ></textarea>
                </div>

                <div className="hms-fee-presets">
                  <label>Preset Fee Heads (Editable)</label>
                  ${(upiSettings.feeItems || []).map(
                    (f, idx) => html`
                      <div key=${f.id || idx} className="hms-form-grid" style=${{ marginBottom: "8px" }}>
                        <input
                          type="text"
                          value=${f.label}
                          placeholder="Fee Title"
                          onInput=${(e) => {
                            const copy = [...(upiSettings.feeItems || [])];
                            copy[idx] = { ...f, label: e.target.value };
                            setUpiSettings({ ...upiSettings, feeItems: copy });
                          }}
                        />
                        <input
                          type="number"
                          value=${f.amount}
                          placeholder="Amount (INR)"
                          onInput=${(e) => {
                            const copy = [...(upiSettings.feeItems || [])];
                            copy[idx] = { ...f, amount: e.target.value };
                            setUpiSettings({ ...upiSettings, feeItems: copy });
                          }}
                        />
                      </div>
                    `
                  )}
                  <button
                    type="button"
                    className="hms-btn hms-btn-outline"
                    onClick=${() =>
                      setUpiSettings({
                        ...upiSettings,
                        feeItems: [
                          ...(upiSettings.feeItems || []),
                          { id: "fee-" + Date.now(), label: "New Fee Item", amount: "0" }
                        ]
                      })
                    }
                  >
                    + Add Fee Head
                  </button>
                </div>

                <div style=${{ marginTop: "16px" }}>
                  <button
                    type="button"
                    className="hms-btn hms-btn-primary"
                    disabled=${saving}
                    onClick=${() => saveSection("upiSettings", upiSettings, "UPI Integration Settings")}
                  >
                    Save UPI Configuration
                  </button>
                </div>
              </fieldset>

              <fieldset className="hms-fieldset">
                <legend>UPI Fee Transaction Ledger (${feePayments.length})</legend>
                <div className="hms-table-wrap">
                  <table className="hms-table">
                    <thead>
                      <tr>
                        <th>Receipt ID</th>
                        <th>Payer / Student</th>
                        <th>Fee Head</th>
                        <th>Amount (INR)</th>
                        <th>UTR / Ref No.</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${!feePayments.length
                        ? html`<tr><td colSpan="7" className="hms-empty-cell">No UPI submissions recorded yet (section activates when enabled above).</td></tr>`
                        : feePayments.map(
                            (p) => html`
                              <tr key=${p.id}>
                                <td className="hms-mono">${p.id}</td>
                                <td><strong>${p.payerName}</strong><br /><small>${p.phone || ""}</small></td>
                                <td>${p.feeHead}</td>
                                <td><strong>â‚¹${p.amount}</strong></td>
                                <td className="hms-mono">${p.utrNumber}</td>
                                <td><${StatusBadge} status=${p.status === "Verified" ? "Approved" : p.status === "Rejected" ? "Rejected" : "Pending"} /></td>
                                <td>
                                  <div className="inline-actions">
                                    <button
                                      type="button"
                                      className="hms-btn hms-btn-success"
                                      onClick=${async () => {
                                        await window.PrayamBackend.updateFeePaymentStatus(p.id, "Verified", "Confirmed by Admin", currentUser);
                                        loadAdminLists();
                                      }}
                                    >
                                      Verify
                                    </button>
                                    <button
                                      type="button"
                                      className="hms-btn hms-btn-danger"
                                      onClick=${async () => {
                                        await window.PrayamBackend.updateFeePaymentStatus(p.id, "Rejected", "UTR not matched", currentUser);
                                        loadAdminLists();
                                      }}
                                    >
                                      Reject
                                    </button>
                                  </div>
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

        ${tab === "home-about"
          ? html`<div className="admin-split-layout">
              <div className="hms-stack">
                <fieldset className="hms-fieldset">
                  <legend>Website Branding & Top Announcement Strip</legend>
                  <div className="hms-form-grid">
                    <div className="form-group">
                      <label>Brand Short Name</label>
                      <input
                        type="text"
                        value=${branding.instituteName || ""}
                        onInput=${(e) => {
                          const next = { ...branding, instituteName: e.target.value };
                          setBranding(next);
                          liveUpdate("branding", next);
                        }}
                      />
                    </div>
                    <div className="form-group">
                      <label>Brand Subtitle</label>
                      <input
                        type="text"
                        value=${branding.subtitle || ""}
                        onInput=${(e) => {
                          const next = { ...branding, subtitle: e.target.value };
                          setBranding(next);
                          liveUpdate("branding", next);
                        }}
                      />
                    </div>
                  </div>
                  <div className="hms-form-grid">
                    <div className="form-group">
                      <label>Upload Logo / Emblem</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange=${(e) =>
                          handleUploadToField("branding", e.target.files?.[0], setBranding, "emblemUrl", "branding")
                        }
                      />
                    </div>
                    <div className="form-group">
                      <label>Top Announcement Bar Text</label>
                      <input
                        type="text"
                        value=${annBar.text || ""}
                        onInput=${(e) => {
                          const next = { ...annBar, text: e.target.value };
                          setAnnBar(next);
                          liveUpdate("announcementBar", next);
                        }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    className="hms-btn hms-btn-primary"
                    disabled=${saving}
                    onClick=${async () => {
                      await saveSection("branding", branding, "Branding");
                      await saveSection("announcementBar", annBar, "Announcement Bar");
                    }}
                  >
                    Save Branding & Bar
                  </button>
                </fieldset>

                <fieldset className="hms-fieldset">
                  <legend>Hero Content (Live Preview Updates Instantly)</legend>
                  <div className="form-group">
                    <label>Eyebrow Tagline</label>
                    <input
                      type="text"
                      value=${hero.eyebrow || ""}
                      onInput=${(e) => {
                        const next = { ...hero, eyebrow: e.target.value };
                        setHero(next);
                        liveUpdate("hero", next);
                      }}
                    />
                  </div>
                  <div className="hms-form-grid">
                    <div className="form-group">
                      <label>Headline Start</label>
                      <input
                        type="text"
                        value=${hero.headlineStart || ""}
                        onInput=${(e) => {
                          const next = { ...hero, headlineStart: e.target.value };
                          setHero(next);
                          liveUpdate("hero", next);
                        }}
                      />
                    </div>
                    <div className="form-group">
                      <label>Headline Accent</label>
                      <input
                        type="text"
                        value=${hero.headlineAccent || ""}
                        onInput=${(e) => {
                          const next = { ...hero, headlineAccent: e.target.value };
                          setHero(next);
                          liveUpdate("hero", next);
                        }}
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Headline Ending</label>
                    <input
                      type="text"
                      value=${hero.headlineEnd || ""}
                      onInput=${(e) => {
                        const next = { ...hero, headlineEnd: e.target.value };
                        setHero(next);
                        liveUpdate("hero", next);
                      }}
                    />
                  </div>
                  <div className="form-group">
                    <label>Hero Description</label>
                    <textarea
                      rows="2"
                      value=${hero.description || ""}
                      onInput=${(e) => {
                        const next = { ...hero, description: e.target.value };
                        setHero(next);
                        liveUpdate("hero", next);
                      }}
                    ></textarea>
                  </div>
                  <div className="form-group">
                    <label>Upload Hero / Teacher Photograph</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange=${(e) =>
                        handleUploadToField("branding", e.target.files?.[0], setHero, "teacherImage", "hero")
                      }
                    />
                  </div>
                  <button
                    type="button"
                    className="hms-btn hms-btn-primary"
                    disabled=${saving}
                    onClick=${() => saveSection("hero", hero, "Hero Section")}
                  >
                    Save Hero Content
                  </button>
                </fieldset>

                <fieldset className="hms-fieldset">
                  <legend>About Institute, Teacher Profile & Colours</legend>
                  <div className="hms-form-grid">
                    <div className="form-group">
                      <label>Teacher Name</label>
                      <input
                        type="text"
                        value=${teacher.name || ""}
                        onInput=${(e) => setTeacher({ ...teacher, name: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label>Qualification</label>
                      <input
                        type="text"
                        value=${teacher.qualification || ""}
                        onInput=${(e) => setTeacher({ ...teacher, qualification: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="hms-form-grid">
                    <div className="form-group">
                      <label>Experience</label>
                      <input
                        type="text"
                        value=${teacher.experience || ""}
                        onInput=${(e) => setTeacher({ ...teacher, experience: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label>Teacher Photo Upload</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange=${(e) =>
                          handleUploadToField("branding", e.target.files?.[0], setTeacher, "image")
                        }
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>About Introduction</label>
                    <textarea
                      rows="2"
                      value=${about.intro1 || ""}
                      onInput=${(e) => setAbout({ ...about, intro1: e.target.value })}
                    ></textarea>
                  </div>
                  <div className="form-group">
                    <label>Teaching Philosophy</label>
                    <textarea
                      rows="2"
                      value=${about.philosophy || ""}
                      onInput=${(e) => setAbout({ ...about, philosophy: e.target.value })}
                    ></textarea>
                  </div>
                  <div className="hms-form-grid">
                    <div className="form-group">
                      <label>Primary Navy Colour</label>
                      <input
                        type="color"
                        value=${theme.navy || "#071a35"}
                        onInput=${(e) => {
                          const next = { ...theme, navy: e.target.value };
                          setTheme(next);
                          liveUpdate("advancedTheme", next);
                        }}
                      />
                    </div>
                    <div className="form-group">
                      <label>Accent Gold Colour</label>
                      <input
                        type="color"
                        value=${theme.gold || "#d6ad55"}
                        onInput=${(e) => {
                          const next = { ...theme, gold: e.target.value };
                          setTheme(next);
                          liveUpdate("advancedTheme", next);
                        }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    className="hms-btn hms-btn-primary"
                    disabled=${saving}
                    onClick=${async () => {
                      await saveSection("about", about, "About Section");
                      await saveSection("teacher", teacher, "Teacher Profile");
                      await saveSection("advancedTheme", theme, "Theme Colours");
                    }}
                  >
                    Save About, Teacher & Colours
                  </button>
                </fieldset>
              </div>

              <div className="live-preview-pane">
                <div className="live-preview-header">
                  <span>LIVE HERO PREVIEW</span>
                  <small>HMS Real-Time Sync</small>
                </div>
                <div
                  className="live-preview-box"
                  style=${{
                    background: `linear-gradient(135deg, ${theme.navyDeep || "#041126"}, ${theme.navyLight || "#10294c"})`
                  }}
                >
                  <div className="preview-bar" style=${{ background: theme.gold || "#d6ad55" }}>
                    ${annBar.text}
                  </div>
                  <div className="preview-inner">
                    <small style=${{ color: theme.goldLight || "#f0d58e" }}>${hero.eyebrow}</small>
                    <h4>
                      ${hero.headlineStart}${" "}
                      <span style=${{ color: theme.gold || "#d6ad55" }}>${hero.headlineAccent}</span>${" "}
                      ${hero.headlineEnd}
                    </h4>
                    <p>${hero.description}</p>
                    <div className="preview-teacher-chip">
                      <img src=${teacher.image || "sirs photo.png"} alt="Preview" />
                      <div>
                        <strong>${teacher.name}</strong>
                        <small>${teacher.qualification}</small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>`
          : null}

        ${tab === "courses"
          ? html`<div className="hms-stack">
              <fieldset className="hms-fieldset">
                <legend>${courseForm.id ? "Edit Course Record" : "Add New Course"}</legend>
                <form
                  onSubmit=${async (e) => {
                    e.preventDefault();
                    await window.PrayamBackend.saveCollectionItem("courses", courseForm, currentUser);
                    onToast && onToast("Course saved!", "success");
                    setCourseForm({
                      id: "",
                      title: "",
                      classes: "",
                      subjects: "",
                      description: "",
                      schedule: "",
                      symbol: "âˆ‘",
                      order: (data.courses || []).length + 1,
                      imageUrl: "assets/course-placeholder.svg",
                      featured: false
                    });
                    onRefreshPublic && onRefreshPublic();
                  }}
                >
                  <div className="hms-form-grid">
                    <div className="form-group">
                      <label>Course Title *</label>
                      <input
                        type="text"
                        required
                        value=${courseForm.title}
                        onInput=${(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label>Target Classes *</label>
                      <input
                        type="text"
                        required
                        value=${courseForm.classes}
                        onInput=${(e) => setCourseForm({ ...courseForm, classes: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="hms-form-grid">
                    <div className="form-group">
                      <label>Subjects / Topics</label>
                      <input
                        type="text"
                        value=${courseForm.subjects}
                        onInput=${(e) => setCourseForm({ ...courseForm, subjects: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label>Course Image Upload</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange=${(e) =>
                          handleUploadToField("courses", e.target.files?.[0], setCourseForm, "imageUrl")
                        }
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Description *</label>
                    <textarea
                      rows="2"
                      required
                      value=${courseForm.description}
                      onInput=${(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                    ></textarea>
                  </div>
                  <div className="inline-actions">
                    <button type="submit" className="hms-btn hms-btn-primary">Save Course</button>
                    ${courseForm.id
                      ? html`<button
                          type="button"
                          className="hms-btn hms-btn-outline"
                          onClick=${() =>
                            setCourseForm({
                              id: "",
                              title: "",
                              classes: "",
                              subjects: "",
                              description: "",
                              schedule: "",
                              symbol: "âˆ‘",
                              order: 1,
                              imageUrl: "assets/course-placeholder.svg",
                              featured: false
                            })
                          }
                        >
                          Cancel
                        </button>`
                      : null}
                  </div>
                </form>
              </fieldset>

              <fieldset className="hms-fieldset">
                <legend>Course Directory</legend>
                <div className="hms-table-wrap">
                  <table className="hms-table">
                    <thead>
                      <tr>
                        <th>Code</th>
                        <th>Title</th>
                        <th>Classes</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${(data.courses || []).map(
                        (c) => html`
                          <tr key=${c.id}>
                            <td className="hms-mono">${c.number || c.id}</td>
                            <td><strong>${c.title}</strong></td>
                            <td>${c.classes}</td>
                            <td>
                              <div className="inline-actions">
                                <button type="button" className="hms-btn hms-btn-outline" onClick=${() => setCourseForm(c)}>
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  className="hms-btn hms-btn-danger"
                                  onClick=${async () => {
                                    await window.PrayamBackend.deleteCollectionItem("courses", c.id, currentUser);
                                    onRefreshPublic && onRefreshPublic();
                                  }}
                                >
                                  Delete
                                </button>
                              </div>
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

        ${tab === "achievers"
          ? html`<div className="hms-stack">
              <fieldset className="hms-fieldset">
                <legend>Verified Student Achievers</legend>
                <form
                  onSubmit=${async (e) => {
                    e.preventDefault();
                    await window.PrayamBackend.saveCollectionItem(
                      "achievers",
                      { ...achForm, isPlaceholder: false },
                      currentUser
                    );
                    onToast && onToast("Achiever saved!", "success");
                    setAchForm({
                      id: "",
                      name: "",
                      exam: "",
                      marks: "",
                      year: "",
                      description: "",
                      photoUrl: "assets/student-placeholder.svg"
                    });
                    onRefreshPublic && onRefreshPublic();
                  }}
                >
                  <div className="hms-form-grid">
                    <div className="form-group">
                      <label>Student Name *</label>
                      <input type="text" required value=${achForm.name} onInput=${(e) => setAchForm({ ...achForm, name: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Class / Examination *</label>
                      <input type="text" required value=${achForm.exam} onInput=${(e) => setAchForm({ ...achForm, exam: e.target.value })} />
                    </div>
                  </div>
                  <div className="hms-form-grid">
                    <div className="form-group">
                      <label>Marks / Percentage / Rank (Optional)</label>
                      <input type="text" value=${achForm.marks} onInput=${(e) => setAchForm({ ...achForm, marks: e.target.value })} placeholder="Optional" />
                    </div>
                    <div className="form-group">
                      <label>Academic Year *</label>
                      <input type="text" required value=${achForm.year} onInput=${(e) => setAchForm({ ...achForm, year: e.target.value })} />
                    </div>
                  </div>
                  <div className="hms-form-grid">
                    <div className="form-group">
                      <label>Student Photo Upload</label>
                      <input type="file" accept="image/*" onChange=${(e) => handleUploadToField("achievers", e.target.files?.[0], setAchForm, "photoUrl")} />
                    </div>
                    <div className="form-group">
                      <label>Achievement Description</label>
                      <input type="text" value=${achForm.description} onInput=${(e) => setAchForm({ ...achForm, description: e.target.value })} />
                    </div>
                  </div>
                  <button type="submit" className="hms-btn hms-btn-primary">Save Achiever Record</button>
                </form>

                <div className="hms-table-wrap" style=${{ marginTop: "16px" }}>
                  <table className="hms-table">
                    <thead>
                      <tr><th>Student</th><th>Exam</th><th>Score</th><th>Year</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                      ${(data.achievers || []).map(
                        (a) => html`
                          <tr key=${a.id}>
                            <td><strong>${a.name}</strong></td>
                            <td>${a.exam}</td>
                            <td>${a.marks}</td>
                            <td>${a.year}</td>
                            <td>
                              <div className="inline-actions">
                                <button type="button" className="hms-btn hms-btn-outline" onClick=${() => setAchForm(a)}>Edit</button>
                                <button
                                  type="button"
                                  className="hms-btn hms-btn-danger"
                                  onClick=${async () => {
                                    await window.PrayamBackend.deleteCollectionItem("achievers", a.id, currentUser);
                                    onRefreshPublic && onRefreshPublic();
                                  }}
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        `
                      )}
                    </tbody>
                  </table>
                </div>
              </fieldset>

              <fieldset className="hms-fieldset">
                <legend>Institute Achievements & Milestones</legend>
                <form
                  onSubmit=${async (e) => {
                    e.preventDefault();
                    await window.PrayamBackend.saveCollectionItem("achievements", milestoneForm, currentUser);
                    onToast && onToast("Milestone added!", "success");
                    setMilestoneForm({ category: "Institute Milestone", year: "", title: "", description: "" });
                    onRefreshPublic && onRefreshPublic();
                  }}
                >
                  <div className="hms-form-grid">
                    <div className="form-group">
                      <label>Title *</label>
                      <input type="text" required value=${milestoneForm.title} onInput=${(e) => setMilestoneForm({ ...milestoneForm, title: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Year *</label>
                      <input type="text" required value=${milestoneForm.year} onInput=${(e) => setMilestoneForm({ ...milestoneForm, year: e.target.value })} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Description *</label>
                    <textarea rows="2" required value=${milestoneForm.description} onInput=${(e) => setMilestoneForm({ ...milestoneForm, description: e.target.value })}></textarea>
                  </div>
                  <button type="submit" className="hms-btn hms-btn-primary">Add Milestone</button>
                </form>

                <div className="resource-list" style=${{ marginTop: "14px" }}>
                  ${(data.achievements || []).map(
                    (m) => html`
                      <div key=${m.id} className="resource-row">
                        <div>
                          <h4>${m.title} (${m.year})</h4>
                          <small>${m.description}</small>
                        </div>
                        <button
                          type="button"
                          className="hms-btn hms-btn-danger"
                          onClick=${async () => {
                            await window.PrayamBackend.deleteCollectionItem("achievements", m.id, currentUser);
                            onRefreshPublic && onRefreshPublic();
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    `
                  )}
                </div>
              </fieldset>
            </div>`
          : null}

        ${tab === "gallery-testi"
          ? html`<div className="hms-stack">
              <fieldset className="hms-fieldset">
                <legend>Gallery Management</legend>
                <form
                  onSubmit=${async (e) => {
                    e.preventDefault();
                    if (!galForm.imageUrl) {
                      onToast && onToast("Please upload a photo first.", "error");
                      return;
                    }
                    await window.PrayamBackend.saveCollectionItem("gallery", galForm, currentUser);
                    onToast && onToast("Gallery item added!", "success");
                    setGalForm({ title: "", category: "Classroom Photographs", imageUrl: "", caption: "" });
                    onRefreshPublic && onRefreshPublic();
                  }}
                >
                  <div className="hms-form-grid">
                    <div className="form-group">
                      <label>Title *</label>
                      <input type="text" required value=${galForm.title} onInput=${(e) => setGalForm({ ...galForm, title: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Category *</label>
                      <select value=${galForm.category} onChange=${(e) => setGalForm({ ...galForm, category: e.target.value })}>
                        <option>Classroom Photographs</option>
                        <option>Institute Events</option>
                        <option>Student Activities</option>
                        <option>Educational Seminars</option>
                        <option>Award Ceremonies</option>
                        <option>Institute Celebrations</option>
                      </select>
                    </div>
                  </div>
                  <div className="hms-form-grid">
                    <div className="form-group">
                      <label>Upload Photograph *</label>
                      <input type="file" accept="image/*" onChange=${(e) => handleUploadToField("gallery", e.target.files?.[0], setGalForm, "imageUrl")} />
                    </div>
                    <div className="form-group">
                      <label>Caption</label>
                      <input type="text" value=${galForm.caption} onInput=${(e) => setGalForm({ ...galForm, caption: e.target.value })} />
                    </div>
                  </div>
                  <button type="submit" className="hms-btn hms-btn-primary">Add to Gallery</button>
                </form>

                <div className="resource-list" style=${{ marginTop: "14px" }}>
                  ${(data.gallery || []).map(
                    (g) => html`
                      <div key=${g.id} className="resource-row">
                        <div>
                          <span className="badge-gold">${g.category}</span>
                          <h4>${g.title}</h4>
                        </div>
                        <button
                          type="button"
                          className="hms-btn hms-btn-danger"
                          onClick=${async () => {
                            await window.PrayamBackend.deleteCollectionItem("gallery", g.id, currentUser);
                            onRefreshPublic && onRefreshPublic();
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    `
                  )}
                </div>
              </fieldset>

              <fieldset className="hms-fieldset">
                <legend>Student & Parent Testimonials</legend>
                <form
                  onSubmit=${async (e) => {
                    e.preventDefault();
                    await window.PrayamBackend.saveCollectionItem("testimonials", testiForm, currentUser);
                    onToast && onToast("Testimonial added!", "success");
                    setTestiForm({ quote: "", author: "", relation: "" });
                    onRefreshPublic && onRefreshPublic();
                  }}
                >
                  <div className="hms-form-grid">
                    <div className="form-group">
                      <label>Student / Parent Name *</label>
                      <input type="text" required value=${testiForm.author} onInput=${(e) => setTestiForm({ ...testiForm, author: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Class / Relationship *</label>
                      <input type="text" required value=${testiForm.relation} onInput=${(e) => setTestiForm({ ...testiForm, relation: e.target.value })} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Verified Quote *</label>
                    <textarea rows="2" required value=${testiForm.quote} onInput=${(e) => setTestiForm({ ...testiForm, quote: e.target.value })}></textarea>
                  </div>
                  <button type="submit" className="hms-btn hms-btn-primary">Save Testimonial</button>
                </form>

                <div className="hms-table-wrap" style=${{ marginTop: "14px" }}>
                  <table className="hms-table">
                    <thead><tr><th>Author</th><th>Rating</th><th>Review</th><th>Status</th><th>Actions</th></tr></thead>
                    <tbody>
                      ${(data.testimonials || []).map(
                        (t) => html`
                          <tr key=${t.id}>
                            <td><strong>${t.author}</strong><br /><small>${t.relation}</small></td>
                            <td>${"â˜…".repeat(Number(t.rating || 5))}</td>
                            <td>${t.quote}</td>
                            <td><${StatusBadge} status=${t.status === "Pending" ? "Pending" : t.status === "Rejected" ? "Rejected" : "Approved"} /></td>
                            <td>
                              <div className="inline-actions">
                                ${t.status !== "Approved"
                                  ? html`<button
                                      type="button"
                                      className="hms-btn hms-btn-success"
                                      onClick=${async () => {
                                        await window.PrayamBackend.saveCollectionItem("testimonials", { ...t, status: "Approved" }, currentUser);
                                        onToast && onToast("Review approved & published!", "success");
                                        onRefreshPublic && onRefreshPublic();
                                      }}
                                    >
                                      Approve
                                    </button>`
                                  : null}
                                <button
                                  type="button"
                                  className="hms-btn hms-btn-danger"
                                  onClick=${async () => {
                                    await window.PrayamBackend.deleteCollectionItem("testimonials", t.id, currentUser);
                                    onRefreshPublic && onRefreshPublic();
                                  }}
                                >
                                  Remove
                                </button>
                              </div>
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

        ${tab === "contact-seo"
          ? html`<div className="hms-stack">
              <fieldset className="hms-fieldset">
                <legend>Verified Contact Details & Google Maps</legend>
                <div className="hms-form-grid">
                  <div className="form-group">
                    <label>Address Line 1</label>
                    <input type="text" value=${contact.addressLine1 || ""} onInput=${(e) => setContact({ ...contact, addressLine1: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>City / State / PIN</label>
                    <input type="text" value=${contact.addressLine2 || ""} onInput=${(e) => setContact({ ...contact, addressLine2: e.target.value })} />
                  </div>
                </div>
                <div className="hms-form-grid">
                  <div className="form-group">
                    <label>Phone Number</label>
                    <input type="text" value=${contact.phone || ""} onInput=${(e) => setContact({ ...contact, phone: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>WhatsApp Number (digits with country code)</label>
                    <input type="text" value=${contact.whatsapp || ""} onInput=${(e) => setContact({ ...contact, whatsapp: e.target.value })} />
                  </div>
                </div>
                <div className="hms-form-grid">
                  <div className="form-group">
                    <label>Office Hours</label>
                    <input type="text" value=${contact.officeHours || ""} onInput=${(e) => setContact({ ...contact, officeHours: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Institute Email</label>
                    <input type="email" value=${contact.email || ""} onInput=${(e) => setContact({ ...contact, email: e.target.value })} />
                  </div>
                </div>
                <div className="hms-form-grid">
                  <div className="form-group">
                    <label>Google Maps Link</label>
                    <input type="url" value=${contact.mapsLink || ""} onInput=${(e) => setContact({ ...contact, mapsLink: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Google Maps Embed iframe URL</label>
                    <input type="url" value=${contact.mapsEmbedUrl || ""} onInput=${(e) => setContact({ ...contact, mapsEmbedUrl: e.target.value })} />
                  </div>
                </div>
                <button type="button" className="hms-btn hms-btn-primary" onClick=${() => saveSection("contact", contact, "Contact Details")}>
                  Save Contact & Maps
                </button>
              </fieldset>

              <fieldset className="hms-fieldset">
                <legend>SEO & Google Search Console</legend>
                <div className="form-group">
                  <label>SEO Page Title</label>
                  <input type="text" value=${seo.title || ""} onInput=${(e) => setSeo({ ...seo, title: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Meta Description</label>
                  <textarea rows="2" value=${seo.description || ""} onInput=${(e) => setSeo({ ...seo, description: e.target.value })}></textarea>
                </div>
                <div className="form-group">
                  <label>Target Keywords</label>
                  <input type="text" value=${seo.keywords || ""} onInput=${(e) => setSeo({ ...seo, keywords: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Google Search Console Verification Code</label>
                  <input type="text" value=${seo.googleSiteVerification || ""} onInput=${(e) => setSeo({ ...seo, googleSiteVerification: e.target.value })} />
                </div>
                <button type="button" className="hms-btn hms-btn-primary" onClick=${() => saveSection("seo", seo, "SEO Settings")}>
                  Save SEO Settings
                </button>
              </fieldset>
            </div>`
          : null}

        ${tab === "staff"
          ? html`<div className="hms-stack">
              <fieldset className="hms-fieldset">
                <legend>Create Teacher Account</legend>
                <form
                  onSubmit=${async (e) => {
                    e.preventDefault();
                    try {
                      await window.PrayamBackend.createPortalAccount(
                        {
                          ...teacherAcct,
                          role: "teacher",
                          permissions: {
                            manageAdmissions: true,
                            manageStudents: true,
                            manageMaterials: true,
                            manageTests: true
                          }
                        },
                        currentUser
                      );
                      onToast && onToast("Teacher account created!", "success");
                      setTeacherAcct({ fullName: "", email: "", password: "" });
                      loadAdminLists();
                    } catch (err) {
                      onToast && onToast(err.message, "error");
                    }
                  }}
                >
                  <div className="hms-form-grid">
                    <div className="form-group">
                      <label>Teacher Name *</label>
                      <input type="text" required value=${teacherAcct.fullName} onInput=${(e) => setTeacherAcct({ ...teacherAcct, fullName: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Email *</label>
                      <input type="email" required value=${teacherAcct.email} onInput=${(e) => setTeacherAcct({ ...teacherAcct, email: e.target.value })} />
                    </div>
                  </div>
                  <div className="form-group" style=${{ maxWidth: "320px" }}>
                    <label>Password *</label>
                    <input type="password" required minLength="6" value=${teacherAcct.password} onInput=${(e) => setTeacherAcct({ ...teacherAcct, password: e.target.value })} />
                  </div>
                  <button type="submit" className="hms-btn hms-btn-primary">Create Teacher Account</button>
                </form>

                <div className="hms-table-wrap" style=${{ marginTop: "16px" }}>
                  <table className="hms-table">
                    <thead><tr><th>Staff Name</th><th>Email</th><th>Role</th><th>Status</th><th>Action</th></tr></thead>
                    <tbody>
                      ${users
                        .filter((u) => ["teacher", "admin", "advanced_admin"].includes(u.role))
                        .map(
                          (u) => html`
                            <tr key=${u.uid}>
                              <td><strong>${u.fullName}</strong></td>
                              <td>${u.email}</td>
                              <td><span className="badge-gold">${u.role}</span></td>
                              <td><${StatusBadge} status=${u.status} /></td>
                              <td>
                                ${u.role === "teacher"
                                  ? html`<button
                                      type="button"
                                      className="hms-btn hms-btn-outline"
                                      onClick=${async () => {
                                        const next = u.status === "active" ? "inactive" : "active";
                                        await window.PrayamBackend.updateUserAccount(u.uid, { status: next }, currentUser);
                                        loadAdminLists();
                                      }}
                                    >
                                      ${u.status === "active" ? "Deactivate" : "Activate"}
                                    </button>`
                                  : "â€”"}
                              </td>
                            </tr>
                          `
                        )}
                    </tbody>
                  </table>
                </div>
              </fieldset>

              <fieldset className="hms-fieldset">
                <legend>Enquiries Register (${enquiries.length})</legend>
                <div className="hms-table-wrap">
                  <table className="hms-table">
                    <thead><tr><th>Date</th><th>Name</th><th>Phone</th><th>Subject</th><th>Message</th></tr></thead>
                    <tbody>
                      ${!enquiries.length
                        ? html`<tr><td colSpan="5" className="hms-empty-cell">No enquiries yet.</td></tr>`
                        : enquiries.map(
                            (e) => html`
                              <tr key=${e.id}>
                                <td className="hms-mono">${e.createdAt?.slice(0, 10)}</td>
                                <td><strong>${e.name}</strong></td>
                                <td>${e.phone}</td>
                                <td>${e.subject || "General"}</td>
                                <td>${e.message}</td>
                              </tr>
                            `
                          )}
                    </tbody>
                  </table>
                </div>
              </fieldset>
            </div>`
          : null}

        ${tab === "operations"
          ? html`<${window.PrayamTeacherPanel}
              currentUser=${currentUser}
              data=${data}
              onRefreshPublic=${onRefreshPublic}
              onToast=${onToast}
            />`
          : null}

        ${tab === "gdrive"
          ? html`<div className="hms-stack">
              <fieldset className="hms-fieldset">
                <legend>Google Drive Storage API v3 Connection</legend>
                <div className="hms-alert-strip">
                  <strong>Connection Status:</strong>${" "}
                  ${driveConnected
                    ? "CONNECTED TO GOOGLE DRIVE (OAuth 2.0 Active)."
                    : window.PrayamGoogleDrive.isConfigured(driveCfg)
                    ? "CLIENT ID READY â€” Click Connect Google Drive to authorize this session."
                    : "NOT CONFIGURED â€” Paste your Google Cloud OAuth 2.0 Web Client ID below or in google-drive-config.js."}
                </div>

                <div className="hms-form-grid">
                  <div className="form-group">
                    <label>Google OAuth 2.0 Web Client ID</label>
                    <input
                      type="text"
                      value=${driveCfg.clientId || ""}
                      onInput=${(e) => setDriveCfg({ ...driveCfg, clientId: e.target.value })}
                      placeholder="1234567890-xxxx.apps.googleusercontent.com"
                    />
                  </div>
                  <div className="form-group">
                    <label>Target Drive Folder Name</label>
                    <input
                      type="text"
                      value=${driveCfg.folderName || "Prayam Mathematics Classes"}
                      onInput=${(e) => setDriveCfg({ ...driveCfg, folderName: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Specific Folder ID (Optional)</label>
                    <input
                      type="text"
                      value=${driveCfg.folderId || ""}
                      onInput=${(e) => setDriveCfg({ ...driveCfg, folderId: e.target.value })}
                      placeholder="Leave blank to auto-create folder"
                    />
                  </div>
                </div>

                <label className="hms-check-label" style=${{ marginBottom: "14px" }}>
                  <input
                    type="checkbox"
                    checked=${driveCfg.makeUploadsPublic !== false}
                    onChange=${(e) => setDriveCfg({ ...driveCfg, makeUploadsPublic: e.target.checked })}
                  />
                  <span>Make uploaded study PDFs / photos readable via link ("anyone with link")</span>
                </label>

                <div className="inline-actions">
                  <button
                    type="button"
                    className="hms-btn hms-btn-primary"
                    onClick=${() => saveSection("googleDrive", driveCfg, "Google Drive Settings")}
                  >
                    Save Drive Config
                  </button>
                  <button
                    type="button"
                    className="hms-btn hms-btn-teal"
                    onClick=${async () => {
                      try {
                        await window.PrayamGoogleDrive.connect(driveCfg);
                        setDriveConnected(true);
                        onToast && onToast("Connected to Google Drive!", "success");
                        const list = await window.PrayamGoogleDrive.listFiles(driveCfg);
                        setDriveFiles(list);
                      } catch (err) {
                        onToast && onToast(err.message || "Google Drive connection failed.", "error");
                      }
                    }}
                  >
                    ${driveConnected ? "Reconnect Google Drive" : "Connect Google Drive"}
                  </button>
                  ${driveConnected
                    ? html`<button
                        type="button"
                        className="hms-btn hms-btn-danger"
                        onClick=${() => {
                          window.PrayamGoogleDrive.disconnect();
                          setDriveConnected(false);
                          setDriveFiles([]);
                          onToast && onToast("Disconnected Google Drive.", "info");
                        }}
                      >
                        Disconnect
                      </button>`
                    : null}
                </div>
              </fieldset>

              <fieldset className="hms-fieldset">
                <legend>Upload Files & Database Backup to Google Drive</legend>
                <div className="hms-form-grid" style=${{ alignItems: "end" }}>
                  <div className="form-group">
                    <label>Select PDF, Worksheet, or Image to Store on Google Drive</label>
                    <input
                      type="file"
                      onChange=${(e) => setDriveUploadFile(e.target.files?.[0] || null)}
                    />
                  </div>
                  <div className="inline-actions" style=${{ marginBottom: "18px" }}>
                    <button
                      type="button"
                      className="hms-btn hms-btn-primary"
                      onClick=${async () => {
                        try {
                          const res = await window.PrayamGoogleDrive.uploadFile(
                            driveUploadFile,
                            driveCfg,
                            driveCfg.makeUploadsPublic !== false
                          );
                          onToast && onToast(`Uploaded ${res.name} to Google Drive!`, "success");
                          setDriveUploadFile(null);
                          const list = await window.PrayamGoogleDrive.listFiles(driveCfg);
                          setDriveFiles(list);
                        } catch (err) {
                          onToast && onToast(err.message, "error");
                        }
                      }}
                    >
                      Upload to Google Drive
                    </button>
                    <button
                      type="button"
                      className="hms-btn hms-btn-outline"
                      onClick=${async () => {
                        try {
                          const fname = `prayam-backup-${new Date().toISOString().slice(0, 10)}.json`;
                          await window.PrayamGoogleDrive.uploadJsonBackup(fname, data, driveCfg);
                          onToast && onToast(`Backup ${fname} saved to Google Drive!`, "success");
                          const list = await window.PrayamGoogleDrive.listFiles(driveCfg);
                          setDriveFiles(list);
                        } catch (err) {
                          onToast && onToast(err.message, "error");
                        }
                      }}
                    >
                      Backup Site JSON to Drive
                    </button>
                  </div>
                </div>

                <div className="hms-table-wrap" style=${{ marginTop: "12px" }}>
                  <table className="hms-table">
                    <thead><tr><th>File Name</th><th>Type</th><th>Direct Download Link</th><th>Drive View</th></tr></thead>
                    <tbody>
                      ${!driveFiles.length
                        ? html`<tr><td colSpan="4" className="hms-empty-cell">Connect Google Drive above to list and manage files in your institute folder.</td></tr>`
                        : driveFiles.map(
                            (f) => html`
                              <tr key=${f.id}>
                                <td><strong>${f.name}</strong></td>
                                <td className="hms-mono">${f.mimeType}</td>
                                <td className="hms-mono"><a href=${f.directDownloadUrl} target="_blank" rel="noopener noreferrer">Direct Link â†—</a></td>
                                <td><a href=${f.webViewLink} target="_blank" rel="noopener noreferrer" className="hms-btn hms-btn-outline">Open in Drive</a></td>
                              </tr>
                            `
                          )}
                    </tbody>
                  </table>
                </div>
              </fieldset>

              <fieldset className="hms-fieldset">
                <legend>Quick Google Drive Link Converter (Works Without OAuth)</legend>
                <div className="hms-form-grid" style=${{ alignItems: "end" }}>
                  <div className="form-group">
                    <label>Paste Google Drive Share URL</label>
                    <input
                      type="url"
                      value=${driveShareInput}
                      onInput=${(e) => setDriveShareInput(e.target.value)}
                      placeholder="https://drive.google.com/file/d/FILE_ID/view?usp=sharing"
                    />
                  </div>
                  <button
                    type="button"
                    className="hms-btn hms-btn-primary"
                    style=${{ marginBottom: "18px" }}
                    onClick=${() => setDriveConverted(window.PrayamGoogleDrive.convertShareUrl(driveShareInput))}
                  >
                    Convert to Direct URL
                  </button>
                </div>
                ${driveConverted && driveConverted.id
                  ? html`<div className="hms-alert-strip">
                      <div><strong>Direct Download URL (for PDFs/Notes):</strong> <code>${driveConverted.directDownloadUrl}</code></div>
                      <div><strong>Direct Image URL (for Gallery/Achievers):</strong> <code>${driveConverted.directImageUrl}</code></div>
                    </div>`
                  : null}
              </fieldset>
            </div>`
          : null}
      </div>
    `;

    if (embedded) {
      return html`
        <div>
          <div className="portal-tabs" style=${{ marginBottom: "18px" }}>
            ${menuGroups.flatMap((g) => g.items).map(
              (item) => html`
                <button
                  key=${item.id}
                  type="button"
                  className=${"portal-tab " + (tab === item.id ? "active" : "")}
                  onClick=${() => setTab(item.id)}
                >
                  ${item.label}
                </button>
              `
            )}
          </div>
          ${workspaceContent}
        </div>
      `;
    }

    return html`
      <div className="hms-shell">
        <aside className="hms-sidebar">
          <div className="hms-sidebar-brand">
            <img
              src=${branding.emblemUrl || "Prayam Classes Archer Emblem.png"}
              alt="Prayam Emblem"
              className="hms-brand-logo"
            />
            <div>
              <strong>PRAYAM HMS</strong>
              <small>ADMINISTRATION DESK</small>
            </div>
          </div>

          <div className="hms-sidebar-status">
            <span className=${"hms-dot " + (maintenance.offlineMode ? "dot-red" : "dot-green")}></span>
            <span>${maintenance.offlineMode ? "SITE OFFLINE" : "SERVER ONLINE"}</span>
          </div>

          <nav className="hms-nav">
            ${menuGroups.map(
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
                        ${item.badge ? html`<span className="hms-nav-badge">${item.badge}</span>` : null}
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
                PRAYAM INSTITUTE ERP / ADMIN PANEL / <span>${tab.toUpperCase()}</span>
              </div>
              <strong>${currentUser.fullName || currentUser.email}</strong>
              <small> â€¢ Role: ${currentUser.role} â€¢ ${isLiveFb ? "Cloud Firestore" : "Local Storage"}</small>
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

          <div className="hms-workspace">${workspaceContent}</div>
        </div>
      </div>
    `;
  }

  window.PrayamAdminDashboard = AdminDashboard;
})();

