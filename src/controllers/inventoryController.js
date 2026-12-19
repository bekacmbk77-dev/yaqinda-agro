// ============================================================
// INVENTORY CONTROLLER — Ombor va ko'chatlar hisobi
// Fermer yoki pitomnik egasi o'z omborini boshqaradi.
// ============================================================
const Inventory = require('../models/Inventory');
const handleError = require('../utils/handleError');

// POST /api/inventory — Yangi ko'chat, urug', o'g'it yoki dori qo'shish
const createItem = async (req, res) => {
  try {
    const { type, name, unit, stock, price, minStock, description } = req.body;

    if (!type || !name || price === undefined) {
      return res.status(400).json({
        ok: false,
        message: "Mahsulot turi, nomi va narxi kiritilishi shart",
      });
    }

    // Egasi har doim tizimga kirgan foydalanuvchi bo'ladi
    const item = await Inventory.create({
      owner: req.user._id,
      type,
      name,
      unit,
      stock,
      price,
      minStock,
      description,
    });

    return res.status(201).json({
      ok: true,
      message: "Mahsulot omborga muvaffaqiyatli qo'shildi",
      item,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /api/inventory — Foydalanuvchining barcha ombor mahsulotlari
// Ixtiyoriy filter: ?type=kochat
const getItems = async (req, res) => {
  try {
    const filter = { owner: req.user._id };

    if (req.query.type) {
      filter.type = req.query.type;
    }

    const items = await Inventory.find(filter).sort({ createdAt: -1 });

    return res.json({
      ok: true,
      count: items.length,
      items,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// PATCH /api/inventory/:id/stock — Qoldiqni yangilash
// body: { quantity: 10 }  -> kirim (qo'shish)
// body: { quantity: -5 }  -> chiqim (sotilganda kamaytirish)
const updateStock = async (req, res) => {
  try {
    const { quantity } = req.body;

    // quantity son bo'lishi va nol bo'lmasligi kerak
    if (typeof quantity !== 'number' || Number.isNaN(quantity) || quantity === 0) {
      return res.status(400).json({
        ok: false,
        message: "quantity maydoni noldan farqli son bo'lishi shart (masalan: 10 yoki -5)",
      });
    }

    const item = await Inventory.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        ok: false,
        message: 'Mahsulot topilmadi',
      });
    }

    // Faqat o'z mahsulotini o'zgartira oladi
    if (item.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        ok: false,
        message: "Bu mahsulot sizga tegishli emas",
      });
    }

    // Chiqimda omborda yetarli qoldiq borligini oldindan tekshiramiz
    if (item.stock + quantity < 0) {
      return res.status(400).json({
        ok: false,
        message: `Omborda yetarli qoldiq yo'q. Hozirgi qoldiq: ${item.stock} ${item.unit}`,
      });
    }

    await item.changeStock(quantity);

    return res.json({
      ok: true,
      message: "Qoldiq muvaffaqiyatli yangilandi",
      item,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// DELETE /api/inventory/:id — Mahsulotni ombordan o'chirish
const deleteItem = async (req, res) => {
  try {
    const item = await Inventory.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        ok: false,
        message: 'Mahsulot topilmadi',
      });
    }

    if (item.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        ok: false,
        message: "Bu mahsulot sizga tegishli emas",
      });
    }

    await item.deleteOne();

    return res.json({
      ok: true,
      message: "Mahsulot ombordan o'chirildi",
    });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = { createItem, getItems, updateStock, deleteItem };
