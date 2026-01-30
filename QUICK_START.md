# Quick Start Checklist

Follow these steps to get your Karya Admin panel working with dummy data:

## ✅ Step-by-Step Setup

### 1. Firebase Setup (5 minutes)

- [ ] Go to Firebase Console and create/get your Firebase project
- [ ] Copy Firebase config to `src/environments/environment.ts`
- [ ] Choose one method to create users:
  - [ ] **Option A**: Use Firebase Console (manual)
  - [ ] **Option B**: Use `scripts/create-firebase-users.js` (recommended)
  - [ ] **Option C**: Use Firebase Auth Emulator (for dev)
- [ ] **Copy all Firebase UIDs** - You'll need these for MongoDB!

### 2. MongoDB Setup (10 minutes)

- [ ] Ensure MongoDB is running (local or Atlas)
- [ ] Open `scripts/mongodb-seed-users.js`
- [ ] Replace `firebaseUIDs` array with your actual Firebase UIDs
- [ ] Open `scripts/mongodb-seed-assistance.js`
- [ ] Replace `userUIDs` array with your actual Firebase UIDs (no admin)
- [ ] Run seed scripts:
  ```bash
  mongosh "mongodb://localhost:27017/karya_db" scripts/mongodb-seed-users.js
  mongosh "mongodb://localhost:27017/karya_db" scripts/mongodb-seed-assistance.js
  ```
- [ ] Verify data: `db.users.countDocuments()` should return 6

### 3. Backend Configuration (if needed)

- [ ] Verify backend API is running at `https://ks.tandemloop.net`
- [ ] Check that backend accepts Firebase Auth tokens
- [ ] Ensure backend has admin phone number registered (if required)
- [ ] Test API endpoints manually or via Postman

### 4. Frontend Setup (2 minutes)

- [ ] Install dependencies: `npm install`
- [ ] Update `src/environments/environment.ts` with Firebase config
- [ ] Start dev server: `npm start`
- [ ] App should open at `http://localhost:4200`

### 5. Test Login

- [ ] Navigate to login page
- [ ] Enter admin phone: `+919876543210` (or your configured number)
- [ ] Receive OTP (check Firebase Emulator UI if using emulators)
- [ ] Enter OTP and log in
- [ ] Should redirect to users page

### 6. Verify Features

- [ ] **Users List**: Should show 6 users
- [ ] **User Details**: Click a user, should see full details
- [ ] **Assistance Requests**: Should show 10 requests
- [ ] **Assistance Details**: Click a request, should see details
- [ ] **Update**: Try updating an assistance request

## 🚨 Common Issues & Quick Fixes

| Issue | Quick Fix |
|-------|-----------|
| "User not found" | Check UID matches between Firebase and MongoDB |
| "Admin verification failed" | Ensure `isAdmin: true` in MongoDB for admin user |
| "Cannot connect to backend" | Check `serverUrl` in environment.ts |
| "No data showing" | Verify seed scripts ran successfully |
| "Firebase Auth error" | Check Firebase config and emulator settings |

## 📝 Important Notes

1. **UID Matching**: Firebase UID must match MongoDB `uid` field exactly
2. **Admin User**: Must have `isAdmin: true` in MongoDB
3. **Phone Format**: Must include country code (e.g., `+91`)
4. **Backend**: Currently `verifyAdminUserByMobile` returns `true` for all (dev mode)

## 🎯 What You Should Have

After setup:
- ✅ 6 Firebase users created
- ✅ 6 user documents in MongoDB
- ✅ 10 assistance requests in MongoDB
- ✅ Admin panel accessible and functional
- ✅ Can log in with admin phone number
- ✅ Can view and manage users and assistance requests

## 📚 Need More Help?

- See [SETUP_GUIDE.md](./SETUP_GUIDE.md) for detailed instructions
- Check [scripts/README.md](./scripts/README.md) for script details
- Review Firebase and MongoDB logs for errors

---

**Time Estimate**: ~20 minutes total setup time

