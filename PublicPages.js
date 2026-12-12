/**
 * Public Website Pages & Sections for Prayam Mathematics Classes
 */
(function () {
  const { useState } = React;
  const html = window.PrayamHtml;
  const { AdmissionFormSection, StatusCheckerSection } = window.PrayamAdmission;

  function HeroSection({ siteConfig, onNavigate }) {
    const hero = siteConfig.hero || {};
    const theme = siteConfig.advancedTheme || {};
    const promo = theme.promoBanner || {};

    return html`
      <section className="hero-section" id="home">
        <div className="hero-pattern"></div>

        ${promo.enabled
          ? html`<div className="container promo-banner-wrap">
              <div className="promo-banner">
                <span className="promo-badge">${promo.badge || "ANNOUNCEMENT"}</span>
                <div>
                  <strong>${promo.title}</strong>
                  <small>${promo.subtitle}</small>
                </div>
                <a
                  href="#admission"
                  className="btn btn-gold"
                  onClick=${(e) => {
                    e.preventDefault();
                    onNavigate("admission");
                  }}
                >
                  ${promo.ctaLabel || "Apply Now"} â†—
                </a>
              </div>
            </div>`
          : null}

        <div className=${"container hero-grid " + (theme.heroVariant === "centered" ? "hero-centered" : "")}>
          <div className="hero-content">
            <div className="eyebrow">
              <span className="eyebrow-line"></span>
              ${hero.eyebrow || "EXCELLENCE IN MATHEMATICS"}
            </div>

            <h1>
              ${hero.headlineStart || "Mathematics Made"}${" "}
              <span>${hero.headlineAccent || "Meaningful."}</span>${" "}
              ${hero.headlineEnd || "Success Made Possible."}
            </h1>

            <p className="hero-description">${hero.description}</p>

            <div className="hero-buttons">
              <a
                href="#admission"
                className="btn btn-primary"
                onClick=${(e) => {
                  e.preventDefault();
                  onNavigate("admission");
                }}
              >
                Apply for Admission <span>â†—</span>
              </a>

              <a
                href="#courses"
                className="btn btn-outline"
                onClick=${(e) => {
                  e.preventDefault();
                  onNavigate("courses");
                }}
              >
                Explore Courses
              </a>

              <a
                href="#contact"
                className="btn btn-outline"
                onClick=${(e) => {
                  e.preventDefault();
                  onNavigate("contact");
                }}
              >
                Contact Us
              </a>
            </div>

            <div className="hero-note">
              <span className="note-icon">âœ¦</span>
              <span>${hero.note || "Learn with clarity. Practice with purpose."}</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-image-frame">
              <img
                src=${hero.teacherImage || "sirs photo.png"}
                alt="Pratik Saha (Pratik Sir) â€” Prayam Mathematics Classes"
                className="hero-teacher-image"
              />
              <div className="image-overlay"></div>
              <div className="hero-image-caption">
                <span className="caption-line"></span>
                <div>
                  <strong>${hero.captionTitle || "Prayam Mathematics Classes"}</strong>
                  <small>${hero.captionSubtitle || "Ram Nagar 1, Agartala"}</small>
                </div>
              </div>
            </div>

            <div className="math-floating math-floating-one">âˆ‘</div>
            <div className="math-floating math-floating-two">Ï€</div>
            <div className="math-floating math-floating-three">âˆšx</div>

            <div className="hero-card">
              <div className="hero-card-icon">âœ¦</div>
              <div>
                <strong>${hero.cardTitle || "Concept First"}</strong>
                <small>${hero.cardSubtitle || "Understanding beyond memorisation"}</small>
              </div>
            </div>
          </div>
        </div>

        <div className="hero-bottom-line">
          <span>RAM NAGAR 1</span>
          <span>AGARTALA, TRIPURA</span>
          <span>ACADEMIC SESSION 2027â€“28</span>
        </div>
      </section>
    `;
  }

  function HighlightsStrip() {
    return html`
      <section className="highlights-section">
        <div className="container highlights-grid">
          <div className="highlight-item">
            <span className="highlight-icon">âˆ‘</span>
            <div>
              <strong>Conceptual Learning</strong>
              <small>Build strong foundations</small>
            </div>
          </div>
          <div className="highlight-item">
            <span className="highlight-icon">âœŽ</span>
            <div>
              <strong>Guided Practice</strong>
              <small>Learn through regular practice</small>
            </div>
          </div>
          <div className="highlight-item">
            <span className="highlight-icon">â—Ž</span>
            <div>
              <strong>Personal Attention</strong>
              <small>Support every learner</small>
            </div>
          </div>
          <div className="highlight-item">
            <span className="highlight-icon">â†—</span>
            <div>
              <strong>Academic Growth</strong>
              <small>Progress with confidence</small>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function AboutSection({ siteConfig, expanded = false, onNavigate }) {
    const about = siteConfig.about || {};
    const teacher = siteConfig.teacher || {};
    return html`
      <section className="section about-section" id="about">
        <div className="container about-grid">
          <div className="about-visual">
            <div className="about-image-frame">
              <img
                src=${about.classroomImage || "assets/classroom-scene.jpg"}
                alt="Prayam Mathematics Classes classroom environment"
                loading="lazy"
              />
            </div>
            <div className="about-decoration">Ï€</div>
            <div className="about-note">
              <span>${about.noteNumber || "01"}</span>
              <p>${about.noteText || "Understand the concept. Master the problem."}</p>
            </div>
          </div>

          <div className="about-content">
            <div className="section-label">${about.label || "ABOUT OUR INSTITUTE"}</div>
            <h2>
              ${about.title || "A Better Way to"} <span>${about.titleAccent || "Learn Mathematics"}</span>
            </h2>
            <p>${about.intro1}</p>
            <p>${about.intro2}</p>
            ${expanded && about.intro3 ? html`<p>${about.intro3}</p>` : null}
            ${expanded && about.intro4 ? html`<p>${about.intro4}</p>` : null}

            <div className="about-points">
              ${(about.points || []).map(
                (pt, i) => html`
                  <div key=${i} className="about-point">
                    <span>âœ“</span>
                    <p>${pt}</p>
                  </div>
                `
              )}
            </div>

            ${!expanded && onNavigate
              ? html`<a
                  href="#about"
                  className="text-link"
                  onClick=${(e) => {
                    e.preventDefault();
                    onNavigate("about");
                  }}
                >
                  Read Full Philosophy, Vision & Teacher Profile <span>â†’</span>
                </a>`
              : null}
          </div>
        </div>

        ${expanded
          ? html`<div className="container about-deep-grid">
              <div className="deep-card">
                <div className="section-label">TEACHING PHILOSOPHY</div>
                <h3>Concept-First Mathematics</h3>
                <p>${about.philosophy}</p>
              </div>
              <div className="deep-card">
                <div className="section-label">ACADEMIC VISION & MISSION</div>
                <h3>Vision</h3>
                <p>${about.vision}</p>
                <h3 style=${{ marginTop: "16px" }}>Mission</h3>
                <p>${about.mission}</p>
              </div>
              <div className="deep-card">
                <div className="section-label">TEACHING METHODOLOGY</div>
                <h3>Structured Mastery Cycle</h3>
                <p>${about.methodology}</p>
              </div>
              <div className="deep-card">
                <div className="section-label">TEACHER PROFILE</div>
                <div className="about-teacher-mini">
                  <img
                    src=${teacher.image || "sirs photo.png"}
                    alt="Pratik Saha (Pratik Sir)"
                    className="about-teacher-avatar"
                  />
                  <div>
                    <h3>${teacher.name}</h3>
                    <p><strong>${teacher.roleTitle}</strong></p>
                  </div>
                </div>
                <p>Qualification: ${teacher.qualification}</p>
                <p>Experience: ${teacher.experience}</p>
                <p style=${{ marginTop: "8px" }}>${teacher.bio}</p>
              </div>
            </div>`
          : null}
      </section>
    `;
  }

  function TeacherSpotlight({ siteConfig, onNavigate }) {
    const teacher = siteConfig.teacher || {};
    return html`
      <section className="teacher-section">
        <div className="container teacher-grid">
          <div className="teacher-content">
            <div className="section-label section-label-light">${teacher.label || "MEET YOUR TEACHER"}</div>
            <h2>
              ${teacher.title || "Guidance That"} <span>${teacher.titleAccent || "Builds Confidence"}</span>
            </h2>
            <p>${teacher.description}</p>
            <div className="teacher-name">
              <strong>${teacher.name || "[Teacher's Name]"}</strong>
              <small>${teacher.roleTitle || "Mathematics Educator"}</small>
              <small style=${{ opacity: 0.85, marginTop: "4px" }}>
                ${teacher.qualification} â€¢ ${teacher.experience}
              </small>
            </div>
            <a
              href="#contact"
              className="btn btn-gold"
              onClick=${(e) => {
                e.preventDefault();
                onNavigate("contact");
              }}
            >
              Connect With Teacher <span>â†—</span>
            </a>
          </div>

          <div className="teacher-image-wrap">
            <img
              src=${teacher.image || "sirs photo.png"}
              alt="Pratik Saha (Pratik Sir) â€” Prayam Mathematics Classes"
              loading="lazy"
            />
            <div className="teacher-image-label">
              <span>PRAYAM</span>
              <small>MATHEMATICS CLASSES</small>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function CoursesSection({ courses, expanded = false, onApplyCourse, onNavigate }) {
    const sorted = [...(courses || [])].sort((a, b) => (a.order || 99) - (b.order || 99));
    return html`
      <section className="section courses-section" id="courses">
        <div className="container">
          <div className="section-heading">
            <div>
              <div className="section-label">OUR COURSES</div>
              <h2>Explore Your <span>Learning Path</span></h2>
            </div>
            <p>
              Structured mathematics programmes for Classes 6â€“12, Board Examinations, and
              Competitive Mathematics.
            </p>
          </div>

          <div className="courses-grid">
            ${sorted.map(
              (course, idx) => html`
                <article
                  key=${course.id}
                  className=${"course-card " + (course.featured ? "course-card-featured" : "")}
                >
                  ${expanded && course.imageUrl
                    ? html`<img
                        src=${course.imageUrl}
                        alt=${course.title}
                        className="course-card-img"
                        loading="lazy"
                      />`
                    : null}
                  <div className="course-number">${course.number || String(idx + 1).padStart(2, "0")}</div>
                  <div className="course-icon">${course.symbol || "âˆ‘"}</div>
                  <h3>${course.title}</h3>
                  <div className="course-meta">${course.classes}</div>
                  <p>${course.description}</p>
                  ${expanded
                    ? html`<div className="course-details-list">
                        <div><strong>Key Focus:</strong> ${course.subjects}</div>
                        <div><strong>Batch Info:</strong> ${course.schedule}</div>
                      </div>`
                    : null}
                  <a
                    href="#admission"
                    className="course-link"
                    onClick=${(e) => {
                      e.preventDefault();
                      onApplyCourse(course.title);
                    }}
                  >
                    Apply for This Course <span>â†’</span>
                  </a>
                </article>
              `
            )}

            <article className="course-card course-card-cta">
              <div className="course-cta-symbol">âœ¦</div>
              <h3>Find the Right Course</h3>
              <p>Need guidance selecting the right batch in Ram Nagar 1, Agartala?</p>
              <a
                href="#contact"
                className="btn btn-primary"
                onClick=${(e) => {
                  e.preventDefault();
                  onNavigate("contact");
                }}
              >
                Enquire Now <span>â†—</span>
              </a>
            </article>
          </div>
        </div>
      </section>
    `;
  }

  function WhyChooseSection({ siteConfig }) {
    const items = siteConfig.whyChoose || [];
    return html`
      <section className="section why-section">
        <div className="container">
          <div className="center-heading">
            <div className="section-label">WHY PRAYAM</div>
            <h2>Learning That Goes <span>Beyond Numbers</span></h2>
            <p>
              Mathematics becomes rewarding when students understand the ideas behind every solution.
            </p>
          </div>
          <div className="why-grid">
            ${items.map(
              (w, idx) => html`
                <div key=${w.id || idx} className="why-card">
                  <span className="why-icon">${w.number || String(idx + 1).padStart(2, "0")}</span>
                  <h3>${w.title}</h3>
                  <p>${w.description}</p>
                </div>
              `
            )}
          </div>
        </div>
      </section>
    `;
  }

  function AchieversSection({ achievers, expanded = false, onNavigate }) {
    const [yearFilter, setYearFilter] = useState("All");
    const years = ["All", ...Array.from(new Set((achievers || []).map((a) => a.year).filter(Boolean)))];
    const filtered =
      yearFilter === "All" ? achievers : (achievers || []).filter((a) => a.year === yearFilter);

    return html`
      <section className="section achievers-section" id="achievers">
        <div className="container">
          <div className="section-heading">
            <div>
              <div className="section-label">STUDENT SUCCESS</div>
              <h2>Our <span>Achievers</span></h2>
            </div>
            <p>Celebrating the dedication, effort, and verified academic progress of our students.</p>
          </div>

          ${expanded && years.length > 2
            ? html`<div className="filter-pills">
                ${years.map(
                  (yr) => html`
                    <button
                      key=${yr}
                      type="button"
                      className=${"filter-pill " + (yearFilter === yr ? "active" : "")}
                      onClick=${() => setYearFilter(yr)}
                    >
                      ${yr}
                    </button>
                  `
                )}
              </div>`
            : null}

          <div className="achievers-grid">
            ${(filtered || []).map(
              (a) => html`
                <article key=${a.id} className="achiever-card">
                  <img
                    src=${a.photoUrl || "assets/student-placeholder.svg"}
                    alt=${a.name}
                    loading="lazy"
                  />
                  <div className="achiever-info">
                    <span className="achiever-tag">ACADEMIC ACHIEVEMENT</span>
                    <h3>${a.name}</h3>
                    <p>${a.exam}</p>
                    <strong>${a.marks}</strong>
                    <small>Academic Year: ${a.year}</small>
                    ${a.description ? html`<p className="achiever-desc">${a.description}</p>` : null}
                  </div>
                </article>
              `
            )}
          </div>

          ${!expanded && onNavigate
            ? html`<div className="section-footer-cta">
                <a
                  href="#achievers"
                  className="text-link"
                  onClick=${(e) => {
                    e.preventDefault();
                    onNavigate("achievers");
                  }}
                >
                  View Full Achievers Gallery <span>â†’</span>
                </a>
              </div>`
            : null}
        </div>
      </section>
    `;
  }

  function AchievementsSection({ achievements, expanded = false, onNavigate }) {
    return html`
      <section className="achievements-section" id="achievements">
        <div className="container achievements-grid">
          <div className="achievements-heading">
            <div className="section-label section-label-light">INSTITUTE ACHIEVEMENTS</div>
            <h2>Every Step Is a <span>Milestone</span></h2>
            <p>
              Verified institute results, awards, and academic milestones of Prayam Mathematics
              Classes, Ram Nagar 1, Agartala.
            </p>
            ${!expanded && onNavigate
              ? html`<a
                  href="#achievements"
                  className="btn btn-gold"
                  style=${{ marginTop: "24px" }}
                  onClick=${(e) => {
                    e.preventDefault();
                    onNavigate("achievements");
                  }}
                >
                  View All Milestones <span>â†’</span>
                </a>`
              : null}
          </div>

          <div className="milestones-stack">
            ${(achievements || []).map(
              (m) => html`
                <div key=${m.id} className="achievement-placeholder">
                  <div className="milestone-top">
                    <span className="achievement-symbol">âœ¦</span>
                    <small className="milestone-meta">${m.category} â€¢ ${m.year}</small>
                  </div>
                  <h3>${m.title}</h3>
                  <p>${m.description}</p>
                </div>
              `
            )}
          </div>
        </div>
      </section>
    `;
  }

  function AnnouncementsSection({ announcements }) {
    const publicItems = (announcements || []).filter((a) => a.audience !== "students_only");
    if (!publicItems.length) return null;
    return html`
      <section className="section announcements-public-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <div className="section-label">NOTICE BOARD</div>
              <h2>Latest <span>Announcements</span></h2>
            </div>
            <p>Important updates regarding admissions, batch schedules, and academic notices.</p>
          </div>

          <div className="announcements-grid">
            ${publicItems.slice(0, 6).map(
              (item) => html`
                <article key=${item.id} className="announcement-card">
                  <div className="announcement-meta">
                    <span className="badge-gold">${item.classLevel || "All Classes"}</span>
                    <small>${item.date || ""}</small>
                  </div>
                  <h3>${item.title}</h3>
                  <p>${item.body}</p>
                </article>
              `
            )}
          </div>
        </div>
      </section>
    `;
  }

  function VideosSection({ videos, expanded = false, onPlayVideo, onNavigate }) {
    const [search, setSearch] = useState("");
    const [classFilter, setClassFilter] = useState("All");
    const [topicFilter, setTopicFilter] = useState("All");

    const classes = ["All", ...Array.from(new Set((videos || []).map((v) => v.classLevel).filter(Boolean)))];
    const topics = ["All", ...Array.from(new Set((videos || []).map((v) => v.topic).filter(Boolean)))];

    const filtered = (videos || []).filter((v) => {
      const matchClass = classFilter === "All" || v.classLevel === classFilter;
      const matchTopic = topicFilter === "All" || v.topic === topicFilter;
      const q = search.trim().toLowerCase();
      const matchQuery =
        !q ||
        v.title.toLowerCase().includes(q) ||
        (v.topic || "").toLowerCase().includes(q) ||
        (v.description || "").toLowerCase().includes(q);
      return matchClass && matchTopic && matchQuery;
    });

    const displayed = expanded ? filtered : filtered.slice(0, 3);

    return html`
      <section className="section videos-section" id="videos">
        <div className="container">
          <div className="section-heading">
            <div>
              <div className="section-label">LEARN ONLINE</div>
              <h2>Mathematics <span>Video Library</span></h2>
            </div>
            ${!expanded && onNavigate
              ? html`<a
                  href="#videos"
                  className="text-link"
                  onClick=${(e) => {
                    e.preventDefault();
                    onNavigate("videos");
                  }}
                >
                  Open Full Video Gallery <span>â†’</span>
                </a>`
              : html`<p>Filter lessons by class, topic, or keyword and watch directly in the player.</p>`}
          </div>

          ${expanded
            ? html`<div className="video-toolbar">
                <input
                  type="search"
                  className="search-input"
                  placeholder="Search video titles, topics..."
                  value=${search}
                  onInput=${(e) => setSearch(e.target.value)}
                />
                <select
                  className="filter-select"
                  value=${classFilter}
                  onChange=${(e) => setClassFilter(e.target.value)}
                >
                  ${classes.map((c) => html`<option key=${c} value=${c}>Class: ${c}</option>`)}
                </select>
                <select
                  className="filter-select"
                  value=${topicFilter}
                  onChange=${(e) => setTopicFilter(e.target.value)}
                >
                  ${topics.map((t) => html`<option key=${t} value=${t}>Topic: ${t}</option>`)}
                </select>
              </div>`
            : null}

          <div className="videos-grid">
            ${displayed.map((v) => {
              const ytThumb = window.PrayamBackend.getYoutubeThumbnail(v.youtubeUrl);
              const driveThumb =
                !ytThumb && String(v.youtubeUrl || "").includes("drive.google.com") && window.PrayamGoogleDrive
                  ? window.PrayamGoogleDrive.convertShareUrl(v.youtubeUrl).directThumbnailUrl
                  : "";
              const thumb = ytThumb || v.thumbnailUrl || driveThumb || "assets/video-placeholder.svg";
              return html`
                <article key=${v.id} className="video-card">
                  <button
                    type="button"
                    className="video-thumbnail video-thumb-btn"
                    onClick=${() => onPlayVideo(v)}
                  >
                    <img src=${thumb} alt=${v.title} loading="lazy" />
                    <span className="play-button">â–¶</span>
                    <span className="video-category">${v.classLevel || "MATHS"}</span>
                  </button>
                  <div className="video-info">
                    <small>MATHEMATICS â€¢ ${v.topic || "CONCEPT"}</small>
                    <h3>${v.title}</h3>
                    <p>${v.description}</p>
                  </div>
                </article>
              `;
            })}
          </div>
          ${!displayed.length
            ? html`<p className="empty-state">No videos match your selected filters.</p>`
            : null}
        </div>
      </section>
    `;
  }

  function GallerySection({ gallery, expanded = false, onOpenItem, onNavigate }) {
    const [category, setCategory] = useState("All");
    const categories = [
      "All",
      "Classroom Photographs",
      "Institute Events",
      "Student Activities",
      "Educational Seminars",
      "Award Ceremonies",
      "Institute Celebrations"
    ];

    const filtered =
      category === "All" ? gallery : (gallery || []).filter((g) => g.category === category);

    return html`
      <section className="section gallery-section" id="gallery">
        <div className="container">
          <div className="center-heading">
            <div className="section-label">OUR GALLERY</div>
            <h2>Moments of <span>Learning</span></h2>
            <p>Classroom photographs, institute events, seminars, award ceremonies, and student activities.</p>
          </div>

          ${expanded
            ? html`<div className="filter-pills" style=${{ justifyContent: "center" }}>
                ${categories.map(
                  (cat) => html`
                    <button
                      key=${cat}
                      type="button"
                      className=${"filter-pill " + (category === cat ? "active" : "")}
                      onClick=${() => setCategory(cat)}
                    >
                      ${cat}
                    </button>
                  `
                )}
              </div>`
            : null}

          <div className="gallery-grid">
            ${(filtered || []).map(
              (item, idx) => html`
                <button
                  key=${item.id}
                  type="button"
                  className=${"gallery-item " + (!expanded && idx === 0 ? "gallery-large" : "")}
                  onClick=${() => onOpenItem(item)}
                >
                  <img src=${item.imageUrl} alt=${item.title} loading="lazy" />
                  <div className="gallery-caption">
                    <small>${item.category}</small>
                    <span>${item.title}</span>
                  </div>
                </button>
              `
            )}
          </div>

          ${!expanded && onNavigate
            ? html`<div className="section-footer-cta">
                <a
                  href="#gallery"
                  className="text-link"
                  onClick=${(e) => {
                    e.preventDefault();
                    onNavigate("gallery");
                  }}
                >
                  Explore All Gallery Categories <span>â†’</span>
                </a>
              </div>`
            : null}
        </div>
      </section>
    `;
  }

  function TestimonialsSection({ testimonials, onToast }) {
    const [index, setIndex] = useState(0);
    const [showForm, setShowForm] = useState(false);
    const [revForm, setRevForm] = useState({ author: "", relation: "", rating: 5, quote: "" });
    const [submitting, setSubmitting] = useState(false);

    const list = (testimonials || []).filter(
      (t) => t.status !== "Pending" && t.status !== "Rejected"
    );
    const current = list.length ? list[index % list.length] : null;

    async function handleSubmitReview(e) {
      e.preventDefault();
      setSubmitting(true);
      try {
        await window.PrayamBackend.submitReview(revForm);
        setRevForm({ author: "", relation: "", rating: 5, quote: "" });
        setShowForm(false);
        onToast && onToast("Thank you! Your review was submitted for institute approval.", "success");
      } catch (err) {
        onToast && onToast(err.message || "Could not submit review.", "error");
      } finally {
        setSubmitting(false);
      }
    }

    return html`
      <section className="section testimonials-section">
        <div className="container">
          <div className="center-heading">
            <div className="section-label">STUDENT & PARENT VOICES</div>
            <h2>Experiences That <span>Matter</span></h2>
          </div>

          ${current
            ? html`<div className="testimonial-card">
                <div className="testimonial-quote">â€œ</div>
                <div className="review-stars">
                  ${"â˜…".repeat(Number(current.rating || 5))}${"â˜†".repeat(Math.max(0, 5 - Number(current.rating || 5)))}
                </div>
                <p>${current.quote}</p>
                <div className="testimonial-author">
                  <strong>${current.author}</strong>
                  <small>${current.relation}</small>
                </div>
                <div className="testimonial-controls">
                  ${list.length > 1
                    ? html`<button
                        type="button"
                        className="btn btn-outline"
                        onClick=${() => setIndex((i) => (i - 1 + list.length) % list.length)}
                      >
                        â† Prev
                      </button>`
                    : null}
                  ${list.length > 1
                    ? html`<button
                        type="button"
                        className="btn btn-outline"
                        onClick=${() => setIndex((i) => (i + 1) % list.length)}
                      >
                        Next â†’
                      </button>`
                    : null}
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick=${() => setShowForm((v) => !v)}
                  >
                    ${showForm ? "Close Review Form" : "Write a Student Review"}
                  </button>
                </div>
              </div>`
            : null}

          ${showForm
            ? html`<div className="testimonial-card" style=${{ marginTop: "24px", textAlign: "left" }}>
                <h3>Share Your Experience</h3>
                <p style=${{ fontSize: "13px", marginBottom: "16px" }}>
                  Reviews are published on the website after verification by institute staff.
                </p>
                <form onSubmit=${handleSubmitReview}>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Your Name *</label>
                      <input
                        type="text"
                        required
                        value=${revForm.author}
                        onInput=${(e) => setRevForm({ ...revForm, author: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label>Class / Course / Parent *</label>
                      <input
                        type="text"
                        required
                        value=${revForm.relation}
                        onInput=${(e) => setRevForm({ ...revForm, relation: e.target.value })}
                        placeholder="e.g. Class 10 Student"
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Rating</label>
                    <select
                      value=${revForm.rating}
                      onChange=${(e) => setRevForm({ ...revForm, rating: Number(e.target.value) })}
                    >
                      <option value="5">â˜…â˜…â˜…â˜…â˜… (5/5)</option>
                      <option value="4">â˜…â˜…â˜…â˜…â˜† (4/5)</option>
                      <option value="3">â˜…â˜…â˜…â˜†â˜† (3/5)</option>
                      <option value="2">â˜…â˜…â˜†â˜†â˜† (2/5)</option>
                      <option value="1">â˜…â˜†â˜†â˜†â˜† (1/5)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Your Review *</label>
                    <textarea
                      rows="3"
                      required
                      value=${revForm.quote}
                      onInput=${(e) => setRevForm({ ...revForm, quote: e.target.value })}
                    ></textarea>
                  </div>
                  <button type="submit" className="btn btn-primary" disabled=${submitting}>
                    ${submitting ? "Submitting..." : "Submit Review â†’"}
                  </button>
                </form>
              </div>`
            : null}
        </div>
      </section>
    `;
  }

  function ContactSection({ siteConfig, onToast }) {
    const contact = siteConfig.contact || {};
    const [form, setForm] = useState({ name: "", phone: "", subject: "", message: "" });
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);

    const whatsappDigits = String(contact.whatsapp || contact.phone || "").replace(/\D/g, "");
    const whatsappHref = whatsappDigits
      ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
          "Hello Prayam Mathematics Classes, I have an enquiry regarding classes/admissions."
        )}`
      : "";

    async function handleEnquiry(e) {
      e.preventDefault();
      setSending(true);
      try {
        await window.PrayamBackend.submitEnquiry(form);
        setSent(true);
        setForm({ name: "", phone: "", subject: "", message: "" });
        onToast && onToast("Enquiry sent to Prayam Mathematics Classes!", "success");
      } catch (err) {
        onToast && onToast(err.message || "Failed to send enquiry.", "error");
      } finally {
        setSending(false);
      }
    }

    return html`
      <section className="section contact-section" id="contact">
        <div className="container">
          <div className="section-heading">
            <div>
              <div className="section-label">GET IN TOUCH</div>
              <h2>Let's Start <span>Learning Together</span></h2>
            </div>
            <p>
              Contact ${contact.instituteName || "Prayam Mathematics Classes"} for course details,
              admission information, and academic enquiries.
            </p>
          </div>

          <div className="contact-grid">
            <div className="contact-details">
              <div className="contact-item">
                <div className="contact-icon">âŒ–</div>
                <div>
                  <small>OUR LOCATION</small>
                  <strong>${contact.addressLine1 || "Ram Nagar 1, Agartala"}</strong>
                  <p>${contact.addressLine2 || "Tripura, India"}</p>
                </div>
              </div>

              <div className="contact-item">
                <div className="contact-icon">â˜Ž</div>
                <div>
                  <small>PHONE</small>
                  <strong>${contact.phone || "[Institute Phone Number]"}</strong>
                  <p>${contact.email || "Contact for admission enquiries"}</p>
                </div>
              </div>

              <div className="contact-item">
                <div className="contact-icon">â—·</div>
                <div>
                  <small>OFFICE HOURS</small>
                  <strong>${contact.officeHours || "[Institute Office Hours]"}</strong>
                  <p>Please confirm timings before visiting.</p>
                </div>
              </div>

              <div className="contact-buttons">
                ${whatsappHref
                  ? html`<a
                      href=${whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary"
                    >
                      WhatsApp Us â†—
                    </a>`
                  : html`<span className="btn btn-primary btn-muted-info">
                      Add WhatsApp No. in Admin
                    </span>`}
                <a
                  href=${contact.mapsLink || "https://www.google.com/maps/search/?api=1&query=Ram+Nagar+1+Agartala+Tripura"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline"
                >
                  Open Google Maps â†—
                </a>
              </div>

              <div className="enquiry-box">
                <h4>Quick Enquiry Message</h4>
                ${sent
                  ? html`<div className="alert-success">
                      Thank you! Your enquiry has been recorded for teacher/admin follow-up.
                    </div>`
                  : null}
                <form onSubmit=${handleEnquiry}>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="enq-name">Your Name *</label>
                      <input
                        id="enq-name"
                        type="text"
                        required
                        value=${form.name}
                        onInput=${(e) => setForm({ ...form, name: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="enq-phone">Phone Number *</label>
                      <input
                        id="enq-phone"
                        type="tel"
                        required
                        value=${form.phone}
                        onInput=${(e) => setForm({ ...form, phone: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label htmlFor="enq-subject">Class / Course</label>
                    <input
                      id="enq-subject"
                      type="text"
                      value=${form.subject}
                      onInput=${(e) => setForm({ ...form, subject: e.target.value })}
                      placeholder="e.g. Class 10 Mathematics"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="enq-msg">Message *</label>
                    <textarea
                      id="enq-msg"
                      rows="2"
                      required
                      value=${form.message}
                      onInput=${(e) => setForm({ ...form, message: e.target.value })}
                    ></textarea>
                  </div>
                  <button type="submit" className="btn btn-primary" disabled=${sending}>
                    ${sending ? "Sending..." : "Send Enquiry â†’"}
                  </button>
                </form>
              </div>
            </div>

            <div className="map-container">
              ${contact.mapsEmbedUrl
                ? html`<iframe
                    src=${contact.mapsEmbedUrl}
                    title="Prayam Mathematics Classes Location"
                    className="map-iframe"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  ></iframe>`
                : html`<div className="map-placeholder">
                    <span className="map-icon">âŒ–</span>
                    <h3>Prayam Mathematics Classes</h3>
                    <p>${contact.addressLine1 || "Ram Nagar 1, Agartala"}, ${contact.addressLine2 || "Tripura, India"}</p>
                    <small>
                      Admin can paste a verified Google Maps Embed URL in Admin Dashboard â†’ Contact
                      & Maps to display an interactive map here.
                    </small>
                    <a
                      href=${contact.mapsLink || "https://www.google.com/maps/search/?api=1&query=Ram+Nagar+1+Agartala+Tripura"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline"
                      style=${{ marginTop: "18px" }}
                    >
                      View Ram Nagar 1 on Google Maps â†—
                    </a>
                  </div>`}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function PortalPromoSection({ onNavigate }) {
    return html`
      <section className="section student-login-section" id="portal-cta">
        <div className="container login-grid">
          <div className="login-content">
            <div className="section-label">DIGITAL LEARNING PORTAL</div>
            <h2>Student, Teacher & <span>Institute Portals</span></h2>
            <p>
              Students can access class-wise PDF notes, worksheets, video lectures, announcements,
              and online tests. Teachers and Admins manage admissions, content, and batches.
            </p>
            <div className="hero-buttons" style=${{ marginTop: "24px" }}>
              <button type="button" className="btn btn-primary" onClick=${() => onNavigate("portal")}>
                Open Portal Login â†’
              </button>
              <button type="button" className="btn btn-outline" onClick=${() => onNavigate("status-check")}>
                Track Admission Status
              </button>
            </div>
          </div>
          <div className="login-card">
            <div className="login-card-icon">âŒ˜</div>
            <h3>Role-Based Secure Access</h3>
            <p>Separate dashboards protected by Firebase Authentication & Security Rules.</p>
            <ul className="portal-feature-list">
              <li>âœ“ <strong>Student Portal:</strong> PDF notes, worksheets, videos & test results</li>
              <li>âœ“ <strong>Teacher Panel:</strong> Admission review, batches, materials & tests</li>
              <li>âœ“ <strong>Admin Dashboard:</strong> Website management, branding, courses & accounts</li>
            </ul>
          </div>
        </div>
      </section>
    `;
  }

  function UpiFeeSection({ upiSettings, onToast }) {
    if (!upiSettings || !upiSettings.enabled) return null;
    const feeItems = upiSettings.feeItems || [];
    const [form, setForm] = useState({
      payerName: "",
      phone: "",
      feeHead: feeItems[0]?.label || "Tuition Fee",
      amount: feeItems[0]?.amount || "",
      utrNumber: ""
    });
    const [submitting, setSubmitting] = useState(false);
    const [receipt, setReceipt] = useState(null);

    const upiDeepLink = `upi://pay?pa=${encodeURIComponent(upiSettings.upiId || "")}&pn=${encodeURIComponent(
      upiSettings.payeeName || "Prayam Mathematics Classes"
    )}&am=${encodeURIComponent(form.amount || "")}&cu=INR&tn=${encodeURIComponent(form.feeHead || "Institute Fee")}`;

    async function handleUtrSubmit(e) {
      e.preventDefault();
      setSubmitting(true);
      try {
        const res = await window.PrayamBackend.submitFeePayment(form);
        setReceipt(res);
        onToast && onToast(`Payment reference ${res.id} submitted for verification.`, "success");
      } catch (err) {
        onToast && onToast(err.message || "Failed to record UPI payment.", "error");
      } finally {
        setSubmitting(false);
      }
    }

    return html`
      <section className="section upi-public-section" id="upi-fees">
        <div className="container login-grid">
          <div className="login-content">
            <div className="section-label">ONLINE FEE PAYMENT</div>
            <h2>Pay Fees via <span>UPI</span></h2>
            <p>${upiSettings.instructions}</p>
            <div className="upi-vpa-card">
              <small>OFFICIAL UPI ID</small>
              <strong>${upiSettings.upiId}</strong>
              <span>Payee: ${upiSettings.payeeName}</span>
              ${upiSettings.qrImageUrl
                ? html`<img src=${upiSettings.qrImageUrl} alt="Institute UPI QR" className="upi-qr-img" />`
                : null}
              <a href=${upiDeepLink} className="btn btn-gold" style=${{ marginTop: "14px" }}>
                Open UPI App to Pay â†—
              </a>
            </div>
          </div>

          <div className="login-card">
            <h3>Submit UPI Transaction Reference</h3>
            <p>After paying via UPI, enter your 12-digit UTR / Reference Number for office confirmation.</p>
            ${receipt
              ? html`<div className="alert-success">
                  Submitted! Receipt ID: <strong>${receipt.id}</strong> (Status: Pending Verification)
                </div>`
              : null}
            <form onSubmit=${handleUtrSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Student / Payer Name *</label>
                  <input type="text" required value=${form.payerName} onInput=${(e) => setForm({ ...form, payerName: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Phone Number *</label>
                  <input type="tel" required value=${form.phone} onInput=${(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Fee Head *</label>
                  <select
                    value=${form.feeHead}
                    onChange=${(e) => {
                      const chosen = feeItems.find((f) => f.label === e.target.value);
                      setForm({
                        ...form,
                        feeHead: e.target.value,
                        amount: chosen && Number(chosen.amount) > 0 ? chosen.amount : form.amount
                      });
                    }}
                  >
                    ${feeItems.map((f) => html`<option key=${f.id} value=${f.label}>${f.label}</option>`)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Amount (INR) *</label>
                  <input type="number" required min="1" value=${form.amount} onInput=${(e) => setForm({ ...form, amount: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label>12-Digit UPI UTR / Reference Number *</label>
                <input type="text" required value=${form.utrNumber} onInput=${(e) => setForm({ ...form, utrNumber: e.target.value })} />
              </div>
              <button type="submit" className="btn btn-primary form-submit" disabled=${submitting}>
                ${submitting ? "Submitting..." : "Submit UPI Reference â†’"}
              </button>
            </form>
          </div>
        </div>
      </section>
    `;
  }

  function MaintenanceOfflineScreen({ siteConfig }) {
    const maint = siteConfig.maintenance || {};
    return html`
      <div className="offline-overlay-center" role="status" aria-live="polite">
        <div className="offline-middle-card">
          <h1>${maint.offlineTitle || "Website Currently Offline"}</h1>
          <p>${maint.offlineMessage || "This website is temporarily offline for maintenance. Please check back later."}</p>
        </div>
      </div>
    `;
  }

  function HomePage({ data, preselectedCourse, onApplyCourse, onNavigate, onPlayVideo, onOpenGallery, onToast }) {
    const vis = data.siteConfig?.advancedTheme?.sectionVisibility || {};
    return html`
      <div>
        <${HeroSection} siteConfig=${data.siteConfig} onNavigate=${onNavigate} />
        ${vis.highlights !== false ? html`<${HighlightsStrip} />` : null}
        ${vis.about !== false ? html`<${AboutSection} siteConfig=${data.siteConfig} onNavigate=${onNavigate} />` : null}
        ${vis.teacher !== false ? html`<${TeacherSpotlight} siteConfig=${data.siteConfig} onNavigate=${onNavigate} />` : null}
        ${vis.courses !== false
          ? html`<${CoursesSection} courses=${data.courses} onApplyCourse=${onApplyCourse} onNavigate=${onNavigate} />`
          : null}
        ${vis.why !== false ? html`<${WhyChooseSection} siteConfig=${data.siteConfig} />` : null}
        ${vis.achievers !== false ? html`<${AchieversSection} achievers=${data.achievers} onNavigate=${onNavigate} />` : null}
        ${vis.achievements !== false
          ? html`<${AchievementsSection} achievements=${data.achievements} onNavigate=${onNavigate} />`
          : null}
        ${vis.announcements !== false ? html`<${AnnouncementsSection} announcements=${data.announcements} />` : null}
        ${vis.videos !== false
          ? html`<${VideosSection} videos=${data.videos} onPlayVideo=${onPlayVideo} onNavigate=${onNavigate} />`
          : null}
        ${vis.gallery !== false
          ? html`<${GallerySection} gallery=${data.gallery} onOpenItem=${onOpenGallery} onNavigate=${onNavigate} />`
          : null}
        ${vis.testimonials !== false ? html`<${TestimonialsSection} testimonials=${data.testimonials} onToast=${onToast} />` : null}
        ${vis.admission !== false
          ? html`<${AdmissionFormSection}
              courses=${data.courses}
              contact=${data.siteConfig?.contact}
              preselectedCourse=${preselectedCourse}
              onToast=${onToast}
            />`
          : null}
        <${StatusCheckerSection} />
        <${UpiFeeSection} upiSettings=${data.siteConfig?.upiSettings} onToast=${onToast} />
        ${vis.portal !== false ? html`<${PortalPromoSection} onNavigate=${onNavigate} />` : null}
        ${vis.contact !== false ? html`<${ContactSection} siteConfig=${data.siteConfig} onToast=${onToast} />` : null}
      </div>
    `;
  }

  window.PrayamPublicPages = {
    HomePage,
    AboutSection,
    TeacherSpotlight,
    CoursesSection,
    AchieversSection,
    AchievementsSection,
    VideosSection,
    GallerySection,
    ContactSection,
    MaintenanceOfflineScreen,
    UpiFeeSection
  };
})();

