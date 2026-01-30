# Karya Admin Panel - Setup Guide

This guide will help you set up the Karya Admin panel with dummy data in MongoDB and Firebase users, so you can test and develop the application without the mobile app.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Firebase Setup](#firebase-setup)
3. [MongoDB Setup](#mongodb-setup)
4. [Backend Configuration](#backend-configuration)
5. [Testing the Setup](#testing-the-setup)
6. [Troubleshooting](#troubleshooting)

## Prerequisites

Before you begin, ensure you have:

- ✅ Node.js and npm installed
- ✅ MongoDB installed and running (or access to MongoDB Atlas)
- ✅ Firebase project created
- ✅ Access to your backend API (or ability to modify it)
- ✅ Firebase Admin SDK credentials (for programmatic user creation)

## Firebase Setup

### Step 1: Create Firebase Users

You have three options to create Firebase users:

#### Option A: Using Firebase Console (Manual)

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. Navigate to **Authentication** > **Users**
4. Click **Add user**
5. Enter phone number (e.g., `+919876543210`) or email
6. **Copy the User UID** - You'll need this for MongoDB
7. Repeat for all users you want to create

#### Option B: Using Firebase Admin SDK Script (Recommended)

1. Install Firebase Admin SDK:
   ```bash
   cd scripts
   npm install firebase-admin
   ```

2. Get your service account key:
   - Go to Firebase Console > Project Settings > Service Accounts
   - Click "Generate new private key"
   - Save it as `service-account-key.json` in the `scripts` folder

3. Run the script:
   ```bash
   node scripts/create-firebase-users.js
   ```

4. **Copy the UIDs** displayed at the end - you'll need them for MongoDB

#### Option C: Using Firebase Auth Emulator (For Development)

If you're using Firebase Emulators:

1. Start the emulator:
   ```bash
   firebase emulators:start --only auth
   ```

2. Access the emulator UI at `http://localhost:4000`
3. Add users manually through the UI

### Step 2: Update Firebase Configuration

Update `src/environments/environment.ts` with your Firebase config:

```typescript
export const environment = {
  firebaseConfig: {
    apiKey: 'your-api-key',
    authDomain: 'your-project.firebaseapp.com',
    projectId: 'your-project-id',
    storageBucket: 'your-project.appspot.com',
    messagingSenderId: 'your-sender-id',
    appId: 'your-app-id',
    measurementId: 'your-measurement-id',
  },
  production: false,
  useEmulators: true, // Set to false in production
  serverUrl: 'https://ks.tandemloop.net', // Your backend URL
};
```

## MongoDB Setup

### Step 1: Update Seed Scripts with Firebase UIDs

1. Open `scripts/mongodb-seed-users.js`
2. Replace the `firebaseUIDs` array with the actual UIDs you got from Firebase:
   ```javascript
   const firebaseUIDs = [
     'your-actual-firebase-uid-1', // Admin user
     'your-actual-firebase-uid-2', // Regular user 1
     // ... etc
   ];
   ```

3. Open `scripts/mongodb-seed-assistance.js`
4. Replace the `userUIDs` array with the same UIDs (excluding admin):
   ```javascript
   const userUIDs = [
     'your-actual-firebase-uid-2', // Regular user 1
     'your-actual-firebase-uid-3', // Regular user 2
     // ... etc (no admin UID here)
   ];
   ```

### Step 2: Run MongoDB Seed Scripts

#### Using mongosh (MongoDB Shell 6.0+):

```bash
mongosh "mongodb://localhost:27017/karya_db" scripts/mongodb-seed-users.js
mongosh "mongodb://localhost:27017/karya_db" scripts/mongodb-seed-assistance.js
```

#### Using mongo (Legacy MongoDB Shell):

```bash
mongo karya_db scripts/mongodb-seed-users.js
mongo karya_db scripts/mongodb-seed-assistance.js
```

#### Using MongoDB Atlas:

1. Connect to your cluster
2. Use MongoDB Compass or mongosh with connection string:
   ```bash
   mongosh "mongodb+srv://username:password@cluster.mongodb.net/karya_db" scripts/mongodb-seed-users.js
   ```

#### Using MongoDB Compass:

1. Open MongoDB Compass
2. Connect to your database
3. Select the database (e.g., `karya_db`)
4. Open the MongoDB shell in Compass
5. Copy and paste the contents of the seed scripts

### Step 3: Verify Data

Check that data was inserted:

```javascript
// In mongosh or MongoDB shell
use karya_db
db.users.countDocuments() // Should return 6
db.assistance.countDocuments() // Should return 10
```

## Backend Configuration

### Important: Admin User Verification

The admin panel checks if a user is an admin before allowing login. You need to ensure:

1. **In MongoDB**: The user document has `isAdmin: true`
2. **In Backend**: The phone number is registered as an admin (if your backend has this check)

The `verifyAdminUserByMobile` function in `src/shared/functions/authentication.function.ts` is currently returning `true` for all users (commented out). You may need to:

1. Uncomment and configure the backend check, OR
2. Ensure your backend allows the admin phone number

### Backend API Endpoints

Your backend should support these endpoints:

- `GET /getUser?uid=<uid>` - Get user details
- `GET /getAllUsers` - Get paginated user list
- `PATCH /updateUser` - Update user details
- `GET /getAssistance?id=<id>` - Get assistance request details
- `GET /getAllAssistance` - Get paginated assistance list
- `PATCH /updateAssistance` - Update assistance request

All requests should include Firebase Auth token in the `Authorization` header.

## Testing the Setup

### 1. Start the Development Server

```bash
npm install
npm start
```

The app should open at `http://localhost:4200`

### 2. Test Login

1. Navigate to the login page
2. Enter the admin phone number: `+919876543210` (or the one you configured)
3. You should receive an OTP (if using Firebase Auth Emulator, check the emulator UI)
4. Enter the OTP to log in

### 3. Verify Features

- ✅ **Users List**: Should show 6 users
- ✅ **User Details**: Click on any user to see details
- ✅ **Assistance Requests**: Should show 10 assistance requests
- ✅ **Assistance Details**: Click on any request to see details
- ✅ **Update Functionality**: Try updating assistance request details

## Data Structure Reference

### User Document Structure

```javascript
{
  _id: ObjectId,
  uid: "firebase-uid", // Must match Firebase UID
  username: "User Name",
  profession: "Job Title",
  primaryMobile: "+919876543210",
  primaryEmail: "user@example.com",
  profilePictureUrl: "",
  credits: {
    assistance: 5,
    mailGenerate: 2,
    resumeDownload: 1
  },
  details: {
    name: "Full Name",
    email: "email@example.com",
    mobile: "+919876543210",
    // ... resume details
  },
  metadata: {
    at: "2024-01-01T00:00:00Z",
    by: "firebase-uid",
    action: "created"
  },
  isAdmin: true/false
}
```

### Assistance Request Document Structure

```javascript
{
  _id: ObjectId("24-char-hex"),
  transactionId: "TXN12345",
  uid: "firebase-uid", // Must match a user's uid
  progressStatus: "open" | "completed" | "cancelled",
  stage: "notInitiated" | "attempt1" | "attempt2" | "attempt3" | "detailsCollected" | "resumeCreated" | "mailSent",
  notes: "Notes about the request",
  attempt1Comment: "Comment for first attempt",
  attempt2Comment: "Comment for second attempt",
  attempt3Comment: "Comment for third attempt",
  metadataCreate: {
    by: "firebase-uid",
    at: "2024-01-01T00:00:00Z",
    action: "created"
  },
  metadataUpdate: {
    by: "firebase-uid",
    at: "2024-01-01T00:00:00Z",
    action: "updated"
  }
}
```

## Troubleshooting

### Issue: "User not found" error

**Solution**: 
- Verify the `uid` in MongoDB matches the Firebase UID exactly
- Check that the user exists in Firebase Authentication
- Ensure the backend API is returning the correct user data

### Issue: "Admin verification failed"

**Solution**:
- Check that `isAdmin: true` is set in MongoDB for the admin user
- Verify the phone number is registered in your backend admin check
- Check the `verifyAdminUserByMobile` function

### Issue: "Cannot connect to backend"

**Solution**:
- Verify `serverUrl` in `environment.ts` is correct
- Check that the backend is running
- Verify CORS is configured on the backend
- Check network tab in browser DevTools for errors

### Issue: "Firebase Auth error"

**Solution**:
- Verify Firebase configuration in `environment.ts`
- Check Firebase project settings
- If using emulators, ensure they're running
- Verify phone number format includes country code

### Issue: "MongoDB connection error"

**Solution**:
- Ensure MongoDB is running
- Check connection string
- Verify database name is correct
- Check MongoDB logs for errors

### Issue: "No data showing in lists"

**Solution**:
- Verify seed scripts ran successfully
- Check MongoDB collections exist and have documents
- Verify API endpoints are working
- Check browser console for errors
- Verify Firebase Auth token is being sent with requests

## Additional Resources

- [Firebase Authentication Documentation](https://firebase.google.com/docs/auth)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Angular Firebase Documentation](https://github.com/angular/angularfire)

## Next Steps

After setup is complete:

1. ✅ Test all features in the admin panel
2. ✅ Customize dummy data as needed
3. ✅ Add more users/assistance requests if needed
4. ✅ Configure backend API endpoints
5. ✅ Set up production environment variables

## Support

If you encounter issues:

1. Check the troubleshooting section
2. Review Firebase and MongoDB logs
3. Check browser console for errors
4. Verify all configuration files are correct

---

**Note**: Remember to update the Firebase UIDs in the MongoDB seed scripts after creating Firebase users, as they must match exactly for the application to work correctly.

