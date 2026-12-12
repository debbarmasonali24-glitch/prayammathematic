/**
 * Complete Online Admission System & Application Status Checker
 */
(function () {
  const { useState, useEffect } = React;
  const html = window.PrayamHtml;
  const { StatusBadge } = window.PrayamSharedUI;

  function AdmissionFormSection({ courses, contact, preselectedCourse, onToast, onSubmitted }) {
    const [form, setForm] = useState({
      studentName: "",
      parentName: "",
      dob: "",
      studentClass: "",
      schoolName: "",
      board: "",
      contactNumber: "",
      parentContactNumber: "",
      address: "",
      course: preselectedCourse || "",
      previousMarks: "",
      message: ""
    });
    const [photoFile, setPhotoFile] = useState(null);
    const [photoPreview, setPhotoPreview] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [submittedResult, setSubmittedResult] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
      if (preselectedCourse) {
        setForm((prev) => ({ ...prev, course: preselectedCourse }));
      }
    }, [preselectedCourse]);

    function handlePhotoChange(e) {
      const file = e.target.files?.[0];
      if (!file) {
        setPhotoFile(null);
        setPhotoPreview("");
        return;
      }
      if (!file.type.startsWith("image/")) {
        setError("Please select a valid image file (JPG, PNG, or WebP) for the student photograph.");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError("Photograph size must be under 5 MB.");
        return;
      }
      setError("");
      setPhotoFile(file);
      const url = URL.createObjectURL(file);
      setPhotoPreview(url);
    }

    async function handleSubmit(e) {
      e.preventDefault();
      setError("");
      setSubmitting(true);
      try {
        const res = await window.PrayamBackend.submitAdmission(form, photoFile);
        setSubmittedResult(res);
        onToast && onToast(`Application ${res.applicationId} submitted successfully!`, "success");
        onSubmitted && onSubmitted(res);
      } catch (err) {
        setError(err.message || "Failed to submit admission application. Please try again.");
      } finally {
        setSubmitting(false);
      }
    }

    function buildWhatsAppUrl(res) {
      const digits = String(contact?.whatsapp || contact?.phone || "").replace(/\D/g, "");
      const msg = encodeURIComponent(
        `Hello Prayam Mathematics Classes,\nI have submitted an online admission application.\nApplication ID: ${res.applicationId}\nStudent Name: ${res.record.studentName}\nClass: ${res.record.studentClass}\nCourse: ${res.record.course}\nContact: ${res.record.contactNumber}`
      );
      return digits
        ? `https://wa.me/${digits}?text=${msg}`
        : `https://wa.me/?text=${msg}`;
    }

    return html`
      <section className="section admission-section" id="admission">
        <div className="container admission-grid admission-grid-full">
          <div className="admission-content">
            <div className="section-label section-label-light">ADMISSIONS 2027–28</div>
            <h2>
              Begin Your <span>Mathematics Journey</span>
            </h2>
            <p>
              Submit your complete online admission application for Prayam Mathematics Classes,
              Ram Nagar 1, Agartala. Every application receives a unique Application ID for
              status tracking.
            </p>

            <div className="admission-benefits">
              <div>✓ Unique Application ID generated instantly</div>
              <div>✓ Manual review & verification by Teacher / Admin</div>
              <div>✓ WhatsApp notification option to institute</div>
              <div>✓ Student Portal account activated only after official approval</div>
            </div>

            <div className="admission-process-card">
              <h4>Admission Workflow</h4>
              <ol>
                <li>Submit the online admission form with accurate student details.</li>
                <li>Save your unique Application ID (e.g. PMC-2027-XXXX).</li>
                <li>Optionally notify the institute via WhatsApp.</li>
                <li>Track status online (Pending → Under Review → Approved).</li>
              </ol>
            </div>
          </div>

          <div className="admission-form-card">
            ${submittedResult
              ? html`<div className="admission-success-box">
                  <div className="success-badge">✓ APPLICATION SUBMITTED</div>
                  <h3>Thank You, ${submittedResult.record.studentName}!</h3>
                  <p>
                    Your admission application has been saved securely and notified to the
                    teacher/admin dashboard.
                  </p>
                  <div className="app-id-box">
                    <small>YOUR UNIQUE APPLICATION ID</small>
                    <strong>${submittedResult.applicationId}</strong>
                    <span>Current Status: <${StatusBadge} status=${submittedResult.record.status} /></span>
                  </div>
                  <p className="success-note">
                    Please keep this Application ID safe to check your admission status. Student
                    portal credentials are issued only after manual approval by the institute.
                  </p>
                  <div className="success-actions">
                    <a
                      href=${buildWhatsAppUrl(submittedResult)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-gold"
                    >
                      Notify Institute via WhatsApp ↗
                    </a>
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick=${() => {
                        setSubmittedResult(null);
                        setPhotoFile(null);
                        setPhotoPreview("");
                        setForm({
                          studentName: "",
                          parentName: "",
                          dob: "",
                          studentClass: "",
                          schoolName: "",
                          board: "",
                          contactNumber: "",
                          parentContactNumber: "",
                          address: "",
                          course: "",
                          previousMarks: "",
                          message: ""
                        });
                      }}
                    >
                      Submit Another Application
                    </button>
                  </div>
                </div>`
              : html`<div>
                  <h3>Online Admission Form</h3>
                  <p>Fields marked with * are required.</p>
                  ${error ? html`<div className="alert-error">${error}</div>` : null}

                  <form onSubmit=${handleSubmit}>
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="adm-student-name">Student Full Name *</label>
                        <input
                          id="adm-student-name"
                          type="text"
                          required
                          value=${form.studentName}
                          onInput=${(e) => setForm({ ...form, studentName: e.target.value })}
                          placeholder="Full name as per school records"
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="adm-parent-name">Father's / Mother's Name *</label>
                        <input
                          id="adm-parent-name"
                          type="text"
                          required
                          value=${form.parentName}
                          onInput=${(e) => setForm({ ...form, parentName: e.target.value })}
                          placeholder="Parent or guardian name"
                        />
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="adm-dob">Date of Birth *</label>
                        <input
                          id="adm-dob"
                          type="date"
                          required
                          value=${form.dob}
                          onInput=${(e) => setForm({ ...form, dob: e.target.value })}
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="adm-class">Student's Class *</label>
                        <select
                          id="adm-class"
                          required
                          value=${form.studentClass}
                          onChange=${(e) => setForm({ ...form, studentClass: e.target.value })}
                        >
                          <option value="">Select Class</option>
                          <option value="Class 6">Class 6</option>
                          <option value="Class 7">Class 7</option>
                          <option value="Class 8">Class 8</option>
                          <option value="Class 9">Class 9</option>
                          <option value="Class 10">Class 10</option>
                          <option value="Class 11">Class 11</option>
                          <option value="Class 12">Class 12</option>
                          <option value="JEE / Competitive">JEE / Competitive</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="adm-school">School Name *</label>
                        <input
                          id="adm-school"
                          type="text"
                          required
                          value=${form.schoolName}
                          onInput=${(e) => setForm({ ...form, schoolName: e.target.value })}
                          placeholder="Current school name"
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="adm-board">Board *</label>
                        <select
                          id="adm-board"
                          required
                          value=${form.board}
                          onChange=${(e) => setForm({ ...form, board: e.target.value })}
                        >
                          <option value="">Select Board</option>
                          <option value="CBSE">CBSE</option>
                          <option value="TBSE">TBSE (Tripura Board)</option>
                          <option value="ICSE / ISC">ICSE / ISC</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="adm-phone">Contact Number *</label>
                        <input
                          id="adm-phone"
                          type="tel"
                          required
                          value=${form.contactNumber}
                          onInput=${(e) => setForm({ ...form, contactNumber: e.target.value })}
                          placeholder="10-digit mobile number"
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="adm-parent-phone">Parent's Contact Number *</label>
                        <input
                          id="adm-parent-phone"
                          type="tel"
                          required
                          value=${form.parentContactNumber}
                          onInput=${(e) => setForm({ ...form, parentContactNumber: e.target.value })}
                          placeholder="Parent mobile number"
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label htmlFor="adm-address">Address *</label>
                      <input
                        id="adm-address"
                        type="text"
                        required
                        value=${form.address}
                        onInput=${(e) => setForm({ ...form, address: e.target.value })}
                        placeholder="House no., locality, Agartala"
                      />
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="adm-course">Course Selection *</label>
                        <select
                          id="adm-course"
                          required
                          value=${form.course}
                          onChange=${(e) => setForm({ ...form, course: e.target.value })}
                        >
                          <option value="">Select Course</option>
                          ${(courses || []).map(
                            (c) => html`<option key=${c.id} value=${c.title}>${c.title}</option>`
                          )}
                        </select>
                      </div>
                      <div className="form-group">
                        <label htmlFor="adm-marks">Previous Academic Marks (Optional)</label>
                        <input
                          id="adm-marks"
                          type="text"
                          value=${form.previousMarks}
                          onInput=${(e) => setForm({ ...form, previousMarks: e.target.value })}
                          placeholder="e.g. Class 9 Maths: 88% (optional)"
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label htmlFor="adm-photo">Student Photograph Upload (Optional, max 5 MB)</label>
                      <div className="photo-upload-row">
                        <input
                          id="adm-photo"
                          type="file"
                          accept="image/*"
                          onChange=${handlePhotoChange}
                        />
                        ${photoPreview
                          ? html`<img src=${photoPreview} alt="Student preview" className="photo-preview-thumb" />`
                          : null}
                      </div>
                    </div>

                    <div className="form-group">
                      <label htmlFor="adm-msg">Additional Message</label>
                      <textarea
                        id="adm-msg"
                        rows="3"
                        value=${form.message}
                        onInput=${(e) => setForm({ ...form, message: e.target.value })}
                        placeholder="Preferred batch timing or academic questions (optional)"
                      ></textarea>
                    </div>

                    <button
                      type="submit"
                      className="btn btn-primary form-submit"
                      disabled=${submitting}
                    >
                      ${submitting ? "Submitting Application..." : "Submit Admission Application ↗"}
                    </button>
                  </form>
                </div>`}
          </div>
        </div>
      </section>
    `;
  }

  function StatusCheckerSection() {
    const [appId, setAppId] = useState("");
    const [phone, setPhone] = useState("");
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState("");

    async function handleCheck(e) {
      e.preventDefault();
      setError("");
      setResult(null);
      setLoading(true);
      try {
        const res = await window.PrayamBackend.checkAdmissionStatus(appId, phone);
        setResult(res);
      } catch (err) {
        setError(err.message || "Unable to verify application status.");
      } finally {
        setLoading(false);
      }
    }

    return html`
      <section className="section status-check-section" id="status-check">
        <div className="container">
          <div className="status-check-card">
            <div>
              <div className="section-label">ONLINE APPLICATION TRACKER</div>
              <h2>Check Your <span>Admission Status</span></h2>
              <p>
                Enter your Application ID (received upon submission) and the last 4 digits of
                your registered contact number.
              </p>
            </div>

            <form className="status-form" onSubmit=${handleCheck}>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="chk-app-id">Application ID *</label>
                  <input
                    id="chk-app-id"
                    type="text"
                    required
                    value=${appId}
                    onInput=${(e) => setAppId(e.target.value)}
                    placeholder="e.g. PMC-2027-1234"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="chk-phone">Contact Number / Last 4 Digits *</label>
                  <input
                    id="chk-phone"
                    type="text"
                    required
                    value=${phone}
                    onInput=${(e) => setPhone(e.target.value)}
                    placeholder="Last 4 digits or full phone"
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" disabled=${loading}>
                ${loading ? "Checking..." : "Check Application Status →"}
              </button>
            </form>

            ${error ? html`<div className="alert-error" style=${{ marginTop: "16px" }}>${error}</div>` : null}

            ${result
              ? html`<div className="status-result-box">
                  <div className="status-result-header">
                    <div>
                      <small>APPLICATION ID</small>
                      <strong>${result.applicationId}</strong>
                    </div>
                    <${StatusBadge} status=${result.status} />
                  </div>
                  <div className="status-result-meta">
                    <span>Applicant: <strong>${result.studentFirstName}</strong></span>
                    <span>Class: <strong>${result.studentClass}</strong></span>
                    <span>Course: <strong>${result.course}</strong></span>
                  </div>
                  <p className="status-remark">${result.remarks}</p>
                </div>`
              : null}
          </div>
        </div>
      </section>
    `;
  }

  window.PrayamAdmission = {
    AdmissionFormSection,
    StatusCheckerSection
  };
})();
