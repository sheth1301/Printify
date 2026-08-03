const router = require('express').Router();
const Shop = require('../models/Shop');
const protect = require('../middleware/auth');
const requireRole = require('../middleware/requireRole');
const { getShopById, updateShopStatus } = require('../controllers/shopController');
const { db } = require('../config/firebase');

/* ── GET /api/shops — list all / search ─────────── */
router.get('/', async (req, res) => {
  try {
    const { status, search } = req.query;
    let shops = [];

    if (db) {
      const snapshot = await db.collection('shops').get();
      shops = snapshot.docs.map(doc => ({ _id: doc.id, id: doc.id, ...doc.data() }));

      if (status && status !== 'all') {
        shops = shops.filter(s => s.status === status);
      }
      if (search) {
        const searchLower = search.toLowerCase();
        shops = shops.filter(s => s.name && s.name.toLowerCase().includes(searchLower));
      }
    } else {
      let query = {};
      if (status && status !== 'all') query.status = status;
      if (search) query.name = { $regex: search, $options: 'i' };
      shops = await Shop.find(query).sort({ rating: -1 });
    }

    return res.json(shops);
  } catch (err) {
    console.error('Error fetching shops:', err);
    return res.status(500).json({ message: err.message || 'Unable to fetch shops' });
  }
});

/* ── GET /api/shops/me — current owner shop ────────────── */
router.get('/me', protect, requireRole('shopOwner'), async (req, res) => {
  try {
    if (db) {
      const docRef = await db.collection('shops').doc(req.user.uid).get();
      if (!docRef.exists) {
        return res.status(404).json({ message: 'Shop setup incomplete' });
      }
      return res.json({ _id: docRef.id, id: docRef.id, ...docRef.data() });
    }

    const shop = await Shop.findOne({ owner: req.user._id }).populate('owner', 'name email');
    if (!shop) {
      return res.status(404).json({ message: 'Shop setup incomplete' });
    }
    return res.json(shop);
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Unable to fetch shop' });
  }
});

/* ── GET /api/shops/:id — single shop ───────────── */
router.get('/:id', getShopById);

/* ── POST /api/shops — create shop (owner only) ─── */
router.post('/', protect, requireRole('shopOwner'), async (req, res) => {
  try {
    const { name, address, phone, hours, services, location } = req.body;
    if (!name || !address) return res.status(400).json({ message: 'Name and address required' });

    if (db) {
      const docId = req.user.uid;
      const shopData = {
        ownerId: req.user.uid,
        ownerEmail: req.user.email,
        name: String(name).trim(),
        address: String(address).trim(),
        phone: phone ? String(phone).trim() : '',
        hours: hours ? String(hours).trim() : '',
        services: services || [],
        location: location || null,
        status: 'open',
        queueTime: 5,
        rating: 5.0,
        reviews: 1,
        createdAt: new Date().toISOString()
      };
      await db.collection('shops').doc(docId).set(shopData, { merge: true });
      return res.status(201).json({ _id: docId, id: docId, ...shopData });
    }

    const existingShop = await Shop.findOne({ owner: req.user._id });
    if (existingShop) {
      return res.status(409).json({ message: 'Shop already exists for this owner' });
    }

    const shop = await Shop.create({
      owner: req.user._id,
      name: String(name).trim(),
      address: String(address).trim(),
      phone: phone ? String(phone).trim() : '',
      hours: hours ? String(hours).trim() : '',
      services,
      location,
    });
    return res.status(201).json(shop);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

/* ── PUT /api/shops/:id — update shop ───────────── */
router.put('/:id', protect, async (req, res) => {
  try {
    if (db) {
      await db.collection('shops').doc(req.params.id).set(req.body, { merge: true });
      const updatedDoc = await db.collection('shops').doc(req.params.id).get();
      return res.json({ _id: updatedDoc.id, id: updatedDoc.id, ...updatedDoc.data() });
    }

    const shop = await Shop.findById(req.params.id);
    if (!shop) return res.status(404).json({ message: 'Shop not found' });

    const updated = await Shop.findByIdAndUpdate(req.params.id, req.body, { new: true });
    return res.json(updated);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

/* ── PATCH /api/shops/:id/status — quick status update ── */
router.put('/:id/status', protect, requireRole('shopOwner'), updateShopStatus);
router.patch('/:id/status', protect, requireRole('shopOwner'), updateShopStatus);

/* ── DELETE /api/shops/:id ───────────────────────── */
router.delete('/:id', protect, async (req, res) => {
  try {
    if (db) {
      await db.collection('shops').doc(req.params.id).delete();
      return res.json({ message: 'Shop deleted' });
    }

    const shop = await Shop.findById(req.params.id);
    if (!shop) return res.status(404).json({ message: 'Shop not found' });

    await shop.deleteOne();
    return res.json({ message: 'Shop deleted' });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

module.exports = router;
