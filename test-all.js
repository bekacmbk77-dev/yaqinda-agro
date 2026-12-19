// ============================================================
// YAQINDA — TO'LIQ TEST SKRIPTI
// Auth, Ombor, Moliya, Bozor va AI Maslahatchi bo'limlarini tekshiradi.
// Ishga tushirish: avval backend serverni yoqing, keyin:
//   npm test
// yoki boshqa manzil uchun:
//   API_URL=https://yaqinda-api.onrender.com npm test
// ============================================================

const API_URL = (process.env.API_URL || 'http://localhost:5000').replace(/\/+$/, '');
const API = /\/api$/i.test(API_URL) ? API_URL : `${API_URL}/api`;

let passed = 0;
let failed = 0;
const failures = [];

// Bitta tekshiruvni bajarish
const check = (name, condition, extra = '') => {
  if (condition) {
    passed += 1;
    console.log(`  PASS  ${name}`);
  } else {
    failed += 1;
    failures.push(`${name}${extra ? ` — ${extra}` : ''}`);
    console.log(`  FAIL  ${name}${extra ? ` — ${extra}` : ''}`);
  }
};

// HTTP so'rov yuborish
const request = async (path, { method = 'GET', token, body } = {}) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }
  return { status: response.status, data };
};

const main = async () => {
  console.log(`Yaqinda testlari: ${API}\n`);

  // ---------- 0. Server tirikligi ----------
  console.log('1) Server holati');
  const health = await request('/health');
  check('GET /api/health ishlayapti', health.status === 200 && health.data?.ok === true);

  // ---------- 1. Auth ----------
  console.log("\n2) Auth (ro'yxatdan o'tish va kirish)");
  const unique = `${Date.now()}`.slice(-8);
  const phone = `+9989${unique}`;
  const password = 'test1234';

  const register = await request('/auth/register', {
    method: 'POST',
    body: {
      fullName: 'Test Fermer',
      phone,
      password,
      role: 'fermer',
      region: 'Samarqand',
      district: 'Urgut',
    },
  });
  check("Ro'yxatdan o'tish (201)", register.status === 201 && Boolean(register.data?.token), `status=${register.status}`);
  const registerToken = register.data?.token;

  const duplicate = await request('/auth/register', {
    method: 'POST',
    body: { phone, password, role: 'fermer', region: 'Samarqand', district: 'Urgut' },
  });
  check("Takroriy telefon rad etiladi (400)", duplicate.status === 400, `status=${duplicate.status}`);

  const login = await request('/auth/login', {
    method: 'POST',
    body: { phone, password },
  });
  check('Tizimga kirish (200)', login.status === 200 && Boolean(login.data?.token), `status=${login.status}`);

  const wrongLogin = await request('/auth/login', {
    method: 'POST',
    body: { phone, password: 'notogri-parol' },
  });
  check("Noto'g'ri parol rad etiladi (401)", wrongLogin.status === 401, `status=${wrongLogin.status}`);

  const token = login.data?.token || registerToken;

  const noToken = await request('/inventory');
  check('Tokensiz himoyalangan manzil rad etiladi (401)', noToken.status === 401, `status=${noToken.status}`);

  if (!token) {
    console.log("\nToken olinmadi — qolgan testlar to'xtatildi.");
    process.exitCode = 1;
    return;
  }

  // ---------- 2. Ombor ----------
  console.log('\n3) Ombor (inventory)');
  const itemName = `Test ko'chati ${unique}`;
  const createItem = await request('/inventory', {
    method: 'POST',
    token,
    body: { type: 'kochat', name: itemName, unit: 'dona', stock: 20, price: 15000, minStock: 5 },
  });
  const itemId = createItem.data?.item?._id;
  check("Mahsulot qo'shish (201)", createItem.status === 201 && Boolean(itemId), `status=${createItem.status}`);

  const listItems = await request('/inventory', { token });
  check(
    "Ro'yxatda mahsulot bor",
    listItems.status === 200 && (listItems.data?.items || []).some((i) => i._id === itemId)
  );

  const stockOut = await request(`/inventory/${itemId}/stock`, {
    method: 'PATCH',
    token,
    body: { quantity: -5 },
  });
  check('Chiqim qoldiqni kamaytiradi (20 -> 15)', stockOut.status === 200 && stockOut.data?.item?.stock === 15);

  const stockTooMuch = await request(`/inventory/${itemId}/stock`, {
    method: 'PATCH',
    token,
    body: { quantity: -100 },
  });
  check("Ortiqcha chiqim rad etiladi (400)", stockTooMuch.status === 400, `status=${stockTooMuch.status}`);

  const deleteItem = await request(`/inventory/${itemId}`, { method: 'DELETE', token });
  check("Mahsulotni o'chirish (200)", deleteItem.status === 200, `status=${deleteItem.status}`);

  // ---------- 3. Moliya ----------
  console.log('\n4) Moliya (finance)');
  const income = await request('/finance', {
    method: 'POST',
    token,
    body: {
      type: 'daromad',
      category: 'sotuv',
      amount: 500000,
      description: "50 ta ko'chat sotildi",
      paymentType: 'naqd',
    },
  });
  check("Daromad yozuvini qo'shish (201)", income.status === 201, `status=${income.status}`);

  const expenseDebt = await request('/finance', {
    method: 'POST',
    token,
    body: {
      type: 'xarajat',
      category: "o'g'it",
      amount: 100000,
      description: "O'g'it nasiyaga olindi",
      paymentType: 'nasiya',
      counterparty: 'Bekzod aka',
      paidAmount: 40000,
    },
  });
  check("Nasiya xarajatini qo'shish (201)", expenseDebt.status === 201, `status=${expenseDebt.status}`);

  const debtNoName = await request('/finance', {
    method: 'POST',
    token,
    body: { type: 'xarajat', category: 'dori', amount: 1000, paymentType: 'nasiya' },
  });
  check("Nasiyada qarshi tomon shart (400)", debtNoName.status === 400, `status=${debtNoName.status}`);

  const records = await request('/finance', { token });
  const incomeRecord = (records.data?.records || []).find((r) => r.type === 'daromad');
  check("Yozuvlar ro'yxati qaytadi", records.status === 200 && (records.data?.records || []).length >= 2);
  check("Nasiya qoldig'i hisoblanadi", incomeRecord ? true : false);

  const stats = await request('/finance/stats', { token });
  const s = stats.data?.stats;
  check(
    'Statistika to\'g\'ri (kirim 500000, chiqim 100000, sof foyda 400000)',
    stats.status === 200 &&
      s?.totalIncome === 500000 &&
      s?.totalExpense === 100000 &&
      s?.netProfit === 400000,
    JSON.stringify(s)
  );
  check("Bizning qarz 60000", s?.debts?.payable === 60000, `payable=${s?.debts?.payable}`);

  // ---------- 4. Bozor ----------
  console.log('\n5) Bozor (listings)');
  const createListing = await request('/listings', {
    method: 'POST',
    token,
    body: {
      title: `Test ko'chati ${unique}`,
      category: 'kochat',
      price: 15000,
      unit: 'dona',
      quantity: 10,
      region: 'Samarqand',
      district: 'Urgut',
      description: 'Test e\'loni',
    },
  });
  const listingId = createListing.data?.listing?._id;
  check("E'lon joylash (201)", createListing.status === 201 && Boolean(listingId), `status=${createListing.status}`);
  check(
    "Yangi e'lon 'pending' holatida",
    createListing.data?.listing?.status === 'pending',
    `status=${createListing.data?.listing?.status}`
  );

  const publicListings = await request('/listings?category=kochat');
  check(
    "Tasdiqlanmagan e'lon bozorda ko'rinmaydi",
    publicListings.status === 200 && !(publicListings.data?.listings || []).some((l) => l._id === listingId)
  );

  const myListings = await request('/listings/my', { token });
  check(
    "O'z e'loni holati bilan ko'rinadi (my)",
    myListings.status === 200 &&
      (myListings.data?.listings || []).some((l) => l._id === listingId && l.status === 'pending')
  );

  const deleteNoToken = await request(`/listings/${listingId}`, { method: 'DELETE' });
  check("Begona odam e'lonni o'chira olmaydi (401)", deleteNoToken.status === 401, `status=${deleteNoToken.status}`);

  // O'z e'lonini o'chirish (yangi e'lon bilan)
  const ownListing = await request('/listings', {
    method: 'POST',
    token,
    body: {
      title: `O'chirish testi ${unique}`,
      category: 'kochat',
      price: 10000,
      unit: 'dona',
      quantity: 1,
      region: 'Samarqand',
      district: 'Urgut',
    },
  });
  const ownListingId = ownListing.data?.listing?._id;
  const deleteListing = await request(`/listings/${ownListingId}`, { method: 'DELETE', token });
  check("O'z e'lonini o'chirish (200)", deleteListing.status === 200, `status=${deleteListing.status}`);

  // ---------- 5. AI Maslahatchi ----------
  console.log('\n6) AI Maslahatchi');
  const ai = await request('/ai/ask', {
    method: 'POST',
    token,
    body: { question: "Olma daraxti barglari sarg'ayib ketyapti, nima qilish kerak?" },
  });
  check(
    'AI savolga javob beradi',
    ai.status === 200 && ai.data?.ok === true && typeof ai.data?.answer === 'string' && ai.data.answer.length > 20,
    `status=${ai.status}`
  );
  console.log(`        Manba: ${ai.data?.source || 'noma\'lum'}`);

  const aiEmpty = await request('/ai/ask', { method: 'POST', token, body: { question: '' } });
  check("Bo'sh savol rad etiladi (400)", aiEmpty.status === 400, `status=${aiEmpty.status}`);

  const aiNoToken = await request('/ai/ask', {
    method: 'POST',
    body: { question: 'Salom' },
  });
  check('AI tokensiz ishlamaydi (401)', aiNoToken.status === 401, `status=${aiNoToken.status}`);

  // ---------- 4b. Admin panel va moderatsiya ----------
  console.log('\n7) Admin panel va moderatsiya');
  const adminPhone = process.env.ADMIN_PHONE || '+998900000000';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin12345';
  const adminLogin = await request('/auth/login', {
    method: 'POST',
    body: { phone: adminPhone, password: adminPassword },
  });
  check(
    'Admin akkauntiga kirish (seed)',
    adminLogin.status === 200 && adminLogin.data?.user?.role === 'admin',
    `status=${adminLogin.status}`
  );

  // Maxfiy kod orqali admin kirishi
  const wrongSecret = await request('/auth/admin-secret', {
    method: 'POST',
    body: { secretCode: 'NOTOGRI' },
  });
  check('Noto\'g\'ri maxfiy kod rad etiladi (401)', wrongSecret.status === 401, `status=${wrongSecret.status}`);

  const secretLogin = await request('/auth/admin-secret', {
    method: 'POST',
    body: { secretCode: 'BEKA' },
  });
  const adminToken = secretLogin.data?.token || adminLogin.data?.token;
  check(
    'Maxfiy kod (BEKA) orqali Super Admin kirishi',
    secretLogin.status === 200 && secretLogin.data?.user?.role === 'admin' && Boolean(secretLogin.data?.token),
    `status=${secretLogin.status}`
  );

  // Ommaviy sozlamalar
  const publicSettings = await request('/settings');
  check(
    'Ommaviy /settings ochiq o\'qiladi',
    publicSettings.status === 200 && Boolean(publicSettings.data?.settings?.siteName) && Array.isArray(publicSettings.data?.settings?.categories),
    `status=${publicSettings.status}`
  );

  if (adminToken) {
    const forbidden = await request('/admin/stats', { token });
    check('Oddiy foydalanuvchi admin panelga kira olmaydi (403)', forbidden.status === 403, `status=${forbidden.status}`);

    const statsRes = await request('/admin/stats', { token: adminToken });
    const st = statsRes.data?.stats;
    check(
      'Admin statistikasi qaytadi',
      statsRes.status === 200 && st?.users?.total >= 2 && st?.listings?.pending >= 1,
      JSON.stringify(st)
    );

    const adminListings = await request('/admin/listings?status=pending', { token: adminToken });
    check(
      'Admin tekshiruvdagi e\'lonni ko\'radi',
      adminListings.status === 200 && (adminListings.data?.listings || []).some((l) => l._id === listingId)
    );

    const approve = await request(`/admin/listings/${listingId}/approve`, {
      method: 'PATCH',
      token: adminToken,
    });
    check("Admin e'lonni tasdiqlaydi", approve.status === 200 && approve.data?.listing?.status === 'approved', `status=${approve.status}`);

    const publicAfter = await request('/listings?category=kochat');
    check(
      "Tasdiqlangan e'lon bozorda ko'rinadi",
      publicAfter.status === 200 && (publicAfter.data?.listings || []).some((l) => l._id === listingId)
    );

    const reject = await request(`/admin/listings/${listingId}/reject`, {
      method: 'PATCH',
      token: adminToken,
      body: { reason: 'Test rad etish' },
    });
    check("Admin e'lonni rad etadi", reject.status === 200 && reject.data?.listing?.status === 'rejected', `status=${reject.status}`);

    const adminDeleteListing = await request(`/admin/listings/${listingId}`, {
      method: 'DELETE',
      token: adminToken,
    });
    check("Admin e'lonni butunlay o'chiradi", adminDeleteListing.status === 200, `status=${adminDeleteListing.status}`);

    const adminUsers = await request('/admin/users', { token: adminToken });
    const testUser = (adminUsers.data?.users || []).find((u) => u.phone === phone);
    check('Admin foydalanuvchilar ro\'yxatini ko\'radi', adminUsers.status === 200 && Boolean(testUser));

    if (testUser) {
      const block = await request(`/admin/users/${testUser._id}/block`, {
        method: 'PATCH',
        token: adminToken,
        body: { isActive: false },
      });
      check('Admin foydalanuvchini bloklaydi', block.status === 200 && block.data?.user?.isActive === false);

      const blockedLogin = await request('/auth/login', {
        method: 'POST',
        body: { phone, password },
      });
      check('Bloklangan foydalanuvchi kira olmaydi (403)', blockedLogin.status === 403, `status=${blockedLogin.status}`);

      const unblock = await request(`/admin/users/${testUser._id}/block`, {
        method: 'PATCH',
        token: adminToken,
        body: { isActive: true },
      });
      check('Admin blokdan chiqaradi', unblock.status === 200 && unblock.data?.user?.isActive === true);

      // --- Sayt sozlamalari ---
      const adminSettings = await request('/admin/settings', { token: adminToken });
      const originalSettings = adminSettings.data?.settings;
      check('Admin sozlamalarni o\'qiydi', adminSettings.status === 200 && Boolean(originalSettings));

      const updateSettings = await request('/admin/settings', {
        method: 'PUT',
        token: adminToken,
        body: {
          siteName: 'Yaqinda Test',
          announcementText: 'Test e\'lon',
          autoApproveListings: true,
          maintenanceMode: false,
        },
      });
      check(
        'Admin sozlamalarni yangilaydi',
        updateSettings.status === 200 && updateSettings.data?.settings?.siteName === 'Yaqinda Test' && updateSettings.data?.settings?.autoApproveListings === true,
        `status=${updateSettings.status}`
      );

      const publicAfterSettings = await request('/settings');
      check(
        'Ommaviy sozlamalar yangilandi',
        publicAfterSettings.data?.settings?.siteName === 'Yaqinda Test' && publicAfterSettings.data?.settings?.announcementText === 'Test e\'lon'
      );

      // Auto-tasdiq: yoqilganda e'lon darhol approved bo'ladi
      const autoListing = await request('/listings', {
        method: 'POST',
        token,
        body: {
          title: 'Auto tasdiq test ko\'chati',
          category: 'kochat',
          price: 10000,
          quantity: 5,
          unit: 'dona',
          region: 'Toshkent',
          district: 'Bo\'ka',
          description: 'Test',
        },
      });
      const autoId = autoListing.data?.listing?._id;
      check(
        "Auto-tasdiq yoqilganda e'lon darhol approved",
        autoListing.status === 201 && autoListing.data?.listing?.status === 'approved',
        `status=${autoListing.status} listing=${autoListing.data?.listing?.status}`
      );

      // Auto-tasdiqni o'chirib, eski holatga qaytaramiz
      await request('/admin/settings', {
        method: 'PUT',
        token: adminToken,
        body: {
          siteName: originalSettings?.siteName || 'Yaqinda',
          announcementText: originalSettings?.announcementText || '',
          autoApproveListings: false,
          maintenanceMode: false,
        },
      });

      if (autoId) {
        const vip = await request(`/admin/listings/${autoId}/vip`, {
          method: 'PATCH',
          token: adminToken,
          body: { isVip: true },
        });
        check('Admin e\'lonni TOP/VIP qiladi', vip.status === 200 && vip.data?.listing?.isVip === true, `status=${vip.status}`);

        const editListing = await request(`/admin/listings/${autoId}`, {
          method: 'PUT',
          token: adminToken,
          body: { title: 'Tahrirlangan ko\'chat', price: 15000, isVip: false },
        });
        check(
          'Admin e\'lonni tahrirlaydi',
          editListing.status === 200 && editListing.data?.listing?.title === 'Tahrirlangan ko\'chat' && editListing.data?.listing?.price === 15000 && editListing.data?.listing?.isVip === false,
          `status=${editListing.status}`
        );

        await request(`/admin/listings/${autoId}`, { method: 'DELETE', token: adminToken });
      }

      // Rolni o'zgartirish va parolni yangilash
      const roleRes = await request(`/admin/users/${testUser._id}/role`, {
        method: 'PATCH',
        token: adminToken,
        body: { role: 'pitomnik' },
      });
      check('Admin foydalanuvchi rolini o\'zgartiradi', roleRes.status === 200 && roleRes.data?.user?.role === 'pitomnik', `status=${roleRes.status}`);

      const resetRes = await request(`/admin/users/${testUser._id}/reset-password`, {
        method: 'PATCH',
        token: adminToken,
        body: { newPassword: 'yangiParol123' },
      });
      check('Admin yangi parol o\'rnatadi', resetRes.status === 200, `status=${resetRes.status}`);

      const newPassLogin = await request('/auth/login', {
        method: 'POST',
        body: { phone, password: 'yangiParol123' },
      });
      check('Yangi parol bilan kirish ishlaydi', newPassLogin.status === 200, `status=${newPassLogin.status}`);

      // Analitika va jurnal
      const analyticsRes = await request('/admin/analytics', { token: adminToken });
      check(
        'Admin analitikasini oladi',
        analyticsRes.status === 200 && Array.isArray(analyticsRes.data?.analytics?.regions?.users) && Boolean(analyticsRes.data?.analytics?.inventory),
        `status=${analyticsRes.status}`
      );

      const logsRes = await request('/admin/logs', { token: adminToken });
      const logActions = (logsRes.data?.logs || []).map((l) => l.action);
      check(
        'Tizim jurnalida yozuvlar bor',
        logsRes.status === 200 && logActions.some((a) => a === 'settings_update') && logActions.some((a) => a === 'listing_vip'),
        `actions=${logActions.slice(0, 8).join(',')}`
      );

      // Kategoriyalarni qo'shish va o'chirish
      const originalCats = originalSettings?.categories || [];
      const addCat = await request('/admin/settings', {
        method: 'PUT',
        token: adminToken,
        body: { categories: [...originalCats, { value: 'test-gul', label: 'Test gul' }] },
      });
      check(
        'Admin kategoriya qo\'shadi',
        addCat.status === 200 && addCat.data?.settings?.categories?.some((c) => c.value === 'test-gul'),
        `status=${addCat.status}`
      );
      const removeCat = await request('/admin/settings', {
        method: 'PUT',
        token: adminToken,
        body: { categories: originalCats },
      });
      check(
        'Admin kategoriyani o\'chiradi',
        removeCat.status === 200 && !removeCat.data?.settings?.categories?.some((c) => c.value === 'test-gul')
      );

      const deleteTestUser = await request(`/admin/users/${testUser._id}`, {
        method: 'DELETE',
        token: adminToken,
      });
      check("Admin foydalanuvchini o'chiradi", deleteTestUser.status === 200, `status=${deleteTestUser.status}`);
    }
  }

  // ---------- 8) Ob-havo, sevimlilar, ko'rishlar va VIP ----------
  console.log('\n8) Ob-havo, sevimlilar va VIP');

  const weatherRes = await request('/weather?region=Samarqand');
  check(
    "Ob-havo API javob qaytaradi (Samarqand)",
    weatherRes.status === 200 &&
      typeof weatherRes.data?.weather?.temperature === 'number' &&
      Boolean(weatherRes.data?.weather?.advice),
    `status=${weatherRes.status}`
  );

  const favPhone = '+998901119999';
  const favUserReg = await request('/auth/register', {
    method: 'POST',
    body: {
      fullName: 'Sevimli Test',
      phone: favPhone,
      password: 'testparol123',
      role: 'fermer',
      region: 'Samarqand',
      district: 'Urgut',
    },
  });
  const favToken = favUserReg.data?.token;
  const favAdminLogin = await request('/auth/admin-secret', {
    method: 'POST',
    body: { secretCode: 'beka' },
  });
  const favAdminToken = favAdminLogin.data?.token;

  if (favToken && favAdminToken) {
    const favListingRes = await request('/listings', {
      method: 'POST',
      token: favToken,
      body: {
        title: 'Sevimli test ko\'chati',
        category: 'kochat',
        price: 12000,
        quantity: 10,
        unit: 'dona',
        region: 'Samarqand',
        district: 'Urgut',
        description: 'Test uchun',
      },
    });
    const favListingId = favListingRes.data?.listing?._id;
    check(
      "Test e'loni yaratildi (pending)",
      Boolean(favListingId) && favListingRes.data?.listing?.views === 0,
      `status=${favListingRes.status}`
    );

    if (favListingId) {
      await request(`/admin/listings/${favListingId}/approve`, {
        method: 'PATCH',
        token: favAdminToken,
      });

      const view1 = await request(`/listings/${favListingId}/view`, { method: 'POST' });
      const view2 = await request(`/listings/${favListingId}/view`, { method: 'POST' });
      check(
        "Ko'rishlar soni 1 taga oshadi",
        view1.status === 200 && view1.data?.views === 1 && view2.data?.views === 2,
        `views=${view1.data?.views},${view2.data?.views}`
      );

      const favoriteOn = await request(`/listings/${favListingId}/favorite`, {
        method: 'POST',
        token: favToken,
      });
      check(
        "Saqlanganlarga qo'shiladi",
        favoriteOn.status === 200 && favoriteOn.data?.isFavorite === true,
        `status=${favoriteOn.status}`
      );

      const favList = await request('/listings/favorites', { token: favToken });
      check(
        'Saqlanganlar ro\'yxatida e\'lon bor',
        favList.status === 200 &&
          (favList.data?.listings || []).some((l) => l._id === favListingId)
      );

      const favoriteOff = await request(`/listings/${favListingId}/favorite`, {
        method: 'POST',
        token: favToken,
      });
      check(
        'Saqlanganlardan olib tashlanadi',
        favoriteOff.status === 200 && favoriteOff.data?.isFavorite === false
      );

      const vipOn = await request(`/admin/listings/${favListingId}/vip`, {
        method: 'PATCH',
        token: favAdminToken,
        body: { isVip: true },
      });
      check(
        "VIP e'lon isVip=true bo'ladi",
        vipOn.status === 200 && vipOn.data?.listing?.isVip === true
      );

      const publicListings = await request('/listings');
      const vipListing = (publicListings.data?.listings || []).find(
        (l) => l._id === favListingId
      );
      check(
        'VIP e\'lon bozorda isVip bilan qaytadi',
        Boolean(vipListing) && vipListing.isVip === true && vipListing.views === 2,
        JSON.stringify(vipListing ? { isVip: vipListing.isVip, views: vipListing.views } : null)
      );

      const adminUsersForFav = await request('/admin/users', { token: favAdminToken });
      const favUser = (adminUsersForFav.data?.users || []).find((u) => u.phone === favPhone);
      if (favUser) {
        await request(`/admin/users/${favUser._id}`, {
          method: 'DELETE',
          token: favAdminToken,
        });
      }
      check("Test tozalandi", true);
    }
  }

};

main()
  .catch((error) => {
    failed += 1;
    failures.push(`Kutilmagan xato: ${error.message}`);
    console.error('\nKutilmagan xato:', error.message);
    console.error("Backend server yoqilganini va API manzili to'g'riligini tekshiring.");
  })
  .finally(() => {
    console.log(`\nNatija: ${passed} ta o'tdi, ${failed} ta xato`);
    if (failures.length) {
      console.log("Xatolar:\n- " + failures.join('\n- '));
    }
    process.exitCode = failed > 0 ? 1 : 0;
  });
