/**
 * Student Portal — Profile, Course Group, Study Materials, Videos,
 * Announcements, Proctored Anti-Cheat Exams & Student Reviews
 */
(function () {
  const { useState, useEffect, useRef, useCallback } = React;
  const html = window.PrayamHtml;
  const { StatusBadge } = window.PrayamSharedUI;

  function StudentPortal({ currentUser, data, onPlayVideo, onToast }) {
    const [tab, setTab] = useState("overview");
    const [materials, setMaterials] = useState([]);
    const [announcements, setAnnouncements] = useState([]);
    const [tests, setTests] = useState([]);
    const [submissions, setSubmissions] = useState([]);
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);

    // Proctored Exam State
    const [activeTest, setActiveTest] = useState(null);
    const [currentQIdx, setCurrentQIdx] = useState(0);
    const [answers, setAnswers] = useState({});
    const [secondsLeft, setSecondsLeft] = useState(0);
    const [submittingTest, setSubmittingTest] = useState(false);
    const [cancelBanner, setCancelBanner] = useState(null);
    const examLockedRef = useRef(false);
    const examEndedRef = useRef(false);

    // Review State
    const profile = currentUser?.studentProfile || {};
    const [reviewForm, setReviewForm] = useState({
      rating: 5,
      relation: profile.studentClass || profile.course || "Student",
      quote: ""
    });
    const [submittingReview, setSubmittingReview] = useState(false);

    const [editProfile, setEditProfile] = useState({
      phone: profile.phone || "",
      parentPhone: profile.parentPhone || "",
      address: profile.address || ""
    });
    const [savingProfile, setSavingProfile] = useState(false);

    const loadPortalData = useCallback(async () => {
      setLoading(true);
      try {
        const [mats, anns, tsts, subs, grps] = await Promise.all([
          window.PrayamBackend.listMaterials(),
          window.PrayamBackend.listAllAnnouncements(),
          window.PrayamBackend.listTests(),
          window.PrayamBackend.listSubmissions(currentUser.uid),
          window.PrayamBackend.listGroups()
        ]);
        setMaterials(mats);
        setAnnouncements(anns);
        setTests(tsts);
        setSubmissions(subs);
        setGroups(grps);
      } catch (err) {
        onToast && onToast(err.message || "Could not load student resources.", "error");
      } finally {
        setLoading(false);
      }
    }, [currentUser?.uid, onToast]);

    useEffect(() => {
      loadPortalData();
    }, [loadPortalData]);

    const myClass = profile.studentClass || "All Classes";
    const myGroup =
      groups.find((g) => g.id === profile.groupId) ||
      groups.find(
        (g) =>
          profile.course &&
          ((g.course && g.course === profile.course) ||
            (g.name || "").toLowerCase().includes(profile.course.toLowerCase()))
      );

    const classMaterials = materials.filter(
      (m) => !m.classLevel || m.classLevel === "All Classes" || m.classLevel === myClass
    );
    const classVideos = (data.videos || []).filter(
      (v) => !v.classLevel || v.classLevel === "All Classes" || v.classLevel === myClass
    );
    const classAnnouncements = announcements.filter(
      (a) => !a.classLevel || a.classLevel === "All Classes" || a.classLevel === myClass
    );
    const classTests = tests.filter(
      (t) =>
        t.published !== false &&
        (!t.classLevel || t.classLevel === "All Classes" || t.classLevel === myClass)
    );

    const exitExamLock = useCallback(() => {
      examLockedRef.current = false;
      document.body.style.overflow = "";
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }, []);

    const finishOrCancelExam = useCallback(
      async ({ cancelled = false, reason = "" }) => {
        if (!activeTest || examEndedRef.current) return;
        examEndedRef.current = true;
        setSubmittingTest(true);
        exitExamLock();

        try {
          let autoScore = 0;
          if (!cancelled) {
            (activeTest.questions || []).forEach((q, idx) => {
              if (Number(answers[idx]) === Number(q.correctIndex)) {
                autoScore += Number(q.marks || 1);
              }
            });
          }
          await window.PrayamBackend.submitTestAnswers(
            {
              testId: activeTest.id,
              testTitle: activeTest.title,
              classLevel: activeTest.classLevel,
              studentUid: currentUser.uid,
              studentName: profile.fullName || currentUser.fullName,
              studentId: profile.studentId || currentUser.studentId || "",
              answers,
              marksAwarded: autoScore,
              totalMarks: activeTest.totalMarks,
              graded: !cancelled,
              cancelled,
              reExamApproved: false,
              status: cancelled ? "Cancelled" : "Submitted",
              violationReason: reason,
              feedback: cancelled
                ? `EXAM CANCELLED: ${reason}. Contact your teacher for Re-Exam approval if unintentional.`
                : "Auto-evaluated MCQ score (teacher may review)."
            },
            currentUser
          );

          if (cancelled) {
            setCancelBanner({ title: activeTest.title, reason });
            onToast && onToast(`Exam cancelled: ${reason}`, "error");
          } else {
            onToast && onToast("Exam submitted successfully!", "success");
          }
          setActiveTest(null);
          setAnswers({});
          loadPortalData();
        } catch (err) {
          onToast && onToast(err.message || "Failed to record exam submission.", "error");
        } finally {
          setSubmittingTest(false);
        }
      },
      [activeTest, answers, currentUser, exitExamLock, loadPortalData, onToast, profile.fullName, profile.studentId]
    );

    // Proctored Exam Lock Listeners (Timer, Tab Switch, Blur, Fullscreen Exit, Scroll, Popups)
    useEffect(() => {
      if (!activeTest) return;
      examEndedRef.current = false;
      document.body.style.overflow = "hidden";

      const armTimer = setTimeout(() => {
        examLockedRef.current = true;
      }, 900);

      const countdown = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            clearInterval(countdown);
            finishOrCancelExam({ cancelled: false });
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      const triggerViolation = (reason) => {
        if (!examLockedRef.current || examEndedRef.current) return;
        finishOrCancelExam({ cancelled: true, reason });
      };

      const onVisibility = () => {
        if (document.hidden) triggerViolation("Switched browser tab or minimized window");
      };
      const onBlur = () => triggerViolation("Window lost focus / popup opened");
      const onFullscreen = () => {
        if (!document.fullscreenElement) triggerViolation("Exited fullscreen exam window");
      };
      const onScrollAttempt = (e) => {
        e.preventDefault();
        triggerViolation("Scrolled during locked proctored exam");
      };
      const onTouchMove = () => triggerViolation("Swipe/scroll attempt during locked exam");
      const onContext = (e) => {
        e.preventDefault();
        triggerViolation("Opened right-click / popup menu");
      };
      const onKeyDown = (e) => {
        const forbidden =
          e.key === "Escape" ||
          e.key === "F12" ||
          e.key === "PrintScreen" ||
          e.metaKey ||
          e.altKey ||
          (e.ctrlKey && ["i", "j", "c", "u", "n", "t", "w", "p", "s"].includes(e.key.toLowerCase()));
        if (forbidden) {
          e.preventDefault();
          triggerViolation(`Pressed restricted key/shortcut (${e.key})`);
        }
      };

      document.addEventListener("visibilitychange", onVisibility);
      window.addEventListener("blur", onBlur);
      document.addEventListener("fullscreenchange", onFullscreen);
      window.addEventListener("wheel", onScrollAttempt, { passive: false });
      window.addEventListener("scroll", onScrollAttempt, { passive: false });
      window.addEventListener("touchmove", onTouchMove, { passive: true });
      document.addEventListener("contextmenu", onContext);
      window.addEventListener("keydown", onKeyDown);

      return () => {
        clearTimeout(armTimer);
        clearInterval(countdown);
        document.removeEventListener("visibilitychange", onVisibility);
        window.removeEventListener("blur", onBlur);
        document.removeEventListener("fullscreenchange", onFullscreen);
        window.removeEventListener("wheel", onScrollAttempt);
        window.removeEventListener("scroll", onScrollAttempt);
        window.removeEventListener("touchmove", onTouchMove);
        document.removeEventListener("contextmenu", onContext);
        window.removeEventListener("keydown", onKeyDown);
        exitExamLock();
      };
    }, [activeTest, exitExamLock, finishOrCancelExam]);

    function startProctoredExam(test) {
      setCancelBanner(null);
      setAnswers({});
      setCurrentQIdx(0);
      setSecondsLeft(Math.max(1, Number(test.durationMinutes || 20)) * 60);
      examEndedRef.current = false;
      examLockedRef.current = false;
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
      setActiveTest(test);
    }

    async function handleProfileSave(e) {
      e.preventDefault();
      setSavingProfile(true);
      try {
        await window.PrayamBackend.updateStudentProfile(
          currentUser.uid,
          {
            phone: editProfile.phone,
            parentPhone: editProfile.parentPhone,
            address: editProfile.address
          },
          currentUser
        );
        onToast && onToast("Permitted profile details updated.", "success");
      } catch (err) {
        onToast && onToast(err.message || "Update failed.", "error");
      } finally {
        setSavingProfile(false);
      }
    }

    async function handleReviewSubmit(e) {
      e.preventDefault();
      setSubmittingReview(true);
      try {
        await window.PrayamBackend.submitReview(
          {
            author: profile.fullName || currentUser.fullName,
            relation: reviewForm.relation,
            rating: reviewForm.rating,
            quote: reviewForm.quote
          },
          currentUser
        );
        setReviewForm({ ...reviewForm, quote: "" });
        onToast && onToast("Review submitted! It will appear on the website after approval.", "success");
      } catch (err) {
        onToast && onToast(err.message || "Could not submit review.", "error");
      } finally {
        setSubmittingReview(false);
      }
    }

    function formatClock(sec) {
      const m = String(Math.floor(sec / 60)).padStart(2, "0");
      const s = String(sec % 60).padStart(2, "0");
      return `${m}:${s}`;
    }

    // Strict Fullscreen Locked Exam Overlay
    if (activeTest) {
      const questions = activeTest.questions || [];
      const currentQ = questions[currentQIdx];
      return html`
        <div className="exam-proctor-overlay">
          <div className="exam-proctor-bar">
            <div>
              <strong>${activeTest.title}</strong>
              <small>PROCTORED EXAM LOCKED • Do NOT scroll, switch tabs, open popups, or exit fullscreen</small>
            </div>
            <div className="exam-timer-pill">TIME LEFT: ${formatClock(secondsLeft)}</div>
          </div>

          <div className="exam-proctor-body">
            ${currentQ
              ? html`<div className="exam-question-stage">
                  <div className="exam-q-meta">
                    <span>Question ${currentQIdx + 1} of ${questions.length}</span>
                    <span>${currentQ.marks || 1} Marks</span>
                  </div>
                  <h3>${currentQ.question}</h3>
                  <div className="test-options">
                    ${(currentQ.options || []).map(
                      (opt, oIdx) => html`
                        <label
                          key=${oIdx}
                          className=${"exam-option-card " + (Number(answers[currentQIdx]) === oIdx ? "selected" : "")}
                        >
                          <input
                            type="radio"
                            name=${"proctor-q-" + currentQIdx}
                            checked=${Number(answers[currentQIdx]) === oIdx}
                            onChange=${() => setAnswers({ ...answers, [currentQIdx]: oIdx })}
                          />
                          <span>${opt}</span>
                        </label>
                      `
                    )}
                  </div>
                </div>`
              : null}

            <div className="exam-proctor-footer">
              <button
                type="button"
                className="btn btn-outline"
                disabled=${currentQIdx === 0}
                onClick=${() => setCurrentQIdx((i) => Math.max(0, i - 1))}
              >
                ← Previous
              </button>
              <div className="exam-progress-dots">
                ${questions.map(
                  (_, i) => html`
                    <button
                      key=${i}
                      type="button"
                      className=${"exam-dot " + (i === currentQIdx ? "current " : "") + (answers[i] !== undefined ? "answered" : "")}
                      onClick=${() => setCurrentQIdx(i)}
                    >
                      ${i + 1}
                    </button>
                  `
                )}
              </div>
              ${currentQIdx < questions.length - 1
                ? html`<button
                    type="button"
                    className="btn btn-primary"
                    onClick=${() => setCurrentQIdx((i) => Math.min(questions.length - 1, i + 1))}
                  >
                    Next Question →
                  </button>`
                : html`<button
                    type="button"
                    className="btn btn-gold"
                    disabled=${submittingTest}
                    onClick=${() => finishOrCancelExam({ cancelled: false })}
                  >
                    ${submittingTest ? "Submitting..." : "Submit Final Exam ✓"}
                  </button>`}
            </div>
          </div>
        </div>
      `;
    }

    return html`
      <div className="portal-body">
        <div className="portal-tabs">
          ${[
            ["overview", "Overview & My Group"],
            ["materials", `Study Materials (${classMaterials.length})`],
            ["videos", `Videos (${classVideos.length})`],
            ["announcements", `Announcements (${classAnnouncements.length})`],
            ["tests", `Proctored Exams (${classTests.length})`],
            ["review", "Give Review"],
            ["profile", "My Profile"]
          ].map(
            ([id, label]) => html`
              <button
                key=${id}
                type="button"
                className=${"portal-tab " + (tab === id ? "active" : "")}
                onClick=${() => setTab(id)}
              >
                ${label}
              </button>
            `
          )}
        </div>

        ${cancelBanner
          ? html`<div className="alert-error">
              <strong>EXAM CANCELLED (${cancelBanner.title}):</strong> ${cancelBanner.reason}.
              If this happened accidentally, please contact your Teacher to grant a Re-Exam.
            </div>`
          : null}

        ${loading
          ? html`<div className="portal-loading">Loading student portal resources...</div>`
          : null}

        ${tab === "overview"
          ? html`<div className="panel-stack">
              <div className="dashboard-grid">
                <div className="stat-card">
                  <small>STUDENT ID</small>
                  <strong>${profile.studentId || currentUser.studentId || "Active"}</strong>
                  <span>${myClass}</span>
                </div>
                <div className="stat-card">
                  <small>ADMISSION STATUS</small>
                  <strong><${StatusBadge} status=${profile.admissionStatus || "Approved"} /></strong>
                  <span>${profile.applicationId || "Institute Enrolled"}</span>
                </div>
                <div className="stat-card">
                  <small>ASSIGNED COURSE GROUP</small>
                  <strong style=${{ fontSize: "16px" }}>${myGroup ? myGroup.name : profile.course || "General Batch"}</strong>
                  <span>${myGroup ? myGroup.schedule : "Auto-assigned by Course"}</span>
                </div>
                <div className="stat-card">
                  <small>EXAMS & MATERIALS</small>
                  <strong>${submissions.length} / ${classMaterials.length}</strong>
                  <span>Submissions / Study PDFs</span>
                </div>
              </div>

              <div className="panel-card">
                <h3>My Course Group Details</h3>
                ${myGroup
                  ? html`<div className="resource-row">
                      <div>
                        <span className="badge-gold">${myGroup.classLevel || myClass}</span>
                        <h4>${myGroup.name}</h4>
                        <p>${myGroup.description || "Official batch group for your enrolled course."}</p>
                        <small>Schedule: ${myGroup.schedule}</small>
                      </div>
                    </div>`
                  : html`<p className="empty-state">
                      Enrolled Course: <strong>${profile.course || myClass}</strong>. Your batch group details will appear here once assigned.
                    </p>`}
              </div>
            </div>`
          : null}

        ${tab === "materials"
          ? html`<div className="panel-card">
              <h3>Class-Wise Study Materials & Worksheets (${myClass})</h3>
              ${!classMaterials.length
                ? html`<p className="empty-state">No study materials published for your class yet.</p>`
                : html`<div className="resource-list">
                    ${classMaterials.map(
                      (m) => html`
                        <div key=${m.id} className="resource-row">
                          <div>
                            <span className="badge-gold">${m.type || "PDF Note"}</span>
                            <h4>${m.title}</h4>
                            <small>${m.classLevel} • ${m.topic || "General"} • ${m.fileName || "Document"}</small>
                          </div>
                          ${m.fileUrl
                            ? html`<a
                                href=${m.fileUrl}
                                download=${m.fileName || "study-material"}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-primary"
                              >
                                Download ↘
                              </a>`
                            : html`<span className="muted-tag">No file attached</span>`}
                        </div>
                      `
                    )}
                  </div>`}
            </div>`
          : null}

        ${tab === "videos"
          ? html`<div className="panel-card">
              <h3>Educational Video Library (${myClass})</h3>
              <div className="videos-grid">
                ${classVideos.map((v) => {
                  const ytThumb = window.PrayamBackend.getYoutubeThumbnail(v.youtubeUrl);
                  const driveThumb =
                    !ytThumb && String(v.youtubeUrl || "").includes("drive.google.com") && window.PrayamGoogleDrive
                      ? window.PrayamGoogleDrive.convertShareUrl(v.youtubeUrl).directThumbnailUrl
                      : "";
                  return html`
                    <article key=${v.id} className="video-card">
                      <button
                        type="button"
                        className="video-thumbnail video-thumb-btn"
                        onClick=${() => onPlayVideo(v)}
                      >
                        <img src=${ytThumb || v.thumbnailUrl || driveThumb || "assets/video-placeholder.svg"} alt=${v.title} />
                        <span className="play-button">▶</span>
                        <span className="video-category">${v.classLevel}</span>
                      </button>
                      <div className="video-info">
                        <small>${v.topic}</small>
                        <h3>${v.title}</h3>
                        <p>${v.description}</p>
                      </div>
                    </article>
                  `;
                })}
              </div>
            </div>`
          : null}

        ${tab === "announcements"
          ? html`<div className="panel-card">
              <h3>Class & Institute Announcements</h3>
              <div className="resource-list">
                ${classAnnouncements.map(
                  (a) => html`
                    <div key=${a.id} className="resource-row">
                      <div>
                        <span className="badge-gold">${a.classLevel || "All Classes"}</span>
                        <h4>${a.title}</h4>
                        <p>${a.body}</p>
                        <small>${a.date}</small>
                      </div>
                    </div>
                  `
                )}
              </div>
            </div>`
          : null}

        ${tab === "tests"
          ? html`<div className="panel-stack">
              <div className="alert-error" style=${{ background: "#fff8e6", borderColor: "#e6c373", color: "#6b4a07" }}>
                <strong>Strict Exam Rules:</strong> Entering an exam locks your screen in fullscreen until the timer ends or you submit.
                Scrolling down, switching tabs, opening popups/right-click, or exiting fullscreen immediately <strong>CANCELS</strong> your exam.
                Only your teacher can approve a Re-Exam.
              </div>

              <div className="panel-card">
                <h3>Assigned Proctored Exams</h3>
                <div className="resource-list">
                  ${classTests.map((t) => {
                    const testSubs = submissions.filter((s) => s.testId === t.id);
                    const latest = testSubs[0];
                    const isLockedOut = latest && latest.cancelled && !latest.reExamApproved;
                    const isCompleted = latest && !latest.cancelled;
                    const canRetake = latest && latest.cancelled && latest.reExamApproved;

                    return html`
                      <div key=${t.id} className="resource-row">
                        <div>
                          <span className="badge-gold">${t.classLevel}</span>
                          <h4>${t.title}</h4>
                          <small>${t.topic} • ${(t.questions || []).length} Questions • ${t.durationMinutes} Mins • ${t.totalMarks} Marks</small>
                        </div>
                        ${isCompleted
                          ? html`<span className="status-badge badge-approved">
                              Score: ${latest.marksAwarded}/${latest.totalMarks}
                            </span>`
                          : isLockedOut
                          ? html`<span className="status-badge badge-rejected">
                              CANCELLED (${latest.violationReason || "Violation"}) — Ask Teacher for Re-Exam
                            </span>`
                          : html`<button
                              type="button"
                              className="btn btn-primary"
                              onClick=${() => startProctoredExam(t)}
                            >
                              ${canRetake ? "Start Approved Re-Exam →" : "Enter Proctored Exam →"}
                            </button>`}
                      </div>
                    `;
                  })}
                </div>
              </div>

              <div className="panel-card">
                <h3>My Exam History & Results</h3>
                ${!submissions.length
                  ? html`<p className="empty-state">No exam attempts recorded yet.</p>`
                  : html`<div className="table-wrap">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Exam</th>
                            <th>Score</th>
                            <th>Status</th>
                            <th>Remarks / Violation</th>
                          </tr>
                        </thead>
                        <tbody>
                          ${submissions.map(
                            (s) => html`
                              <tr key=${s.id}>
                                <td>${s.testTitle}</td>
                                <td><strong>${s.marksAwarded} / ${s.totalMarks}</strong></td>
                                <td>
                                  <${StatusBadge}
                                    status=${s.cancelled ? (s.reExamApproved ? "Under Review" : "Rejected") : s.graded ? "Approved" : "Pending"}
                                  />
                                </td>
                                <td>${s.feedback || s.violationReason || "—"}</td>
                              </tr>
                            `
                          )}
                        </tbody>
                      </table>
                    </div>`}
              </div>
            </div>`
          : null}

        ${tab === "review"
          ? html`<div className="panel-card">
              <h3>Submit Student Review</h3>
              <p className="muted-help">
                Share your genuine feedback about Prayam Mathematics Classes. Approved reviews appear on the homepage.
              </p>
              <form onSubmit=${handleReviewSubmit} style=${{ maxWidth: "560px" }}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Rating *</label>
                    <select
                      value=${reviewForm.rating}
                      onChange=${(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                    >
                      <option value="5">★★★★★ (5 / 5)</option>
                      <option value="4">★★★★☆ (4 / 5)</option>
                      <option value="3">★★★☆☆ (3 / 5)</option>
                      <option value="2">★★☆☆☆ (2 / 5)</option>
                      <option value="1">★☆☆☆☆ (1 / 5)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Class / Course *</label>
                    <input
                      type="text"
                      required
                      value=${reviewForm.relation}
                      onInput=${(e) => setReviewForm({ ...reviewForm, relation: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Your Review *</label>
                  <textarea
                    rows="4"
                    required
                    value=${reviewForm.quote}
                    onInput=${(e) => setReviewForm({ ...reviewForm, quote: e.target.value })}
                    placeholder="Write how classes and problem-solving helped you..."
                  ></textarea>
                </div>
                <button type="submit" className="btn btn-primary" disabled=${submittingReview}>
                  ${submittingReview ? "Submitting..." : "Submit Review →"}
                </button>
              </form>
            </div>`
          : null}

        ${tab === "profile"
          ? html`<div className="panel-card">
              <h3>Student Profile & Permitted Updates</h3>
              <div className="profile-readonly-grid">
                <div><small>Full Name</small><strong>${profile.fullName || currentUser.fullName}</strong></div>
                <div><small>Student ID</small><strong>${profile.studentId || currentUser.studentId || "—"}</strong></div>
                <div><small>Class</small><strong>${profile.studentClass || "—"}</strong></div>
                <div><small>Course</small><strong>${profile.course || "—"}</strong></div>
                <div><small>Assigned Group</small><strong>${myGroup ? myGroup.name : "—"}</strong></div>
                <div><small>Admission Status</small><strong><${StatusBadge} status=${profile.admissionStatus || "Approved"} /></strong></div>
              </div>

              <form onSubmit=${handleProfileSave} style=${{ marginTop: "24px", maxWidth: "560px" }}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Student Contact Number</label>
                    <input
                      type="tel"
                      value=${editProfile.phone}
                      onInput=${(e) => setEditProfile({ ...editProfile, phone: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Parent Contact Number</label>
                    <input
                      type="tel"
                      value=${editProfile.parentPhone}
                      onInput=${(e) => setEditProfile({ ...editProfile, parentPhone: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Residential Address</label>
                  <input
                    type="text"
                    value=${editProfile.address}
                    onInput=${(e) => setEditProfile({ ...editProfile, address: e.target.value })}
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled=${savingProfile}>
                  ${savingProfile ? "Saving..." : "Update Permitted Details"}
                </button>
              </form>
            </div>`
          : null}
      </div>
    `;
  }

  window.PrayamStudentPortal = StudentPortal;
})();
