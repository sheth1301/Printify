const router = require('express').Router();
const Shop = require('../models/Shop');
const protect = require('../middleware/auth');
const requireRole = require('../middleware/requireRole');
const { getShopById, updateShopStatus } = require('../controllers/shopController');

/* ── GET /api/shops  — list all / search ─────────── */
router.get('/', async (req, res) => {
  try {
    const { status, sort, search } = req.query;
    let query = {};

    if (status && status !== 'all') query.status = status;
    if (search) query.name = { $regex: search, $options: 'i' };

    let sortObj = {};
    if (sort === 'rating')   sortObj = { rating: -1 };
    else if (sort === 'queue') sortObj = { queueTime: 1 };
    else                      sortObj = { distance: 1 };

    const shops = await Shop.find(query).sort(sortObj).populate('owner', 'name email');
    res.json(shops);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ── GET /api/shops/me — current owner shop ────────────── */
router.get('/me', protect, requireRole('shopOwner'), async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.user._id }).populate('owner', 'name email');

    if (!shop) {
      return res.status(404).json({ message: 'Shop setup incomplete' });
    }

    return res.json(shop);
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Unable to fetch shop' });
  }
});

/* ── GET /api/shops/:id  — single shop ───────────── */
router.get('/:id', getShopById);

/* ── POST /api/shops  — create shop (owner only) ─── */
router.post('/', protect, requireRole('shopOwner'), async (req, res) => {
  try {
    const { name, address, phone, hours, services, location } = req.body;
    if (!name || !address) return res.status(400).json({ message: 'Name and address required' });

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
    res.status(201).json(shop);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ── PUT /api/shops/:id  — update shop ───────────── */
router.put('/:id', protect, async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.id);
    if (!shop) return res.status(404).json({ message: 'Shop not found' });
    if (shop.owner.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });

    const updated = await Shop.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ── PATCH /api/shops/:id/status — quick status update ── */
router.put('/:id/status', protect, requireRole('shopOwner'), updateShopStatus);
router.patch('/:id/status', protect, requireRole('shopOwner'), updateShopStatus);

/* ── DELETE /api/shops/:id ───────────────────────── */
router.delete('/:id', protect, async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.id);
    if (!shop) return res.status(404).json({ message: 'Shop not found' });
    if (shop.owner.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });

    await shop.deleteOne();
    res.json({ message: 'Shop deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
