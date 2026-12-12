/**
 * Prayam Mathematics Classes — Unified Firebase + Local Persistence Backend
 *
 * - Uses Firebase Auth, Cloud Firestore, and Firebase Storage when
 *   window.PRAYAM_FIREBASE_CONFIG is configured in firebase-config.js.
 * - Falls back cleanly to Local Browser Storage Mode when firebase-config.js
 *   still contains placeholder credentials, so every form and dashboard action
 *   persists and works out-of-the-box without requiring a Node.js build step.
 */
(function () {
  const STORAGE_KEY = "prayam_math_db_v1";
  const SESSION_KEY = "prayam_local_session_v1";

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function makeId(prefix) {
    const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
    const ts = Date.now().toString(36).toUpperCase().slice(-4);
    return `${prefix}-${ts}${rand}`;
  }

  function extractYoutubeId(url) {
    if (!url) return "";
    const str = String(url).trim();
    const match = str.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
    );
    return match ? match[1] : "";
  }

  function getYoutubeThumbnail(url) {
    const id = extractYoutubeId(url);
    return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : "";
  }

  function isFirebaseConfigured() {
    const cfg = window.PRAYAM_FIREBASE_CONFIG;
    return Boolean(
      cfg &&
        cfg.apiKey &&
        !String(cfg.apiKey).startsWith("YOUR_") &&
        cfg.projectId &&
        !String(cfg.projectId).startsWith("YOUR_") &&
        typeof window.firebase !== "undefined"
    );
  }

  let fbApp = null;
  let fbAuth = null;
  let fbDb = null;
  let fbStorage = null;
  let secondaryApp = null;

  if (isFirebaseConfigured()) {
    try {
      fbApp = window.firebase.apps.length
        ? window.firebase.app()
        : window.firebase.initializeApp(window.PRAYAM_FIREBASE_CONFIG);
      fbAuth = fbApp.auth();
      fbDb = fbApp.firestore();
      fbStorage = fbApp.storage();
    } catch (err) {
      console.error("Firebase initialization failed:", err);
    }
  }

  function getSecondaryAuth() {
    if (!isFirebaseConfigured()) return null;
    if (!secondaryApp) {
      const existing = window.firebase.apps.find((a) => a.name === "SecondaryProvisioner");
      secondaryApp =
        existing ||
        window.firebase.initializeApp(window.PRAYAM_FIREBASE_CONFIG, "SecondaryProvisioner");
    }
    return secondaryApp.auth();
  }

  // ---------------- LOCAL STORAGE SEED (only used when Firebase is not yet configured) ----------------
  function defaultLocalDb() {
    const d = deepClone(window.PRAYAM_DEFAULTS);
    return {
      siteConfig: d.siteConfig,
      courses: d.courses,
      achievers: d.achievers,
      achievements: d.achievements,
      videos: d.videos,
      gallery: d.gallery,
      testimonials: d.testimonials,
      announcements: d.announcements,
      admissions: [],
      admissionStatusLookup: {},
      notifications: [],
      enquiries: [],
      groups: [
        {
          id: "grp-10a",
          name: "Class 10 — Foundation & Board Batch",
          classLevel: "Class 10",
          schedule: "[Schedule Editable by Teacher]",
          description: "Core board syllabus, NCERT mastery & weekly practice tests."
        },
        {
          id: "grp-12a",
          name: "Class 12 — Calculus & Boards Batch",
          classLevel: "Class 12",
          schedule: "[Schedule Editable by Teacher]",
          description: "Advanced Class 12 board & competitive problem solving."
        }
      ],
      studyMaterials: [
        {
          id: "mat-1",
          title: "Quadratic Equations — Concept Sheet & Worksheet",
          classLevel: "Class 10",
          course: "Mathematics Classes 9–10",
          topic: "Algebra",
          type: "Worksheet",
          fileName: "quadratic-worksheet.txt",
          fileUrl:
            "data:text/plain;charset=utf-8," +
            encodeURIComponent(
              "PRAYAM MATHEMATICS CLASSES — Ram Nagar 1, Agartala\nClass 10 Worksheet: Quadratic Equations\n\n1. Solve by factorization: x^2 - 7x + 12 = 0\n2. Find the discriminant of 2x^2 - 4x + 3 = 0\n3. Find k if kx(x - 2) + 6 = 0 has two equal roots.\n\nUpload your real PDF notes & worksheets from the Teacher Panel or Admin Dashboard."
            ),
          uploadedBy: "Institute Staff",
          createdAt: new Date().toISOString()
        }
      ],
      tests: [
        {
          id: "test-1",
          title: "Algebra Diagnostic Assessment — Set A",
          classLevel: "Class 10",
          topic: "Quadratic Equations",
          durationMinutes: 20,
          totalMarks: 10,
          published: true,
          questions: [
            {
              id: "q1",
              question: "What is the discriminant of ax^2 + bx + c = 0?",
              options: ["b^2 - 4ac", "b^2 + 4ac", "4ac - b^2", "a^2 - 4bc"],
              correctIndex: 0,
              marks: 5
            },
            {
              id: "q2",
              question: "If the roots of a quadratic equation are equal, then D equals:",
              options: ["D > 0", "D < 0", "D = 0", "D = 1"],
              correctIndex: 2,
              marks: 5
            }
          ],
          createdAt: new Date().toISOString()
        }
      ],
      testSubmissions: [],
      feePayments: [],
      users: [
        {
          uid: "local-adv-admin",
          email: "advadmin@prayam.local",
          passwordHash: "PrayamAdv@2027",
          fullName: "Institute Super Administrator",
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
        {
          uid: "local-admin",
          email: "admin@prayam.local",
          passwordHash: "PrayamAdmin@2027",
          fullName: "Institute Administrator",
          role: "admin",
          status: "active",
          permissions: {
            manageAdmissions: true,
            manageStudents: true,
            manageMaterials: true,
            manageTests: true,
            manageContent: true,
            manageSettings: false
          }
        },
        {
          uid: "local-teacher",
          email: "teacher@prayam.local",
          passwordHash: "PrayamTeach@2027",
          fullName: "Pratik Saha (Pratik Sir)",
          role: "teacher",
          status: "active",
          permissions: {
            manageAdmissions: true,
            manageStudents: true,
            manageMaterials: true,
            manageTests: true,
            manageContent: false,
            manageSettings: false
          }
        },
        {
          uid: "local-student-1",
          email: "student@prayam.local",
          studentId: "PMC-STU-101",
          passwordHash: "PrayamStu@2027",
          fullName: "Sample Student Account",
          role: "student",
          status: "active",
          permissions: {}
        }
      ],
      students: [
        {
          id: "local-student-1",
          uid: "local-student-1",
          studentId: "PMC-STU-101",
          fullName: "Sample Student Account",
          email: "student@prayam.local",
          studentClass: "Class 10",
          course: "Mathematics Classes 9–10",
          board: "CBSE",
          school: "[School Name]",
          phone: "[Phone Number]",
          parentPhone: "[Parent Phone]",
          address: "Ram Nagar 1, Agartala",
          groupId: "grp-10a",
          applicationId: "",
          admissionStatus: "Approved",
          status: "active",
          photoUrl: "assets/student-placeholder.svg"
        }
      ],
      teachers: [
        {
          id: "local-teacher",
          uid: "local-teacher",
          fullName: "Pratik Saha (Pratik Sir)",
          email: "teacher@prayam.local",
          subject: "Mathematics (Classes 6–12, Competitive & JEE)",
          status: "active"
        }
      ],
      activityLogs: [
        {
          id: "log-init",
          action: "SYSTEM_INITIALIZED",
          details: "Local browser storage initialized. Connect Firebase in firebase-config.js for live cloud sync.",
          actorName: "System",
          actorRole: "system",
          timestamp: new Date().toISOString()
        }
      ]
    };
  }

  function loadLocalDb() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = defaultLocalDb();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw);
      return parsed;
    } catch (e) {
      return defaultLocalDb();
    }
  }

  function saveLocalDb(db) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function compressImageToDataUrl(file, maxDim = 1080, quality = 0.78) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        const out = canvas.toDataURL("image/jpeg", quality);
        resolve(out);
      };
      img.onerror = (err) => {
        URL.revokeObjectURL(url);
        reject(err);
      };
      img.src = url;
    });
  }

  // ---------------- UNIFIED BACKEND API ----------------
  const authListeners = new Set();

  function notifyAuthListeners(user) {
    authListeners.forEach((cb) => {
      try {
        cb(user);
      } catch (e) {
        console.error(e);
      }
    });
  }

  async function fetchCollectionFb(name, orderField) {
    if (!fbDb) return [];
    let ref = fbDb.collection(name);
    if (orderField) {
      try {
        const snap = await ref.orderBy(orderField, "asc").get();
        return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      } catch (_) {
        const snap = await ref.get();
        return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      }
    }
    const snap = await ref.get();
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }

  const Backend = {
    isLiveFirebase: isFirebaseConfigured,
    extractYoutubeId,
    getYoutubeThumbnail,

    async getBootstrapData() {
      const defaults = deepClone(window.PRAYAM_DEFAULTS);
      const normalizeSirPhoto = (cfg) => {
        if (!cfg) return cfg;
        if (!cfg.hero) cfg.hero = {};
        if (!cfg.teacher) cfg.teacher = {};
        if (!cfg.hero.teacherImage || cfg.hero.teacherImage === "assets/teacher-placeholder.svg") {
          cfg.hero.teacherImage = "sirs photo.png";
        }
        if (!cfg.teacher.image || cfg.teacher.image === "assets/teacher-placeholder.svg") {
          cfg.teacher.image = "sirs photo.png";
        }
        return cfg;
      };

      if (!isFirebaseConfigured() || !fbDb) {
        const db = loadLocalDb();
        const mergedCfg = normalizeSirPhoto({ ...defaults.siteConfig, ...(db.siteConfig || {}) });
        if (db.siteConfig) {
          db.siteConfig = mergedCfg;
          saveLocalDb(db);
        }
        return {
          mode: "local",
          siteConfig: mergedCfg,
          courses: db.courses && db.courses.length ? db.courses : defaults.courses,
          achievers: db.achievers && db.achievers.length ? db.achievers : defaults.achievers,
          achievements:
            db.achievements && db.achievements.length ? db.achievements : defaults.achievements,
          videos: db.videos && db.videos.length ? db.videos : defaults.videos,
          gallery: db.gallery && db.gallery.length ? db.gallery : defaults.gallery,
          testimonials:
            db.testimonials && db.testimonials.length ? db.testimonials : defaults.testimonials,
          announcements:
            db.announcements && db.announcements.length
              ? db.announcements
              : defaults.announcements
        };
      }

      try {
        const [
          siteSnap,
          courses,
          achievers,
          achievements,
          videos,
          gallery,
          testimonials,
          announcementsSnap
        ] = await Promise.all([
          fbDb.collection("siteConfig").get(),
          fetchCollectionFb("courses", "order"),
          fetchCollectionFb("achievers"),
          fetchCollectionFb("achievements"),
          fetchCollectionFb("videos"),
          fetchCollectionFb("gallery"),
          fetchCollectionFb("testimonials"),
          fbDb.collection("announcements").where("audience", "==", "public").get()
        ]);

        const mergedSiteConfig = deepClone(defaults.siteConfig);
        siteSnap.docs.forEach((doc) => {
          const docData = doc.data();
          if (Array.isArray(docData?.items)) {
            mergedSiteConfig[doc.id] = docData.items;
          } else {
            mergedSiteConfig[doc.id] = { ...(mergedSiteConfig[doc.id] || {}), ...docData };
          }
        });

        const announcements = announcementsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

        return {
          mode: "firebase",
          siteConfig: normalizeSirPhoto(mergedSiteConfig),
          courses: courses.length ? courses : defaults.courses,
          achievers: achievers.length ? achievers : defaults.achievers,
          achievements: achievements.length ? achievements : defaults.achievements,
          videos: videos.length ? videos : defaults.videos,
          gallery: gallery.length ? gallery : defaults.gallery,
          testimonials: testimonials.length ? testimonials : defaults.testimonials,
          announcements: announcements.length ? announcements : defaults.announcements
        };
      } catch (err) {
        console.error("Firestore public load fallback:", err);
        return { mode: "firebase", ...defaults, loadError: err.message };
      }
    },

    async saveSiteConfig(sectionKey, data, actor) {
      if (!isFirebaseConfigured() || !fbDb) {
        const db = loadLocalDb();
        db.siteConfig[sectionKey] = data;
        saveLocalDb(db);
        await this.logActivity("SITE_CONFIG_UPDATED", `Updated siteConfig.${sectionKey}`, actor);
        return data;
      }
      const firestoreDoc = Array.isArray(data) ? { items: data } : data;
      await fbDb.collection("siteConfig").doc(sectionKey).set(firestoreDoc, { merge: true });
      await this.logActivity("SITE_CONFIG_UPDATED", `Updated siteConfig.${sectionKey}`, actor);
      return data;
    },

    async saveCollectionItem(collectionName, item, actor) {
      const id = item.id || makeId(collectionName.slice(0, 3).toUpperCase());
      const payload = { ...item, id, updatedAt: new Date().toISOString() };
      if (!isFirebaseConfigured() || !fbDb) {
        const db = loadLocalDb();
        db[collectionName] = db[collectionName] || [];
        const idx = db[collectionName].findIndex((x) => x.id === id);
        if (idx >= 0) db[collectionName][idx] = payload;
        else db[collectionName].unshift(payload);
        saveLocalDb(db);
        await this.logActivity("CONTENT_SAVED", `${collectionName}:${id}`, actor);
        return payload;
      }
      await fbDb.collection(collectionName).doc(id).set(payload, { merge: true });
      await this.logActivity("CONTENT_SAVED", `${collectionName}:${id}`, actor);
      return payload;
    },

    async deleteCollectionItem(collectionName, id, actor) {
      if (!isFirebaseConfigured() || !fbDb) {
        const db = loadLocalDb();
        db[collectionName] = (db[collectionName] || []).filter((x) => x.id !== id);
        saveLocalDb(db);
        await this.logActivity("CONTENT_DELETED", `${collectionName}:${id}`, actor);
        return true;
      }
      await fbDb.collection(collectionName).doc(id).delete();
      await this.logActivity("CONTENT_DELETED", `${collectionName}:${id}`, actor);
      return true;
    },

    subscribePublicData(onUpdate) {
      if (!isFirebaseConfigured() || !fbDb) {
        const onStorage = (e) => {
          if (e.key === STORAGE_KEY) {
            this.getBootstrapData().then(onUpdate).catch(() => {});
          }
        };
        window.addEventListener("storage", onStorage);
        return () => window.removeEventListener("storage", onStorage);
      }

      let timer = null;
      const scheduleReload = () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          this.getBootstrapData().then(onUpdate).catch(() => {});
        }, 250);
      };

      const unsubs = [
        fbDb.collection("siteConfig").onSnapshot(scheduleReload, () => {}),
        fbDb.collection("courses").onSnapshot(scheduleReload, () => {}),
        fbDb.collection("achievers").onSnapshot(scheduleReload, () => {}),
        fbDb.collection("achievements").onSnapshot(scheduleReload, () => {}),
        fbDb.collection("videos").onSnapshot(scheduleReload, () => {}),
        fbDb.collection("gallery").onSnapshot(scheduleReload, () => {}),
        fbDb.collection("testimonials").onSnapshot(scheduleReload, () => {}),
        fbDb.collection("announcements").where("audience", "==", "public").onSnapshot(scheduleReload, () => {})
      ];
      return () => unsubs.forEach((u) => u && u());
    },

    async uploadFile(folder, file, options = {}) {
      if (!file) return "";
      const isImage = file.type && file.type.startsWith("image/");

      // 1. Prefer Google Drive if connected (ideal when Firebase Storage is unavailable)
      if (window.PrayamGoogleDrive && window.PrayamGoogleDrive.isConnected()) {
        try {
          const uploaded = await window.PrayamGoogleDrive.uploadFile(
            file,
            options.googleDriveConfig || {},
            true
          );
          return isImage ? uploaded.directImageUrl : uploaded.directDownloadUrl;
        } catch (driveErr) {
          console.warn("Google Drive upload skipped, trying Firebase Storage / compression:", driveErr);
        }
      }

      if (file.size > 15 * 1024 * 1024) {
        throw new Error("File size must be under 15 MB.");
      }

      // 2. Try Firebase Storage if live
      if (isFirebaseConfigured() && fbStorage) {
        try {
          const safeName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
          const ref = fbStorage.ref().child(`${folder}/${safeName}`);
          await ref.put(file);
          return await ref.getDownloadURL();
        } catch (storageErr) {
          console.warn("Firebase Storage upload failed, falling back to Firestore-safe image compression:", storageErr);
          if (!isImage) {
            throw new Error(
              "Firebase Storage is not available for non-image files. Connect Google Drive or paste a Google Drive share link instead."
            );
          }
        }
      }

      // 3. Cross-device Firestore-safe compressed image fallback (< 400 KB)
      if (isImage) {
        const compressed = await compressImageToDataUrl(file, 960, 0.74);
        if (compressed.length > 650000) {
          return await compressImageToDataUrl(file, 640, 0.62);
        }
        return compressed;
      }

      if (file.size > 500 * 1024) {
        throw new Error(
          "Document is too large without Storage. Connect Google Drive in Admin -> 11 Google Drive API or paste a Google Drive share link."
        );
      }
      return await readFileAsDataUrl(file);
    },

    // ---------------- ADMISSIONS ----------------
    async submitAdmission(formData, photoFile) {
      const applicationId = `PMC-2027-${Math.floor(1000 + Math.random() * 9000)}`;
      let photoUrl = "";
      if (photoFile) {
        photoUrl = await this.uploadFile("admissions/photos", photoFile);
      }
      const now = new Date().toISOString();
      const cleanPhone = String(formData.contactNumber || "").replace(/\D/g, "");
      const phoneLast4 = cleanPhone.slice(-4);

      const record = {
        id: applicationId,
        applicationId,
        studentName: formData.studentName.trim(),
        parentName: formData.parentName.trim(),
        dob: formData.dob,
        studentClass: formData.studentClass,
        schoolName: formData.schoolName.trim(),
        board: formData.board,
        contactNumber: formData.contactNumber.trim(),
        parentContactNumber: formData.parentContactNumber.trim(),
        address: formData.address.trim(),
        course: formData.course,
        previousMarks: formData.previousMarks.trim(),
        photoUrl,
        message: (formData.message || "").trim(),
        status: "Pending",
        remarks: "Application submitted. Waiting for teacher/admin review.",
        studentAccountCreated: false,
        createdAt: now,
        updatedAt: now
      };

      const lookupDoc = {
        applicationId,
        studentFirstName: record.studentName.split(" ")[0],
        studentClass: record.studentClass,
        course: record.course,
        phoneLast4,
        status: "Pending",
        remarks: record.remarks,
        updatedAt: now
      };

      const notification = {
        id: makeId("NTF"),
        type: "admission",
        title: `New Admission Application: ${record.studentName}`,
        body: `${applicationId} • ${record.studentClass} • ${record.course}`,
        applicationId,
        read: false,
        createdAt: now
      };

      if (!isFirebaseConfigured() || !fbDb) {
        const db = loadLocalDb();
        db.admissions.unshift(record);
        db.admissionStatusLookup[applicationId] = lookupDoc;
        db.notifications.unshift(notification);
        saveLocalDb(db);
        return { applicationId, record };
      }

      await fbDb.collection("admissions").doc(applicationId).set(record);
      await fbDb.collection("admissionStatusLookup").doc(applicationId).set(lookupDoc);
      await fbDb.collection("notifications").doc(notification.id).set(notification);
      return { applicationId, record };
    },

    async checkAdmissionStatus(applicationId, phoneVerify) {
      const id = String(applicationId || "").trim().toUpperCase();
      const digits = String(phoneVerify || "").replace(/\D/g, "");
      const last4 = digits.slice(-4);

      if (!id || last4.length < 4) {
        throw new Error("Enter your Application ID and at least the last 4 digits of your contact number.");
      }

      if (!isFirebaseConfigured() || !fbDb) {
        const db = loadLocalDb();
        const item = db.admissionStatusLookup[id];
        if (!item) throw new Error("No admission application found with that Application ID.");
        if (item.phoneLast4 !== last4) {
          throw new Error("Contact number verification did not match this Application ID.");
        }
        return item;
      }

      const snap = await fbDb.collection("admissionStatusLookup").doc(id).get();
      if (!snap.exists) {
        throw new Error("No admission application found with that Application ID.");
      }
      const data = snap.data();
      if (data.phoneLast4 !== last4) {
        throw new Error("Contact number verification did not match this Application ID.");
      }
      return data;
    },

    async listAdmissions() {
      if (!isFirebaseConfigured() || !fbDb) {
        return loadLocalDb().admissions || [];
      }
      const snap = await fbDb.collection("admissions").orderBy("createdAt", "desc").get();
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    },

    async updateAdmissionStatus(applicationId, status, remarks, actor) {
      const now = new Date().toISOString();
      const cleanRemarks =
        (remarks || "").trim() || `Status updated to ${status} by institute staff.`;
      if (!isFirebaseConfigured() || !fbDb) {
        const db = loadLocalDb();
        const item = db.admissions.find((a) => a.applicationId === applicationId);
        if (item) {
          item.status = status;
          item.remarks = cleanRemarks;
          item.updatedAt = now;
          item.reviewedBy = actor?.fullName || "Staff";
        }
        if (db.admissionStatusLookup[applicationId]) {
          db.admissionStatusLookup[applicationId].status = status;
          db.admissionStatusLookup[applicationId].remarks = cleanRemarks;
          db.admissionStatusLookup[applicationId].updatedAt = now;
        }
        saveLocalDb(db);
        await this.logActivity(
          "ADMISSION_STATUS_UPDATED",
          `${applicationId} -> ${status}`,
          actor
        );
        return item;
      }
      await fbDb.collection("admissions").doc(applicationId).update({
        status,
        remarks: cleanRemarks,
        updatedAt: now,
        reviewedBy: actor?.fullName || actor?.email || "Staff"
      });
      await fbDb.collection("admissionStatusLookup").doc(applicationId).update({
        status,
        remarks: cleanRemarks,
        updatedAt: now
      });
      await this.logActivity("ADMISSION_STATUS_UPDATED", `${applicationId} -> ${status}`, actor);
      return true;
    },

    // ---------------- ENQUIRIES & NOTIFICATIONS ----------------
    async submitEnquiry(payload) {
      const now = new Date().toISOString();
      const id = makeId("ENQ");
      const doc = { id, ...payload, status: "New", createdAt: now };
      const notif = {
        id: makeId("NTF"),
        type: "enquiry",
        title: `New Enquiry: ${payload.name}`,
        body: `${payload.phone} • ${payload.subject || "General Enquiry"}`,
        read: false,
        createdAt: now
      };
      if (!isFirebaseConfigured() || !fbDb) {
        const db = loadLocalDb();
        db.enquiries.unshift(doc);
        db.notifications.unshift(notif);
        saveLocalDb(db);
        return doc;
      }
      await fbDb.collection("enquiries").doc(id).set(doc);
      await fbDb.collection("notifications").doc(notif.id).set(notif);
      return doc;
    },

    async listEnquiries() {
      if (!isFirebaseConfigured() || !fbDb) return loadLocalDb().enquiries || [];
      const snap = await fbDb.collection("enquiries").orderBy("createdAt", "desc").get();
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    },

    async listNotifications() {
      if (!isFirebaseConfigured() || !fbDb) return loadLocalDb().notifications || [];
      const snap = await fbDb.collection("notifications").orderBy("createdAt", "desc").limit(40).get();
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    },

    async markNotificationRead(id) {
      if (!isFirebaseConfigured() || !fbDb) {
        const db = loadLocalDb();
        const item = db.notifications.find((n) => n.id === id);
        if (item) item.read = true;
        saveLocalDb(db);
        return true;
      }
      await fbDb.collection("notifications").doc(id).update({ read: true });
      return true;
    },

    // ---------------- AUTHENTICATION & USERS ----------------
    getCurrentLocalUser() {
      try {
        const uid = localStorage.getItem(SESSION_KEY);
        if (!uid) return null;
        const db = loadLocalDb();
        const user = db.users.find((u) => u.uid === uid);
        if (!user || user.status !== "active") return null;
        const studentProfile =
          user.role === "student" ? db.students.find((s) => s.uid === user.uid) : null;
        return { ...user, studentProfile };
      } catch (_) {
        return null;
      }
    },

    onAuthChange(callback) {
      authListeners.add(callback);
      if (!isFirebaseConfigured() || !fbAuth) {
        callback(this.getCurrentLocalUser());
        return () => authListeners.delete(callback);
      }
      const unsub = fbAuth.onAuthStateChanged(async (fbUser) => {
        if (!fbUser) {
          callback(null);
          return;
        }
        try {
          const userSnap = await fbDb.collection("users").doc(fbUser.uid).get();
          if (!userSnap.exists) {
            callback({ uid: fbUser.uid, email: fbUser.email, role: "guest", status: "inactive" });
            return;
          }
          const userData = { uid: fbUser.uid, ...userSnap.data() };
          let studentProfile = null;
          if (userData.role === "student") {
            const stuSnap = await fbDb.collection("students").doc(fbUser.uid).get();
            if (stuSnap.exists) studentProfile = { id: stuSnap.id, ...stuSnap.data() };
          }
          callback({ ...userData, studentProfile });
        } catch (err) {
          console.error("Error loading user profile:", err);
          callback(null);
        }
      });
      return () => {
        authListeners.delete(callback);
        unsub();
      };
    },

    async login(identifier, password) {
      const idClean = String(identifier || "").trim();
      if (!idClean || !password) {
        throw new Error("Please enter both your Email / Student ID and password.");
      }

      if (!isFirebaseConfigured() || !fbAuth) {
        const db = loadLocalDb();
        const user = db.users.find(
          (u) =>
            u.email.toLowerCase() === idClean.toLowerCase() ||
            (u.studentId && u.studentId.toLowerCase() === idClean.toLowerCase())
        );
        if (!user || user.passwordHash !== password) {
          throw new Error("Invalid credentials. Please check your Email / Student ID and password.");
        }
        if (user.status !== "active") {
          throw new Error("This account is currently deactivated. Contact the institute office.");
        }
        localStorage.setItem(SESSION_KEY, user.uid);
        const full = this.getCurrentLocalUser();
        notifyAuthListeners(full);
        await this.logActivity("PORTAL_LOGIN", `${user.role} signed in`, user);
        return full;
      }

      // Firebase Auth uses email + password
      if (!idClean.includes("@")) {
        throw new Error("Please sign in with your institute-issued email address.");
      }
      const cred = await fbAuth.signInWithEmailAndPassword(idClean, password);
      const userSnap = await fbDb.collection("users").doc(cred.user.uid).get();
      if (!userSnap.exists) {
        const uid = cred.user.uid;
        const email = cred.user.email;
        await fbAuth.signOut();
        const err = new Error(
          `Signed in to Firebase Auth, but Firestore document users/${uid} does not exist yet.`
        );
        err.missingProfileUid = uid;
        err.missingProfileEmail = email;
        throw err;
      }
      const userData = { uid: cred.user.uid, ...userSnap.data() };
      if (userData.status !== "active") {
        await fbAuth.signOut();
        throw new Error("Your portal account is inactive. Please contact Prayam Mathematics Classes.");
      }
      let studentProfile = null;
      if (userData.role === "student") {
        const stuSnap = await fbDb.collection("students").doc(cred.user.uid).get();
        if (stuSnap.exists) studentProfile = { id: stuSnap.id, ...stuSnap.data() };
      }
      await this.logActivity("PORTAL_LOGIN", `${userData.role} signed in`, userData);
      return { ...userData, studentProfile };
    },

    async logout() {
      if (!isFirebaseConfigured() || !fbAuth) {
        localStorage.removeItem(SESSION_KEY);
        notifyAuthListeners(null);
        return;
      }
      await fbAuth.signOut();
    },

    async createPortalAccount(payload, actor) {
      const {
        email,
        password,
        fullName,
        role,
        studentClass,
        course,
        board,
        school,
        phone,
        parentPhone,
        address,
        groupId,
        applicationId,
        permissions
      } = payload;

      if (!email || !password || !fullName || !role) {
        throw new Error("Full name, email, password, and role are required.");
      }
      if (password.length < 6) {
        throw new Error("Password must be at least 6 characters.");
      }

      const now = new Date().toISOString();
      const studentId = role === "student" ? payload.studentId || makeId("PMC-STU") : "";

      if (!isFirebaseConfigured() || !fbAuth) {
        const db = loadLocalDb();
        if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
          throw new Error("An account with this email already exists.");
        }
        const uid = makeId("USR");
        const newUser = {
          uid,
          email: email.trim(),
          passwordHash: password,
          fullName: fullName.trim(),
          role,
          studentId,
          status: "active",
          permissions: permissions || {},
          createdAt: now
        };
        db.users.push(newUser);
        if (role === "student") {
          let resolvedGroupId = groupId || "";
          if (!resolvedGroupId && course) {
            const existingGroup = (db.groups || []).find(
              (g) => (g.course && g.course === course) || g.name.toLowerCase().includes(course.toLowerCase())
            );
            if (existingGroup) {
              resolvedGroupId = existingGroup.id;
            } else {
              resolvedGroupId = makeId("GRP");
              db.groups = db.groups || [];
              db.groups.unshift({
                id: resolvedGroupId,
                name: `${course} — Official Batch`,
                course,
                classLevel: studentClass || "All Classes",
                schedule: "[Schedule Editable by Teacher]",
                description: `Auto-created course group for ${course}`
              });
            }
          }
          db.students.unshift({
            id: uid,
            uid,
            studentId,
            fullName: fullName.trim(),
            email: email.trim(),
            studentClass: studentClass || "Class 10",
            course: course || "",
            board: board || "CBSE",
            school: school || "",
            phone: phone || "",
            parentPhone: parentPhone || "",
            address: address || "",
            groupId: resolvedGroupId,
            applicationId: applicationId || "",
            admissionStatus: applicationId ? "Approved" : "Enrolled",
            status: "active",
            photoUrl: payload.photoUrl || "assets/student-placeholder.svg",
            createdAt: now
          });
          if (applicationId) {
            const adm = db.admissions.find((a) => a.applicationId === applicationId);
            if (adm) adm.studentAccountCreated = true;
          }
        } else if (role === "teacher") {
          db.teachers.unshift({
            id: uid,
            uid,
            fullName: fullName.trim(),
            email: email.trim(),
            subject: "Mathematics",
            status: "active",
            createdAt: now
          });
        }
        saveLocalDb(db);
        await this.logActivity("ACCOUNT_CREATED", `${role}: ${email}`, actor);
        return newUser;
      }

      // Firebase Client provisioning via secondary app so current admin stays signed in
      const secAuth = getSecondaryAuth();
      const cred = await secAuth.createUserWithEmailAndPassword(email.trim(), password);
      const uid = cred.user.uid;
      await secAuth.signOut();

      const newUserDoc = {
        uid,
        email: email.trim(),
        fullName: fullName.trim(),
        role,
        studentId,
        status: "active",
        permissions: permissions || {},
        createdAt: now
      };
      await fbDb.collection("users").doc(uid).set(newUserDoc);

      if (role === "student") {
        let resolvedGroupId = groupId || "";
        if (!resolvedGroupId && course) {
          const allGroups = await this.listGroups();
          const matched = allGroups.find(
            (g) => (g.course && g.course === course) || (g.name || "").toLowerCase().includes(course.toLowerCase())
          );
          if (matched) {
            resolvedGroupId = matched.id;
          } else {
            const createdGroup = await this.saveGroup(
              {
                name: `${course} — Official Batch`,
                course,
                classLevel: studentClass || "All Classes",
                schedule: "[Schedule Editable by Teacher]",
                description: `Auto-created course group for ${course}`
              },
              actor
            );
            resolvedGroupId = createdGroup.id;
          }
        }
        await fbDb
          .collection("students")
          .doc(uid)
          .set({
            id: uid,
            uid,
            studentId,
            fullName: fullName.trim(),
            email: email.trim(),
            studentClass: studentClass || "Class 10",
            course: course || "",
            board: board || "CBSE",
            school: school || "",
            phone: phone || "",
            parentPhone: parentPhone || "",
            address: address || "",
            groupId: resolvedGroupId,
            applicationId: applicationId || "",
            admissionStatus: applicationId ? "Approved" : "Enrolled",
            status: "active",
            photoUrl: payload.photoUrl || "assets/student-placeholder.svg",
            createdAt: now
          });
        if (applicationId) {
          await fbDb
            .collection("admissions")
            .doc(applicationId)
            .update({ studentAccountCreated: true });
        }
      } else if (role === "teacher") {
        await fbDb.collection("teachers").doc(uid).set({
          id: uid,
          uid,
          fullName: fullName.trim(),
          email: email.trim(),
          subject: "Mathematics",
          status: "active",
          createdAt: now
        });
      }

      await this.logActivity("ACCOUNT_CREATED", `${role}: ${email}`, actor);
      return newUserDoc;
    },

    async listUsers() {
      if (!isFirebaseConfigured() || !fbDb) {
        return (loadLocalDb().users || []).map(({ passwordHash, ...rest }) => rest);
      }
      const snap = await fbDb.collection("users").get();
      return snap.docs.map((d) => ({ uid: d.id, ...d.data() }));
    },

    async updateUserAccount(uid, updates, actor) {
      if (!isFirebaseConfigured() || !fbDb) {
        const db = loadLocalDb();
        const u = db.users.find((x) => x.uid === uid);
        if (u) Object.assign(u, updates);
        const s = db.students.find((x) => x.uid === uid);
        if (s && updates.status) s.status = updates.status;
        saveLocalDb(db);
        await this.logActivity("USER_UPDATED", `${uid} updated`, actor);
        return u;
      }
      await fbDb.collection("users").doc(uid).update(updates);
      if (updates.status) {
        const stuSnap = await fbDb.collection("students").doc(uid).get();
        if (stuSnap.exists) {
          await fbDb.collection("students").doc(uid).update({ status: updates.status });
        }
      }
      await this.logActivity("USER_UPDATED", `${uid} updated`, actor);
      return true;
    },

    // ---------------- STUDENTS, GROUPS, MATERIALS, TESTS ----------------
    async listStudents() {
      if (!isFirebaseConfigured() || !fbDb) return loadLocalDb().students || [];
      const snap = await fbDb.collection("students").get();
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    },

    async updateStudentProfile(uid, updates, actor) {
      if (!isFirebaseConfigured() || !fbDb) {
        const db = loadLocalDb();
        const s = db.students.find((x) => x.uid === uid || x.id === uid);
        if (s) Object.assign(s, updates);
        saveLocalDb(db);
        await this.logActivity("STUDENT_PROFILE_UPDATED", uid, actor);
        return s;
      }
      await fbDb.collection("students").doc(uid).update(updates);
      await this.logActivity("STUDENT_PROFILE_UPDATED", uid, actor);
      return true;
    },

    async listGroups() {
      if (!isFirebaseConfigured() || !fbDb) return loadLocalDb().groups || [];
      return await fetchCollectionFb("groups");
    },

    async saveGroup(group, actor) {
      return await this.saveCollectionItem("groups", group, actor);
    },

    async deleteGroup(id, actor) {
      return await this.deleteCollectionItem("groups", id, actor);
    },

    async listMaterials() {
      if (!isFirebaseConfigured() || !fbDb) return loadLocalDb().studyMaterials || [];
      const snap = await fbDb.collection("studyMaterials").orderBy("createdAt", "desc").get();
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    },

    async saveMaterial(material, file, actor) {
      let fileUrl = material.fileUrl || "";
      let fileName = material.fileName || "";
      if (file) {
        fileUrl = await this.uploadFile("materials", file);
        fileName = file.name;
      }
      const payload = {
        ...material,
        fileUrl,
        fileName,
        uploadedBy: actor?.fullName || actor?.email || "Teacher",
        createdAt: material.createdAt || new Date().toISOString()
      };
      return await this.saveCollectionItem("studyMaterials", payload, actor);
    },

    async deleteMaterial(id, actor) {
      return await this.deleteCollectionItem("studyMaterials", id, actor);
    },

    async listAllAnnouncements() {
      if (!isFirebaseConfigured() || !fbDb) return loadLocalDb().announcements || [];
      const snap = await fbDb.collection("announcements").orderBy("date", "desc").get();
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    },

    async listTests() {
      if (!isFirebaseConfigured() || !fbDb) return loadLocalDb().tests || [];
      const snap = await fbDb.collection("tests").orderBy("createdAt", "desc").get();
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    },

    async saveTest(test, actor) {
      const payload = {
        ...test,
        createdAt: test.createdAt || new Date().toISOString(),
        createdBy: actor?.fullName || "Teacher"
      };
      return await this.saveCollectionItem("tests", payload, actor);
    },

    async deleteTest(id, actor) {
      return await this.deleteCollectionItem("tests", id, actor);
    },

    async listSubmissions(studentUid) {
      if (!isFirebaseConfigured() || !fbDb) {
        const list = loadLocalDb().testSubmissions || [];
        return studentUid ? list.filter((s) => s.studentUid === studentUid) : list;
      }
      const ref = fbDb.collection("testSubmissions");
      const snap = studentUid
        ? await ref.where("studentUid", "==", studentUid).get()
        : await ref.orderBy("submittedAt", "desc").get();
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    },

    async submitTestAnswers(submission, actor) {
      const id = makeId("SUB");
      const doc = {
        id,
        ...submission,
        submittedAt: new Date().toISOString()
      };
      if (!isFirebaseConfigured() || !fbDb) {
        const db = loadLocalDb();
        db.testSubmissions.unshift(doc);
        saveLocalDb(db);
        await this.logActivity("TEST_SUBMITTED", `${submission.testTitle}`, actor);
        return doc;
      }
      await fbDb.collection("testSubmissions").doc(id).set(doc);
      await this.logActivity("TEST_SUBMITTED", `${submission.testTitle}`, actor);
      return doc;
    },

    async gradeSubmission(submissionId, marksAwarded, feedback, actor) {
      const updates = {
        marksAwarded: Number(marksAwarded),
        feedback: feedback || "",
        graded: true,
        gradedAt: new Date().toISOString(),
        gradedBy: actor?.fullName || "Teacher"
      };
      if (!isFirebaseConfigured() || !fbDb) {
        const db = loadLocalDb();
        const sub = db.testSubmissions.find((s) => s.id === submissionId);
        if (sub) Object.assign(sub, updates);
        saveLocalDb(db);
        await this.logActivity("TEST_GRADED", `${submissionId} -> ${marksAwarded}`, actor);
        return sub;
      }
      await fbDb.collection("testSubmissions").doc(submissionId).update(updates);
      await this.logActivity("TEST_GRADED", `${submissionId} -> ${marksAwarded}`, actor);
      return true;
    },

    async approveReExam(submissionId, teacherNote, actor) {
      const updates = {
        reExamApproved: true,
        status: "Re-Exam Approved",
        feedback: teacherNote || "Teacher marked student innocent and approved Re-Exam.",
        reExamApprovedBy: actor?.fullName || actor?.email || "Teacher",
        reExamApprovedAt: new Date().toISOString()
      };
      if (!isFirebaseConfigured() || !fbDb) {
        const db = loadLocalDb();
        const sub = db.testSubmissions.find((s) => s.id === submissionId);
        if (sub) Object.assign(sub, updates);
        saveLocalDb(db);
        await this.logActivity("REEXAM_APPROVED", submissionId, actor);
        return sub;
      }
      await fbDb.collection("testSubmissions").doc(submissionId).update(updates);
      await this.logActivity("REEXAM_APPROVED", submissionId, actor);
      return true;
    },

    async submitReview(review, actor) {
      const payload = {
        id: makeId("REV"),
        author: String(review.author || "").trim(),
        relation: String(review.relation || "").trim(),
        quote: String(review.quote || "").trim(),
        rating: Number(review.rating || 5),
        studentUid: actor?.uid || "",
        status: "Pending",
        createdAt: new Date().toISOString()
      };
      return await this.saveCollectionItem("testimonials", payload, actor);
    },

    async logActivity(action, details, actor) {
      const entry = {
        id: makeId("LOG"),
        action,
        details: details || "",
        actorName: actor?.fullName || actor?.email || "Visitor",
        actorRole: actor?.role || "guest",
        timestamp: new Date().toISOString()
      };
      if (!isFirebaseConfigured() || !fbDb) {
        const db = loadLocalDb();
        db.activityLogs = db.activityLogs || [];
        db.activityLogs.unshift(entry);
        if (db.activityLogs.length > 200) db.activityLogs.length = 200;
        saveLocalDb(db);
        return;
      }
      try {
        await fbDb.collection("activityLogs").doc(entry.id).set(entry);
      } catch (_) {
        // Ignore logging errors for non-authenticated public visitors
      }
    },

    async listActivityLogs() {
      if (!isFirebaseConfigured() || !fbDb) return loadLocalDb().activityLogs || [];
      const snap = await fbDb.collection("activityLogs").orderBy("timestamp", "desc").limit(100).get();
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    },

    async listFeePayments() {
      if (!isFirebaseConfigured() || !fbDb) return loadLocalDb().feePayments || [];
      const snap = await fbDb.collection("feePayments").orderBy("createdAt", "desc").get();
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    },

    async submitFeePayment(payment, actor) {
      const id = makeId("UPI");
      const doc = {
        id,
        ...payment,
        status: "Pending Verification",
        createdAt: new Date().toISOString()
      };
      if (!isFirebaseConfigured() || !fbDb) {
        const db = loadLocalDb();
        db.feePayments = db.feePayments || [];
        db.feePayments.unshift(doc);
        saveLocalDb(db);
        await this.logActivity("UPI_PAYMENT_SUBMITTED", `${id} • ₹${doc.amount}`, actor);
        return doc;
      }
      await fbDb.collection("feePayments").doc(id).set(doc);
      await this.logActivity("UPI_PAYMENT_SUBMITTED", `${id} • ₹${doc.amount}`, actor);
      return doc;
    },

    async updateFeePaymentStatus(id, status, remarks, actor) {
      const updates = {
        status,
        remarks: remarks || "",
        verifiedAt: new Date().toISOString(),
        verifiedBy: actor?.fullName || actor?.email || "Admin"
      };
      if (!isFirebaseConfigured() || !fbDb) {
        const db = loadLocalDb();
        const item = (db.feePayments || []).find((p) => p.id === id);
        if (item) Object.assign(item, updates);
        saveLocalDb(db);
        await this.logActivity("UPI_PAYMENT_UPDATED", `${id} -> ${status}`, actor);
        return item;
      }
      await fbDb.collection("feePayments").doc(id).update(updates);
      await this.logActivity("UPI_PAYMENT_UPDATED", `${id} -> ${status}`, actor);
      return true;
    },

    async resetLocalDataToDefaults() {
      if (isFirebaseConfigured()) {
        throw new Error("Reset is only available in Local Browser Storage Mode.");
      }
      const fresh = defaultLocalDb();
      saveLocalDb(fresh);
      return fresh;
    },

    async seedDefaultsToFirestore(actor) {
      if (!isFirebaseConfigured() || !fbDb) {
        return await this.resetLocalDataToDefaults();
      }
      const defaults = deepClone(window.PRAYAM_DEFAULTS);
      const batch = fbDb.batch();
      Object.entries(defaults.siteConfig).forEach(([key, val]) => {
        const ref = fbDb.collection("siteConfig").doc(key);
        batch.set(ref, Array.isArray(val) ? { items: val } : val, { merge: true });
      });
      ["courses", "achievers", "achievements", "videos", "gallery", "testimonials", "announcements"].forEach(
        (col) => {
          (defaults[col] || []).forEach((item) => {
            const ref = fbDb.collection(col).doc(item.id);
            batch.set(ref, item, { merge: true });
          });
        }
      );
      await batch.commit();
      await this.logActivity("FIRESTORE_SEEDED", "Seeded default website content to Firestore", actor);
      return true;
    }
  };

  window.PrayamBackend = Backend;
})();
