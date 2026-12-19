// ============================================================
// FINANCE CONTROLLER — Kirim-chiqim va moliya daftari
// Xarajat, daromad, nasiya yozuvlari va statistika.
// ============================================================
const Finance = require('../models/Finance');
const handleError = require('../utils/handleError');

// POST /api/finance — Yangi kirim, chiqim yoki nasiya yozuvini qo'shish
const createRecord = async (req, res) => {
  try {
    const {
      type,
      category,
      amount,
      date,
      description,
      paymentType,
      counterparty,
      paidAmount,
      dueDate,
    } = req.body;

    if (!type || amount === undefined) {
      return res.status(400).json({
        ok: false,
        message: "Yozuv turi (xarajat/daromad) va summa kiritilishi shart",
      });
    }

    // Nasiya yozuvida qarshi tomon ismi bo'lishi kerak
    if (paymentType === 'nasiya' && !counterparty) {
      return res.status(400).json({
        ok: false,
        message: "Nasiya yozuvi uchun qarshi tomon ismi (counterparty) kiritilishi shart",
      });
    }

    const record = await Finance.create({
      owner: req.user._id,
      type,
      category,
      amount,
      date,
      description,
      paymentType,
      counterparty,
      paidAmount,
      dueDate,
    });

    return res.status(201).json({
      ok: true,
      message: "Yozuv moliya daftariga qo'shildi",
      record,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /api/finance — Foydalanuvchining barcha yozuvlari
// Ixtiyoriy filterlar: ?type=daromad&paymentType=nasiya
const getRecords = async (req, res) => {
  try {
    const filter = { owner: req.user._id };

    if (req.query.type) {
      filter.type = req.query.type;
    }
    if (req.query.paymentType) {
      filter.paymentType = req.query.paymentType;
    }

    const records = await Finance.find(filter).sort({ date: -1, createdAt: -1 });

    return res.json({
      ok: true,
      count: records.length,
      records,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /api/finance/stats — Umumiy kirim, umumiy chiqim, sof foyda va qarzlar
const getStats = async (req, res) => {
  try {
    const ownerId = req.user._id;

    // 1) Kirim va chiqimlarni turi bo'yicha yig'amiz
    const summary = await Finance.aggregate([
      { $match: { owner: ownerId } },
      { $group: { _id: '$type', total: { $sum: '$amount' } } },
    ]);

    // 2) Nasiya yozuvlari bo'yicha qolgan qarzni hisoblaymiz
    const debtSummary = await Finance.aggregate([
      { $match: { owner: ownerId, paymentType: 'nasiya' } },
      {
        $group: {
          _id: '$type',
          remaining: { $sum: { $subtract: ['$amount', '$paidAmount'] } },
          count: { $sum: 1 },
        },
      },
    ]);

    const income = summary.find((s) => s._id === 'daromad')?.total || 0;
    const expense = summary.find((s) => s._id === 'xarajat')?.total || 0;

    // Nasiya daromad — bizga qarzdor bo'lganlar (olinadigan pul)
    const receivable = debtSummary.find((d) => d._id === 'daromad')?.remaining || 0;
    // Nasiya xarajat — bizning qarzimiz (beriladigan pul)
    const payable = debtSummary.find((d) => d._id === 'xarajat')?.remaining || 0;

    return res.json({
      ok: true,
      stats: {
        totalIncome: income,
        totalExpense: expense,
        netProfit: income - expense,
        debts: {
          receivable,
          payable,
          total: receivable + payable,
        },
      },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = { createRecord, getRecords, getStats };
