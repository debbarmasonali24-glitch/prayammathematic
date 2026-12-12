# Prayam Mathematics Classes — Web Platform & Student Management Portal

**Location:** 2nd Crossing, 1 Ram Nagar Road, near Shani Temple, Ram Nagar, Agartala, Tripura – 799002  
**Teacher / Tutor:** Pratik Saha (Pratik Sir)  
**Phone / WhatsApp:** +91 96123 76616  

## Architecture

- **Frontend:** Browser-ready React 18 + HTM (`index.html`, `style.css`, `js/`) — runs directly with no Node.js build step required.
- **Backend:** Firebase Authentication, Cloud Firestore, and Firebase Storage (`firebase-config.js`, `js/backend.js`, `firestore.rules`, `storage.rules`, `firebase.json`).
- **Dual Persistence Mode:** Automatically uses live Firebase when `firebase-config.js` has real project credentials; falls back to Local Browser Storage (`localStorage`) when placeholder credentials are present so all forms, admissions, status tracking, and portals work immediately for local testing.

## Connecting Live Firebase

1. Create a Firebase project at https://console.firebase.google.com/
2. Enable **Authentication** (Email/Password), **Cloud Firestore**, and **Firebase Storage**.
3. Register a Web App in Firebase Project Settings and paste the public `firebaseConfig` object into `firebase-config.js`.
4. Deploy `firestore.rules` and `storage.rules` using the Firebase CLI (`firebase deploy --only firestore:rules,storage`) or paste them into the Firebase Console Rules tabs.
5. Create your initial `advanced_admin` user in Firebase Authentication, then add a matching document in Firestore at `users/<UID>`:
   ```json
   {
     "uid": "<UID>",
     "email": "your-admin-email@example.com",
     "fullName": "Pratik Saha (Pratik Sir)",
     "role": "advanced_admin",
     "status": "active",
     "permissions": {
       "manageAdmissions": true,
       "manageStudents": true,
       "manageMaterials": true,
       "manageTests": true,
       "manageContent": true,
       "manageSettings": true
     }
   }
   ```
6. Sign in at `#portal` to create Teacher, Admin, and Student accounts from the dashboard.

## Important Security & Content Notes

- Never place Firebase Admin SDK credentials or private service-account keys in frontend files.
- Submitting the Online Admission Form never auto-approves or auto-creates student accounts; staff must manually review (`Pending` → `Under Review` → `Approved` / `Rejected`) and activate student credentials.
- Teacher qualification (`B.Tech`) and experience (`approx. 3 years`) are editable in the Admin Dashboard and marked for institute confirmation before official publication.
