/**
 * Teacher Panel — Admissions Review, Student Roster & Accounts, Materials, Videos, Groups, Announcements, Tests & Grading
 */
(function () {
  const { useState, useEffect } = React;
  const html = window.PrayamHtml;
  const { StatusBadge } = window.PrayamSharedUI;

  function TeacherPanel({ currentUser, data, onRefreshPublic, onToast }) {
    const perms = currentUser?.permissions || {};
    const isStaffAdmin =
      currentUser?.role === "admin" || currentUser?.role === "advanced_admin";

    const canAdmissions = isStaffAdmin || perms.manageAdmissions !== false;
    const canStudents = isStaffAdmin || perms.manageStudents !== false;
    const canMaterials = isStaffAdmin || perms.manageMaterials !== false;
    const canTests = isStaffAdmin || perms.manageTests !== false;

    const [tab, setTab] = useState("admissions");
    const [admissions, setAdmissions] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [students, setStudents] = useState([]);
    const [groups, setGroups] = useState([]);
    const [materials, setMaterials] = useState([]);
    const [announcements, setAnnouncements] = useState([]);
    const [tests, setTests] = useState([]);
    const [submissions, setSubmissions] = useState([]);
    const [classFilter, setClassFilter] = useState("All");
    const [remarksMap, setRemarksMap] = useState({});

    // Forms state
    const [newStudent, setNewStudent] = useState({
      fullName: "",
      email: "",
      password: "",
      studentClass: "Class 10",
      course: data.courses?.[0]?.title || "",
      phone: "",
      groupId: "",
      applicationId: ""
    });
    const [matForm, setMatForm] = useState({
      title: "",
      classLevel: "Class 10",
      topic: "",
      type: "PDF Notes",
      fileUrl: ""
    });
    const [matFile, setMatFile] = useState(null);
    const [vidForm, setVidForm] = useState({
      title: "",
      classLevel: "Class 10",
      topic: "",
      youtubeUrl: "",
      description: ""
    });
    const [grpForm, setGrpForm] = useState({
      name: "",
      classLevel: "Class 10",
      schedule: "",
      description: ""
    });
    const [annForm, setAnnForm] = useState({
      title: "",
      classLevel: "All Classes",
      audience: "public",
      body: ""
    });
    const [testForm, setTestForm] = useState({
      title: "",
      classLevel: "Class 10",
      topic: "",
      durationMinutes: 30,
      questions: [{ question: "", options: ["", "", "", ""], correctIndex: 0, marks: 5 }]
    });
    const [gradeDraft, setGradeDraft] = useState({});

    async function loadAll() {
      try {
        const [adm, ntf, stu, grp, mat, ann, tst, sub] = await Promise.all([
          window.PrayamBackend.listAdmissions(),
          window.PrayamBackend.listNotifications(),
          window.PrayamBackend.listStudents(),
          window.PrayamBackend.listGroups(),
          window.PrayamBackend.listMaterials(),
          window.PrayamBackend.listAllAnnouncements(),
          window.PrayamBackend.listTests(),
          window.PrayamBackend.listSubmissions()
        ]);
        setAdmissions(adm);
        setNotifications(ntf);
        setStudents(stu);
        setGroups(grp);
        setMaterials(mat);
        setAnnouncements(ann);
        setTests(tst);
        setSubmissions(sub);
      } catch (err) {
        onToast && onToast(err.message || "Error loading teacher data.", "error");
      }
    }

    useEffect(() => {
      loadAll();
    }, []);

    async function handleStatusChange(appId, status) {
      try {
        await window.PrayamBackend.updateAdmissionStatus(
          appId,
          status,
          remarksMap[appId] || "",
          currentUser
        );
        onToast && onToast(`Application ${appId} marked as ${status}.`, "success");
        loadAll();
      } catch (err) {
        onToast && onToast(err.message || "Failed to update status.", "error");
      }
    }

    function prefillStudentFromAdmission(adm) {
      setNewStudent({
        fullName: adm.studentName,
        email: "",
        password: "",
        studentClass: adm.studentClass,
        course: adm.course,
        phone: adm.contactNumber,
        photoUrl: adm.photoUrl || "",
        groupId: "",
        applicationId: adm.applicationId
      });
      setTab("students");
      onToast && onToast(`Loaded ${adm.studentName} into Student Account Creation (auto-links course group).`, "info");
    }

    async function handleCreateStudent(e) {
      e.preventDefault();
      try {
        await window.PrayamBackend.createPortalAccount(
          { ...newStudent, role: "student" },
          currentUser
        );
        onToast && onToast("Student account created & activated!", "success");
        setNewStudent({
          fullName: "",
          email: "",
          password: "",
          studentClass: "Class 10",
          course: data.courses?.[0]?.title || "",
          phone: "",
          groupId: "",
          applicationId: ""
        });
        loadAll();
      } catch (err) {
        onToast && onToast(err.message || "Could not create student account.", "error");
      }
    }

    async function handleUploadMaterial(e) {
      e.preventDefault();
      try {
        let finalForm = { ...matForm };
        if (finalForm.fileUrl && finalForm.fileUrl.includes("drive.google.com/file/d/")) {
          finalForm.fileUrl = window.PrayamGoogleDrive.convertShareUrl(finalForm.fileUrl).directDownloadUrl;
        }
        await window.PrayamBackend.saveMaterial(finalForm, matFile, currentUser);
        onToast && onToast("Study material uploaded!", "success");
        setMatForm({ title: "", classLevel: "Class 10", topic: "", type: "PDF Notes", fileUrl: "" });
        setMatFile(null);
        loadAll();
      } catch (err) {
        onToast && onToast(err.message || "Failed to upload material.", "error");
      }
    }

    async function handleUploadMaterialToDrive() {
      if (!matFile || !matForm.title) {
        onToast && onToast("Enter a title and choose a file first.", "error");
        return;
      }
      try {
        const driveCfg = data.siteConfig?.googleDrive || {};
        if (!window.PrayamGoogleDrive.isConnected()) {
          await window.PrayamGoogleDrive.connect(driveCfg);
        }
        const uploaded = await window.PrayamGoogleDrive.uploadFile(matFile, driveCfg, true);
        await window.PrayamBackend.saveMaterial(
          { ...matForm, fileUrl: uploaded.directDownloadUrl, fileName: uploaded.name },
          null,
          currentUser
        );
        onToast && onToast("Material uploaded to Google Drive & published!", "success");
        setMatForm({ title: "", classLevel: "Class 10", topic: "", type: "PDF Notes", fileUrl: "" });
        setMatFile(null);
        loadAll();
      } catch (err) {
        onToast && onToast(err.message || "Google Drive upload failed.", "error");
      }
    }

    async function handleAddVideo(e) {
      e.preventDefault();
      try {
        await window.PrayamBackend.saveCollectionItem("videos", vidForm, currentUser);
        onToast && onToast("Educational video published!", "success");
        setVidForm({ title: "", classLevel: "Class 10", topic: "", youtubeUrl: "", description: "" });
        onRefreshPublic && onRefreshPublic();
      } catch (err) {
        onToast && onToast(err.message || "Failed to add video.", "error");
      }
    }

    async function handleCreateGroup(e) {
      e.preventDefault();
      try {
        await window.PrayamBackend.saveGroup(grpForm, currentUser);
        onToast && onToast("Class-wise group created!", "success");
        setGrpForm({ name: "", classLevel: "Class 10", schedule: "", description: "" });
        loadAll();
      } catch (err) {
        onToast && onToast(err.message || "Failed to create group.", "error");
      }
    }

    async function handlePublishAnnouncement(e) {
      e.preventDefault();
      try {
        await window.PrayamBackend.saveCollectionItem(
          "announcements",
          { ...annForm, date: new Date().toISOString().slice(0, 10) },
          currentUser
        );
        onToast && onToast("Announcement published!", "success");
        setAnnForm({ title: "", classLevel: "All Classes", audience: "public", body: "" });
        loadAll();
        onRefreshPublic && onRefreshPublic();
      } catch (err) {
        onToast && onToast(err.message || "Failed to publish announcement.", "error");
      }
    }

    async function handleCreateTest(e) {
      e.preventDefault();
      const totalMarks = testForm.questions.reduce((acc, q) => acc + Number(q.marks || 0), 0);
      try {
        await window.PrayamBackend.saveTest(
          { ...testForm, totalMarks, published: true },
          currentUser
        );
        onToast && onToast("Test created and assigned!", "success");
        setTestForm({
          title: "",
          classLevel: "Class 10",
          topic: "",
          durationMinutes: 30,
          questions: [{ question: "", options: ["", "", "", ""], correctIndex: 0, marks: 5 }]
        });
        loadAll();
      } catch (err) {
        onToast && onToast(err.message || "Failed to create test.", "error");
      }
    }

    const filteredStudents =
      classFilter === "All"
        ? students
        : students.filter((s) => s.studentClass === classFilter);

    const unreadNotifs = notifications.filter((n) => !n.read).length;

    return html`
      <div className="portal-body">
        <div className="portal-tabs">
          <button type="button" className=${"portal-tab " + (tab === "admissions" ? "active" : "")} onClick=${() => setTab("admissions")}>
            Admissions (${admissions.length})${unreadNotifs ? ` • ${unreadNotifs} New` : ""}
          </button>
          <button type="button" className=${"portal-tab " + (tab === "students" ? "active" : "")} onClick=${() => setTab("students")}>
            Students & Accounts (${students.length})
          </button>
          <button type="button" className=${"portal-tab " + (tab === "materials" ? "active" : "")} onClick=${() => setTab("materials")}>
            Materials & PDFs (${materials.length})
          </button>
          <button type="button" className=${"portal-tab " + (tab === "videos" ? "active" : "")} onClick=${() => setTab("videos")}>
            Videos (${(data.videos || []).length})
          </button>
          <button type="button" className=${"portal-tab " + (tab === "groups" ? "active" : "")} onClick=${() => setTab("groups")}>
            Class Groups (${groups.length})
          </button>
          <button type="button" className=${"portal-tab " + (tab === "announcements" ? "active" : "")} onClick=${() => setTab("announcements")}>
            Announcements
          </button>
          <button type="button" className=${"portal-tab " + (tab === "tests" ? "active" : "")} onClick=${() => setTab("tests")}>
            Tests & Results
          </button>
        </div>

        ${tab === "admissions"
          ? html`<div className="panel-stack">
              ${!canAdmissions
                ? html`<div className="alert-error">Your teacher account does not have admission review permission.</div>`
                : html`<div>
                    ${notifications.length
                      ? html`<div className="panel-card">
                          <h3>Recent Notifications</h3>
                          <div className="resource-list">
                            ${notifications.slice(0, 5).map(
                              (n) => html`
                                <div key=${n.id} className="resource-row">
                                  <div>
                                    <strong>${n.title}</strong>
                                    <small style=${{ display: "block" }}>${n.body}</small>
                                  </div>
                                  ${!n.read
                                    ? html`<button
                                        type="button"
                                        className="btn btn-outline"
                                        onClick=${async () => {
                                          await window.PrayamBackend.markNotificationRead(n.id);
                                          loadAll();
                                        }}
                                      >
                                        Mark Read
                                      </button>`
                                    : html`<span className="muted-tag">Read</span>`}
                                </div>
                              `
                            )}
                          </div>
                        </div>`
                      : null}

                    <div className="panel-card" style=${{ marginTop: "20px" }}>
                      <h3>Student Admission Applications</h3>
                      ${!admissions.length
                        ? html`<p className="empty-state">No online admission applications submitted yet.</p>`
                        : html`<div className="resource-list">
                            ${admissions.map(
                              (a) => html`
                                <div key=${a.applicationId} className="admission-review-card">
                                  <div className="admission-review-top">
                                    <div>
                                      <small>${a.applicationId} • ${a.createdAt?.slice(0, 10)}</small>
                                      <h4>${a.studentName} (${a.studentClass})</h4>
                                      <p>
                                        Course: <strong>${a.course}</strong> • Board: ${a.board} • School: ${a.schoolName}
                                      </p>
                                      <p>
                                        Parent: ${a.parentName} • Phone: ${a.contactNumber} / Parent: ${a.parentContactNumber}
                                      </p>
                                      <p>Marks: ${a.previousMarks} • Address: ${a.address}</p>
                                      ${a.message ? html`<p>Message: "${a.message}"</p>` : null}
                                    </div>
                                    <div style=${{ textAlign: "right" }}>
                                      <${StatusBadge} status=${a.status} />
                                      ${a.photoUrl
                                        ? html`<img src=${a.photoUrl} alt="Applicant" className="applicant-thumb" />`
                                        : null}
                                    </div>
                                  </div>

                                  <div className="admission-review-actions">
                                    <input
                                      type="text"
                                      placeholder="Review remarks (shown to applicant on status check)..."
                                      value=${remarksMap[a.applicationId] ?? a.remarks ?? ""}
                                      onInput=${(e) =>
                                        setRemarksMap({ ...remarksMap, [a.applicationId]: e.target.value })
                                      }
                                    />
                                    <button
                                      type="button"
                                      className="btn btn-outline"
                                      onClick=${() => handleStatusChange(a.applicationId, "Under Review")}
                                    >
                                      Under Review
                                    </button>
                                    <button
                                      type="button"
                                      className="btn btn-primary"
                                      onClick=${() => handleStatusChange(a.applicationId, "Approved")}
                                    >
                                      Approve
                                    </button>
                                    <button
                                      type="button"
                                      className="btn btn-danger"
                                      onClick=${() => handleStatusChange(a.applicationId, "Rejected")}
                                    >
                                      Reject
                                    </button>
                                    ${a.status === "Approved" && !a.studentAccountCreated
                                      ? html`<button
                                          type="button"
                                          className="btn btn-gold"
                                          onClick=${() => prefillStudentFromAdmission(a)}
                                        >
                                          Create Student Account →
                                        </button>`
                                      : null}
                                  </div>
                                </div>
                              `
                            )}
                          </div>`}
                    </div>
                  </div>`}
            </div>`
          : null}

        ${tab === "students"
          ? html`<div className="panel-stack">
              ${!canStudents
                ? html`<div className="alert-error">You do not have permission to manage student accounts.</div>`
                : html`<div className="panel-card">
                    <h3>Create / Activate Student Portal Account</h3>
                    <p className="muted-help">
                      Student accounts are created only by authorized institute staff (never automatically upon admission form submission).
                    </p>
                    <form onSubmit=${handleCreateStudent}>
                      <div className="form-row">
                        <div className="form-group">
                          <label>Student Full Name *</label>
                          <input
                            type="text"
                            required
                            value=${newStudent.fullName}
                            onInput=${(e) => setNewStudent({ ...newStudent, fullName: e.target.value })}
                          />
                        </div>
                        <div className="form-group">
                          <label>Login Email *</label>
                          <input
                            type="email"
                            required
                            value=${newStudent.email}
                            onInput=${(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                            placeholder="student@example.com"
                          />
                        </div>
                      </div>
                      <div className="form-row">
                        <div className="form-group">
                          <label>Temporary Password *</label>
                          <input
                            type="password"
                            required
                            minLength="6"
                            value=${newStudent.password}
                            onInput=${(e) => setNewStudent({ ...newStudent, password: e.target.value })}
                          />
                        </div>
                        <div className="form-group">
                          <label>Class *</label>
                          <select
                            value=${newStudent.studentClass}
                            onChange=${(e) => setNewStudent({ ...newStudent, studentClass: e.target.value })}
                          >
                            ${["Class 6", "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12"].map(
                              (c) => html`<option key=${c} value=${c}>${c}</option>`
                            )}
                          </select>
                        </div>
                      </div>
                      <div className="form-row">
                        <div className="form-group">
                          <label>Course</label>
                          <select
                            value=${newStudent.course}
                            onChange=${(e) => setNewStudent({ ...newStudent, course: e.target.value })}
                          >
                            ${(data.courses || []).map((c) => html`<option key=${c.id} value=${c.title}>${c.title}</option>`)}
                          </select>
                        </div>
                        <div className="form-group">
                          <label>Class Group</label>
                          <select
                            value=${newStudent.groupId}
                            onChange=${(e) => setNewStudent({ ...newStudent, groupId: e.target.value })}
                          >
                            <option value="">None</option>
                            ${groups.map((g) => html`<option key=${g.id} value=${g.id}>${g.name}</option>`)}
                          </select>
                        </div>
                      </div>
                      <button type="submit" className="btn btn-primary">Create & Activate Student Account</button>
                    </form>
                  </div>`}

              <div className="panel-card">
                <div className="panel-card-header">
                  <h3>Class-Wise Student Roster</h3>
                  <select
                    className="filter-select"
                    value=${classFilter}
                    onChange=${(e) => setClassFilter(e.target.value)}
                  >
                    <option value="All">All Classes</option>
                    ${["Class 6", "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12"].map(
                      (c) => html`<option key=${c} value=${c}>${c}</option>`
                    )}
                  </select>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Student ID</th>
                        <th>Name</th>
                        <th>Class / Course</th>
                        <th>Phone</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${filteredStudents.map(
                        (s) => html`
                          <tr key=${s.id}>
                            <td>${s.studentId || "—"}</td>
                            <td><strong>${s.fullName}</strong><br /><small>${s.email}</small></td>
                            <td>${s.studentClass}<br /><small>${s.course}</small></td>
                            <td>${s.phone || "—"}</td>
                            <td><${StatusBadge} status=${s.status || "active"} /></td>
                            <td>
                              <button
                                type="button"
                                className="btn btn-outline"
                                onClick=${async () => {
                                  const next = s.status === "active" ? "inactive" : "active";
                                  await window.PrayamBackend.updateUserAccount(s.uid || s.id, { status: next }, currentUser);
                                  loadAll();
                                }}
                              >
                                ${s.status === "active" ? "Deactivate" : "Activate"}
                              </button>
                            </td>
                          </tr>
                        `
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>`
          : null}

        ${tab === "materials"
          ? html`<div className="panel-stack">
              ${canMaterials
                ? html`<div className="panel-card">
                    <h3>Upload Study Material / PDF Notes / Worksheet</h3>
                    <form onSubmit=${handleUploadMaterial}>
                      <div className="form-row">
                        <div className="form-group">
                          <label>Title *</label>
                          <input
                            type="text"
                            required
                            value=${matForm.title}
                            onInput=${(e) => setMatForm({ ...matForm, title: e.target.value })}
                          />
                        </div>
                        <div className="form-group">
                          <label>Class *</label>
                          <select
                            value=${matForm.classLevel}
                            onChange=${(e) => setMatForm({ ...matForm, classLevel: e.target.value })}
                          >
                            ${["All Classes", "Class 6", "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12"].map(
                              (c) => html`<option key=${c} value=${c}>${c}</option>`
                            )}
                          </select>
                        </div>
                      </div>
                      <div className="form-row">
                        <div className="form-group">
                          <label>Topic *</label>
                          <input
                            type="text"
                            required
                            value=${matForm.topic}
                            onInput=${(e) => setMatForm({ ...matForm, topic: e.target.value })}
                          />
                        </div>
                        <div className="form-group">
                          <label>Material Type</label>
                          <select
                            value=${matForm.type}
                            onChange=${(e) => setMatForm({ ...matForm, type: e.target.value })}
                          >
                            <option value="PDF Notes">PDF Notes</option>
                            <option value="Worksheet">Worksheet</option>
                            <option value="Practice Paper">Practice Paper</option>
                            <option value="Formula Sheet">Formula Sheet</option>
                          </select>
                        </div>
                      </div>
                      <div className="form-row">
                        <div className="form-group">
                          <label>Upload PDF / Document</label>
                          <input
                            type="file"
                            accept=".pdf,.doc,.docx,.txt,image/*"
                            onChange=${(e) => setMatFile(e.target.files?.[0] || null)}
                          />
                        </div>
                        <div className="form-group">
                          <label>Or External / Google Drive Share URL</label>
                          <input
                            type="url"
                            value=${matForm.fileUrl}
                            onInput=${(e) => setMatForm({ ...matForm, fileUrl: e.target.value })}
                            placeholder="https://drive.google.com/file/d/... or https://..."
                          />
                        </div>
                      </div>
                      <div className="inline-actions">
                        <button type="submit" className="btn btn-primary">Publish Study Material (Firebase)</button>
                        <button
                          type="button"
                          className="btn btn-outline"
                          onClick=${handleUploadMaterialToDrive}
                        >
                          Upload to Google Drive & Publish
                        </button>
                      </div>
                    </form>
                  </div>`
                : null}

              <div className="panel-card">
                <h3>Published Study Materials</h3>
                <div className="resource-list">
                  ${materials.map(
                    (m) => html`
                      <div key=${m.id} className="resource-row">
                        <div>
                          <span className="badge-gold">${m.classLevel} • ${m.type}</span>
                          <h4>${m.title}</h4>
                          <small>${m.topic} • ${m.fileName || "Link"}</small>
                        </div>
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick=${async () => {
                            await window.PrayamBackend.deleteMaterial(m.id, currentUser);
                            loadAll();
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    `
                  )}
                </div>
              </div>
            </div>`
          : null}

        ${tab === "videos"
          ? html`<div className="panel-stack">
              <div className="panel-card">
                <h3>Add Educational YouTube Video</h3>
                <form onSubmit=${handleAddVideo}>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Video Title *</label>
                      <input
                        type="text"
                        required
                        value=${vidForm.title}
                        onInput=${(e) => setVidForm({ ...vidForm, title: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label>Class *</label>
                      <select
                        value=${vidForm.classLevel}
                        onChange=${(e) => setVidForm({ ...vidForm, classLevel: e.target.value })}
                      >
                        ${["Class 6", "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12", "Competitive"].map(
                          (c) => html`<option key=${c} value=${c}>${c}</option>`
                        )}
                      </select>
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Topic *</label>
                      <input
                        type="text"
                        required
                        value=${vidForm.topic}
                        onInput=${(e) => setVidForm({ ...vidForm, topic: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label>YouTube Video URL *</label>
                      <input
                        type="url"
                        required
                        value=${vidForm.youtubeUrl}
                        onInput=${(e) => setVidForm({ ...vidForm, youtubeUrl: e.target.value })}
                        placeholder="https://www.youtube.com/watch?v=..."
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <textarea
                      rows="2"
                      value=${vidForm.description}
                      onInput=${(e) => setVidForm({ ...vidForm, description: e.target.value })}
                    ></textarea>
                  </div>
                  <button type="submit" className="btn btn-primary">Add Video to Library</button>
                </form>
              </div>

              <div className="panel-card">
                <h3>Video Library</h3>
                <div className="resource-list">
                  ${(data.videos || []).map(
                    (v) => html`
                      <div key=${v.id} className="resource-row">
                        <div>
                          <span className="badge-gold">${v.classLevel} • ${v.topic}</span>
                          <h4>${v.title}</h4>
                          <small>${v.youtubeUrl || "No YouTube link yet"}</small>
                        </div>
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick=${async () => {
                            await window.PrayamBackend.deleteCollectionItem("videos", v.id, currentUser);
                            onRefreshPublic && onRefreshPublic();
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    `
                  )}
                </div>
              </div>
            </div>`
          : null}

        ${tab === "groups"
          ? html`<div className="panel-stack">
              <div className="panel-card">
                <h3>Create Class-Wise Group / Batch</h3>
                <form onSubmit=${handleCreateGroup}>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Group Name *</label>
                      <input
                        type="text"
                        required
                        value=${grpForm.name}
                        onInput=${(e) => setGrpForm({ ...grpForm, name: e.target.value })}
                        placeholder="e.g. Class 10 Evening Batch"
                      />
                    </div>
                    <div className="form-group">
                      <label>Class *</label>
                      <select
                        value=${grpForm.classLevel}
                        onChange=${(e) => setGrpForm({ ...grpForm, classLevel: e.target.value })}
                      >
                        ${["Class 6", "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12"].map(
                          (c) => html`<option key=${c} value=${c}>${c}</option>`
                        )}
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Schedule</label>
                    <input
                      type="text"
                      value=${grpForm.schedule}
                      onInput=${(e) => setGrpForm({ ...grpForm, schedule: e.target.value })}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary">Create Group</button>
                </form>
              </div>
              <div className="panel-card">
                <h3>Active Class Groups</h3>
                <div className="resource-list">
                  ${groups.map(
                    (g) => html`
                      <div key=${g.id} className="resource-row">
                        <div>
                          <span className="badge-gold">${g.classLevel}</span>
                          <h4>${g.name}</h4>
                          <small>${g.schedule}</small>
                        </div>
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick=${async () => {
                            await window.PrayamBackend.deleteGroup(g.id, currentUser);
                            loadAll();
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    `
                  )}
                </div>
              </div>
            </div>`
          : null}

        ${tab === "announcements"
          ? html`<div className="panel-stack">
              <div className="panel-card">
                <h3>Publish Announcement</h3>
                <form onSubmit=${handlePublishAnnouncement}>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Title *</label>
                      <input
                        type="text"
                        required
                        value=${annForm.title}
                        onInput=${(e) => setAnnForm({ ...annForm, title: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label>Class</label>
                      <select
                        value=${annForm.classLevel}
                        onChange=${(e) => setAnnForm({ ...annForm, classLevel: e.target.value })}
                      >
                        ${["All Classes", "Class 6", "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12"].map(
                          (c) => html`<option key=${c} value=${c}>${c}</option>`
                        )}
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Visibility</label>
                    <select
                      value=${annForm.audience}
                      onChange=${(e) => setAnnForm({ ...annForm, audience: e.target.value })}
                    >
                      <option value="public">Public Website + Student Portal</option>
                      <option value="students_only">Student Portal Only</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Announcement Text *</label>
                    <textarea
                      rows="3"
                      required
                      value=${annForm.body}
                      onInput=${(e) => setAnnForm({ ...annForm, body: e.target.value })}
                    ></textarea>
                  </div>
                  <button type="submit" className="btn btn-primary">Publish Announcement</button>
                </form>
              </div>
              <div className="panel-card">
                <h3>Published Announcements</h3>
                <div className="resource-list">
                  ${announcements.map(
                    (a) => html`
                      <div key=${a.id} className="resource-row">
                        <div>
                          <span className="badge-gold">${a.classLevel} • ${a.audience}</span>
                          <h4>${a.title}</h4>
                          <p>${a.body}</p>
                        </div>
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick=${async () => {
                            await window.PrayamBackend.deleteCollectionItem("announcements", a.id, currentUser);
                            loadAll();
                            onRefreshPublic && onRefreshPublic();
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    `
                  )}
                </div>
              </div>
            </div>`
          : null}

        ${tab === "tests"
          ? html`<div className="panel-stack">
              ${canTests
                ? html`<div className="panel-card">
                    <h3>Create Test & Questions</h3>
                    <form onSubmit=${handleCreateTest}>
                      <div className="form-row">
                        <div className="form-group">
                          <label>Test Title *</label>
                          <input
                            type="text"
                            required
                            value=${testForm.title}
                            onInput=${(e) => setTestForm({ ...testForm, title: e.target.value })}
                          />
                        </div>
                        <div className="form-group">
                          <label>Class *</label>
                          <select
                            value=${testForm.classLevel}
                            onChange=${(e) => setTestForm({ ...testForm, classLevel: e.target.value })}
                          >
                            ${["Class 6", "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12"].map(
                              (c) => html`<option key=${c} value=${c}>${c}</option>`
                            )}
                          </select>
                        </div>
                      </div>
                      <div className="form-row">
                        <div className="form-group">
                          <label>Topic *</label>
                          <input
                            type="text"
                            required
                            value=${testForm.topic}
                            onInput=${(e) => setTestForm({ ...testForm, topic: e.target.value })}
                          />
                        </div>
                        <div className="form-group">
                          <label>Duration (Minutes)</label>
                          <input
                            type="number"
                            min="5"
                            value=${testForm.durationMinutes}
                            onInput=${(e) => setTestForm({ ...testForm, durationMinutes: Number(e.target.value) })}
                          />
                        </div>
                      </div>

                      ${testForm.questions.map(
                        (q, qIdx) => html`
                          <div key=${qIdx} className="question-builder-box">
                            <div className="form-row">
                              <div className="form-group">
                                <label>Question ${qIdx + 1} *</label>
                                <input
                                  type="text"
                                  required
                                  value=${q.question}
                                  onInput=${(e) => {
                                    const copy = [...testForm.questions];
                                    copy[qIdx].question = e.target.value;
                                    setTestForm({ ...testForm, questions: copy });
                                  }}
                                />
                              </div>
                              <div className="form-group">
                                <label>Marks</label>
                                <input
                                  type="number"
                                  min="1"
                                  value=${q.marks}
                                  onInput=${(e) => {
                                    const copy = [...testForm.questions];
                                    copy[qIdx].marks = Number(e.target.value);
                                    setTestForm({ ...testForm, questions: copy });
                                  }}
                                />
                              </div>
                            </div>
                            <div className="form-row">
                              ${q.options.map(
                                (opt, oIdx) => html`
                                  <div key=${oIdx} className="form-group">
                                    <label>Option ${oIdx + 1}</label>
                                    <input
                                      type="text"
                                      required
                                      value=${opt}
                                      onInput=${(e) => {
                                        const copy = [...testForm.questions];
                                        copy[qIdx].options[oIdx] = e.target.value;
                                        setTestForm({ ...testForm, questions: copy });
                                      }}
                                    />
                                  </div>
                                `
                              )}
                            </div>
                            <div className="form-group">
                              <label>Correct Option</label>
                              <select
                                value=${q.correctIndex}
                                onChange=${(e) => {
                                  const copy = [...testForm.questions];
                                  copy[qIdx].correctIndex = Number(e.target.value);
                                  setTestForm({ ...testForm, questions: copy });
                                }}
                              >
                                <option value="0">Option 1</option>
                                <option value="1">Option 2</option>
                                <option value="2">Option 3</option>
                                <option value="3">Option 4</option>
                              </select>
                            </div>
                          </div>
                        `
                      )}

                      <div className="inline-actions">
                        <button
                          type="button"
                          className="btn btn-outline"
                          onClick=${() =>
                            setTestForm({
                              ...testForm,
                              questions: [
                                ...testForm.questions,
                                { question: "", options: ["", "", "", ""], correctIndex: 0, marks: 5 }
                              ]
                            })
                          }
                        >
                          + Add Question
                        </button>
                        <button type="submit" className="btn btn-primary">Publish Test</button>
                      </div>
                    </form>
                  </div>`
                : null}

              <div className="panel-card">
                <h3>Student Test Submissions & Grading</h3>
                ${!submissions.length
                  ? html`<p className="empty-state">No student submissions yet.</p>`
                  : html`<div className="resource-list">
                      ${submissions.map(
                        (s) => html`
                          <div key=${s.id} className="admission-review-card">
                            <div className="admission-review-top">
                              <div>
                                <h4>${s.studentName} (${s.studentId || "Student"})</h4>
                                <p>
                                  ${s.testTitle} • Score: <strong>${s.marksAwarded}/${s.totalMarks}</strong>
                                  ${s.cancelled ? ` • CANCELLED: ${s.violationReason || "Rule violation"}` : ""}
                                </p>
                              </div>
                              <${StatusBadge}
                                status=${s.cancelled ? (s.reExamApproved ? "Under Review" : "Rejected") : s.graded ? "Approved" : "Pending"}
                              />
                            </div>
                            <div className="admission-review-actions">
                              <input
                                type="number"
                                style=${{ maxWidth: "110px" }}
                                value=${gradeDraft[s.id]?.marks ?? s.marksAwarded}
                                onInput=${(e) =>
                                  setGradeDraft({
                                    ...gradeDraft,
                                    [s.id]: {
                                      marks: e.target.value,
                                      feedback: gradeDraft[s.id]?.feedback ?? s.feedback ?? ""
                                    }
                                  })
                                }
                              />
                              <input
                                type="text"
                                placeholder="Teacher feedback..."
                                value=${gradeDraft[s.id]?.feedback ?? s.feedback ?? ""}
                                onInput=${(e) =>
                                  setGradeDraft({
                                    ...gradeDraft,
                                    [s.id]: {
                                      marks: gradeDraft[s.id]?.marks ?? s.marksAwarded,
                                      feedback: e.target.value
                                    }
                                  })
                                }
                              />
                              <button
                                type="button"
                                className="btn btn-primary"
                                onClick=${async () => {
                                  const d = gradeDraft[s.id] || {
                                    marks: s.marksAwarded,
                                    feedback: s.feedback
                                  };
                                  await window.PrayamBackend.gradeSubmission(
                                    s.id,
                                    d.marks,
                                    d.feedback,
                                    currentUser
                                  );
                                  onToast && onToast("Result updated!", "success");
                                  loadAll();
                                }}
                              >
                                Save Grade
                              </button>
                              ${s.cancelled && !s.reExamApproved
                                ? html`<button
                                    type="button"
                                    className="btn btn-gold"
                                    onClick=${async () => {
                                      await window.PrayamBackend.approveReExam(
                                        s.id,
                                        gradeDraft[s.id]?.feedback || "Marked innocent by Teacher — Re-Exam approved.",
                                        currentUser
                                      );
                                      onToast && onToast(`Re-Exam approved for ${s.studentName}!`, "success");
                                      loadAll();
                                    }}
                                  >
                                    Grant Re-Exam (Innocent)
                                  </button>`
                                : null}
                            </div>
                          </div>
                        `
                      )}
                    </div>`}
              </div>
            </div>`
          : null}
      </div>
    `;
  }

  window.PrayamTeacherPanel = TeacherPanel;
})();
