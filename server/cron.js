const cron = require('node-cron');
const { db } = require('./config/firebase');
const { google } = require('googleapis');

// Run everyday at midnight (or every minute for testing: '* * * * *')
cron.schedule('0 0 * * *', async () => {
  console.log('Running daily file cleanup job...');
  try {
    const settingsDoc = await db.collection('settings').doc('appSettings').get();
    const retentionDays = settingsDoc.exists ? (settingsDoc.data().fileRetentionDays || 7) : 7;
    
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - retentionDays);
    const cutoffISO = cutoffDate.toISOString();

    const ordersSnap = await db.collection('orders')
      .where('createdAt', '<', cutoffISO)
      .get();

    if (ordersSnap.empty) {
      console.log('No old files to delete.');
      return;
    }

    for (const orderDoc of ordersSnap.docs) {
      const order = orderDoc.data();
      if (order.driveFileId) {
        const shopDoc = await db.collection('shops').doc(order.shopId).get();
        if (shopDoc.exists) {
          const shop = shopDoc.data();
          if (shop.googleDriveRefreshToken) {
            try {
              const oauth2Client = new google.auth.OAuth2(
                process.env.GOOGLE_CLIENT_ID,
                process.env.GOOGLE_CLIENT_SECRET
              );
              oauth2Client.setCredentials({ refresh_token: shop.googleDriveRefreshToken });
              const drive = google.drive({ version: 'v3', auth: oauth2Client });
              
              await drive.files.delete({ fileId: order.driveFileId });
              
              // Remove driveFileId from order so we don't try again
              await orderDoc.ref.update({ driveFileId: null });
              console.log(`Deleted file for order ${order.orderId}`);
            } catch (err) {
              console.error(`Failed to delete file for order ${order.orderId}:`, err.message);
            }
          }
        }
      }
    }
  } catch (error) {
    console.error('Error in cron job:', error);
  }
});
