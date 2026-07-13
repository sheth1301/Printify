const express = require('express');
const router = express.Router();
const { google } = require('googleapis');
const { db } = require('../config/firebase');

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  `http://localhost:5000/api/auth/google/callback`
);

router.get('/google', (req, res) => {
  const { uid } = req.query;
  if (!uid) return res.status(400).send('Missing uid parameter');

  const url = oauth2Client.generateAuthUrl({
    access_type: 'offline', // Request offline access to get a refresh token
    prompt: 'consent', // Force consent screen to ensure refresh token is returned
    scope: ['https://www.googleapis.com/auth/drive.file'],
    state: uid
  });

  res.redirect(url);
});

router.get('/google/callback', async (req, res) => {
  const { code, state: uid, error } = req.query;
  
  if (error) {
    console.error('Google OAuth Error:', error);
    return res.redirect('http://localhost:3000/dashboard/owner?drive=error');
  }
  
  if (!code || !uid) return res.status(400).send('Missing code or uid');

  try {
    const { tokens } = await oauth2Client.getToken(code);
    
    // We only update if we got a refresh token. 
    // If not, it means they already granted access previously and didn't see the consent screen.
    // The 'prompt: consent' parameter above should prevent this, but just in case.
    if (tokens.refresh_token) {
      // Setup Drive API client to create the folder
      oauth2Client.setCredentials(tokens);
      const drive = google.drive({ version: 'v3', auth: oauth2Client });
      
      // Check if PrintTech folder exists, if not create it
      let folderId;
      const resDrive = await drive.files.list({
        q: "mimeType='application/vnd.google-apps.folder' and name='PrintTech Uploads' and trashed=false",
        fields: 'files(id, name)'
      });
      
      if (resDrive.data.files.length > 0) {
        folderId = resDrive.data.files[0].id;
      } else {
        const folder = await drive.files.create({
          resource: {
            name: 'PrintTech Uploads',
            mimeType: 'application/vnd.google-apps.folder'
          },
          fields: 'id'
        });
        folderId = folder.data.id;
      }

      await db.collection('shops').doc(uid).update({
        googleDriveRefreshToken: tokens.refresh_token,
        googleDriveFolderId: folderId,
        googleDriveLinked: true
      });
    }

    res.redirect('http://localhost:3000/dashboard/owner?drive=success');
  } catch (err) {
    console.error('Error in google callback:', err);
    const errorMsg = err.message || 'Unknown error';
    res.redirect(`http://localhost:3000/dashboard/owner?drive=error&message=${encodeURIComponent(errorMsg)}`);
  }
});

module.exports = router;
