import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { listStores } from '../services/storeService';

const num = (v) => parseFloat(v || 0) || 0;
const isActive = (p) => Number(p.is_active) === 1 || p.is_active === true;
const unitOf = (p) => p.unit?.short_name || p.unit?.name || '-';
const money = (n) =>
    `$${num(n).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

const escapeHtml = (v) =>
    String(v ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

async function ensureKhmerFontLoaded() {
    if (!document.getElementById('noto-sans-khmer-pdf-font')) {
        const link = document.createElement('link');
        link.id = 'noto-sans-khmer-pdf-font';
        link.rel = 'stylesheet';
        link.crossOrigin = 'anonymous';
        link.href =
            'https://fonts.googleapis.com/css2?family=Noto+Sans+Khmer:wght@400;600;700;800&family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap';
        document.head.appendChild(link);
    }
    if (document.fonts?.ready) {
        await document.fonts.ready;
    }
}


function getLoggedInUser(passedUser = null) {
    if (passedUser && typeof passedUser === 'object') return passedUser;

    const keys = ['user', 'auth_user', 'currentUser', 'userData', 'profile'];
    for (const key of keys) {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) continue;
            const parsed = JSON.parse(raw);
            const u = parsed?.user || parsed?.data || parsed;
            if (u && typeof u === 'object' && (u.name || u.full_name || u.username || u.email)) {
                return u;
            }
        } catch {
            // skip
        }
    }
    return {};
}


let cachedStore = null;

async function fetchActiveStore(passedStore = null, authUser = {}) {
    if (passedStore && typeof passedStore === 'object') return passedStore;
    if (authUser.store && typeof authUser.store === 'object') return authUser.store;
    if (cachedStore) return cachedStore;

    try {
        const res = await listStores();
        const list = Array.isArray(res)
            ? res
            : Array.isArray(res?.data)
                ? res.data
                : res?.data?.data || [];

        if (Array.isArray(list) && list.length > 0) {
            const matched =
                (authUser.store_id && list.find((s) => String(s.id) === String(authUser.store_id))) ||
                list[0];
            cachedStore = matched;
            return matched;
        }
    } catch (err) {
        console.warn('[exportInventoryPdf] Failed to fetch stores via listStores():', err);
    }

    return {};
}



async function resolveLogoDataUrl(rawLogo) {
    if (!rawLogo || typeof rawLogo !== 'string') return '';
    if (rawLogo.startsWith('data:image/')) return rawLogo;

    let fullUrl = rawLogo.trim();
    if (!/^https?:\/\//i.test(fullUrl)) {
        const apiBase = (
            import.meta.env.VITE_API_URL ||
            import.meta.env.VITE_API_BASE_URL ||
            ''
        )
            .replace(/\/api\/?$/, '')
            .replace(/\/$/, '');

        const cleanPath = fullUrl.replace(/^\/+/, '');
        fullUrl = cleanPath.startsWith('stores/')
            ? `${apiBase}/${cleanPath}`
            : `${apiBase}/stores/${cleanPath}`;
    }

    try {
        const res = await fetch(fullUrl, { mode: 'cors' });
        if (!res.ok) return '';
        const blob = await res.blob();
        if (!blob.type.startsWith('image/')) return '';

        return await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : '');
            reader.onerror = () => resolve('');
            reader.readAsDataURL(blob);
        });
    } catch {
        return '';
    }
}
// បំពេញជួរឱ្យពេញក្រដាស A4
const FIRST_PAGE_ROWS = 26;
const NEXT_PAGE_ROWS = 32;
const LAST_PAGE_MAX_WITH_SUMMARY = 22;

function chunkProducts(list) {
    if (list.length === 0) return [[]];

    const pages = [];
    pages.push(list.slice(0, FIRST_PAGE_ROWS));
    let i = FIRST_PAGE_ROWS;

    while (i < list.length) {
        pages.push(list.slice(i, i + NEXT_PAGE_ROWS));
        i += NEXT_PAGE_ROWS;
    }

    const lastIdx = pages.length - 1;
    const maxForLast = lastIdx === 0 ? 16 : LAST_PAGE_MAX_WITH_SUMMARY;

    if (pages[lastIdx].length > maxForLast) {
        const overflow = pages[lastIdx].slice(maxForLast);
        pages[lastIdx] = pages[lastIdx].slice(0, maxForLast);
        pages.push(overflow);
    }

    return pages;
}

export async function exportInventoryPdf(products = [], options = {}) {
    const authUser = getLoggedInUser(options.user);
    const store = await fetchActiveStore(options.store, authUser);

    const {
        filename = 'inventory-report.pdf',
        storeName = store.name || 'Khmer Store',
        storeTagline = store.description || 'KHMER STORE SALE OF PRODUCT KHMER.',
        storeLogo = store.logo_url || store.logo || '',
        preparedBy = authUser.name || authUser.full_name || authUser.username || 'Staff',
        roleTitle =
        authUser.role?.name ||
        authUser.role_name ||
        (typeof authUser.role === 'string' ? authUser.role : '') ||
        authUser.position ||
        'Inventory & Warehouse Manager',
        address = store.address || authUser.address || 'Phnom Penh City',
        phone = store.phone || authUser.phone || '0987665443',
        email = store.email || authUser.email || 'Khmerstore@gmail.com',
        website = store.website || '',
    } = options;

    const [safeLogoDataUrl] = await Promise.all([
        resolveLogoDataUrl(storeLogo),
        ensureKhmerFontLoaded(),
    ]);

    const storeInitial = String(storeName || 'K').trim().charAt(0).toUpperCase();

    const now = new Date();
    const dateStr = now.toLocaleDateString('en-GB');
    const reportCode = `INV-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
        now.getDate()
    ).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;

    let totalStockQty = 0;
    let totalCostValue = 0;
    let totalSellValue = 0;
    let activeCount = 0;

    products.forEach((p) => {
        const qty = num(p.stock_quantity);
        totalStockQty += qty;
        totalCostValue += qty * num(p.cost_price);
        totalSellValue += qty * num(p.selling_price);
        if (isActive(p)) activeCount += 1;
    });

    const pagesData = chunkProducts(products);
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();

    const wrapper = document.createElement('div');
    wrapper.style.cssText = 'position:fixed;left:0;top:0;z-index:-9999;pointer-events:none;';
    document.body.appendChild(wrapper);

    try {
        let runningIndex = 0;

        for (let pageIdx = 0; pageIdx < pagesData.length; pageIdx += 1) {
            const pageItems = pagesData[pageIdx];
            const isFirst = pageIdx === 0;
            const isLast = pageIdx === pagesData.length - 1;

            const minRows = isLast ? (isFirst ? 10 : 12) : 0;
            const emptyRowsCount = Math.max(0, minRows - pageItems.length);

            const rowsHtml = pageItems
                .map((p, idx) => {
                    const rowNo = runningIndex + idx + 1;
                    const qty = num(p.stock_quantity);
                    const cost = num(p.cost_price);
                    const price = num(p.selling_price);
                    const active = isActive(p);
                    const rowBg = idx % 2 === 1 ? '#f8fafc' : '#ffffff';

                    return `
            <tr style="height:26px;background:${rowBg};">
              <td style="border:1px solid #8fa2b7;text-align:center;padding:3px 2px;">${rowNo}</td>
              <td style="border:1px solid #8fa2b7;padding:3px 6px;font-weight:600;color:#1e293b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(
                        p.name || '-'
                    )}</td>
              <td style="border:1px solid #8fa2b7;padding:3px 4px;color:#334155;white-space:nowrap;font-size:9px;">${escapeHtml(
                        p.sku || '-'
                    )}</td>
              <td style="border:1px solid #8fa2b7;padding:3px 4px;color:#334155;white-space:nowrap;font-size:9px;">${escapeHtml(
                        p.barcode || '-'
                    )}</td>
              <td style="border:1px solid #8fa2b7;padding:3px 5px;color:#1e293b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(
                        p.category?.name || '-'
                    )}</td>
              <td style="border:1px solid #8fa2b7;padding:3px 5px;color:#1e293b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(
                        p.brand?.name || '-'
                    )}</td>
              <td style="border:1px solid #8fa2b7;text-align:right;padding:3px 5px;white-space:nowrap;">${money(
                        cost
                    )}</td>
              <td style="border:1px solid #8fa2b7;text-align:right;padding:3px 5px;white-space:nowrap;">${money(
                        price
                    )}</td>
              <td style="border:1px solid #8fa2b7;text-align:center;padding:3px 3px;font-weight:700;white-space:nowrap;">${qty}</td>
              <td style="border:1px solid #8fa2b7;text-align:center;padding:3px 4px;white-space:nowrap;">${escapeHtml(
                        unitOf(p)
                    )}</td>
              <td style="border:1px solid #8fa2b7;text-align:center;padding:3px 3px;font-weight:700;white-space:nowrap;color:${active ? '#15803d' : '#991b1b'
                        };">
                ${active ? 'Active' : 'Inactive'}
              </td>
            </tr>
          `;
                })
                .join('');

            runningIndex += pageItems.length;

            const emptyRowsHtml = Array.from({ length: emptyRowsCount })
                .map(
                    () => `
          <tr style="height:25px;">
            <td style="border:1px solid #8fa2b7;">&nbsp;</td>
            <td style="border:1px solid #8fa2b7;"></td>
            <td style="border:1px solid #8fa2b7;"></td>
            <td style="border:1px solid #8fa2b7;"></td>
            <td style="border:1px solid #8fa2b7;"></td>
            <td style="border:1px solid #8fa2b7;"></td>
            <td style="border:1px solid #8fa2b7;"></td>
            <td style="border:1px solid #8fa2b7;"></td>
            <td style="border:1px solid #8fa2b7;"></td>
            <td style="border:1px solid #8fa2b7;"></td>
            <td style="border:1px solid #8fa2b7;"></td>
          </tr>
        `
                )
                .join('');

            const logoBlockHtml = safeLogoDataUrl
                ? `<img src="${safeLogoDataUrl}" alt="" style="width:48px;height:48px;object-fit:contain;border-radius:10px;border:1.5px solid #e2e8f0;background:#fff;flex-shrink:0;" />`
                : `<div style="width:44px;height:44px;border:2.2px solid #2d3a4b;border-radius:12px;transform:rotate(45deg);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
            <span style="transform:rotate(-45deg);font-size:18px;font-weight:800;color:#2d3a4b;">${escapeHtml(
                    storeInitial
                )}</span>
          </div>`;

            const host = document.createElement('div');
            host.style.cssText = [
                'width:794px',
                'height:1123px',
                'padding:26px 28px',
                'box-sizing:border-box',
                'background:#ffffff',
                'color:#1e293b',
                'display:flex',
                'flex-direction:column',
                'justify-content:space-between',
                "font-family:'Noto Sans Khmer','Plus Jakarta Sans',sans-serif",
            ].join(';');

            host.innerHTML = `
        <div>
          <!-- Top Brand + Yellow Bar -->
          <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:14px;">
            <div style="display:flex;align-items:center;gap:14px;flex-shrink:0;">
              ${logoBlockHtml}
              <div>
                <div style="font-size:19px;font-weight:800;color:#1e293b;line-height:1.2;">${escapeHtml(
                storeName
            )}</div>
                <div style="font-size:8.5px;letter-spacing:1.1px;color:#64748b;margin-top:3px;font-weight:600;white-space:nowrap;">${escapeHtml(
                storeTagline
            )}</div>
              </div>
            </div>
            <div style="flex:1;max-width:390px;height:18px;background:#f7b928;"></div>
          </div>

          ${isFirst
                    ? `
          <!-- Info & Title Row -->
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;margin-bottom:12px;">
            <div style="font-size:11.5px;line-height:1.55;color:#475569;">
              <div style="font-weight:800;color:#1e293b;font-size:12px;margin-bottom:2px;">Report Info (របាយការណ៍ស្តុក):</div>
              <div style="font-weight:700;color:#1e293b;">${escapeHtml(preparedBy)}</div>
              <div>${escapeHtml(roleTitle)}</div>
              <div>${escapeHtml(address)}</div>
              <div>Tel: ${escapeHtml(phone)}${website ? ` • ${escapeHtml(website)}` : ''}</div>
            </div>

            <div style="text-align:right;flex-shrink:0;">
              <div style="font-size:21px;font-weight:900;letter-spacing:0.8px;color:#1e293b;text-shadow:1.5px 1.5px 0 #38bdf8;margin-bottom:6px;white-space:nowrap;">
                INVENTORY REPORT
              </div>
              <table style="margin-left:auto;font-size:11.5px;border-collapse:collapse;">
                <tr>
                  <td style="font-weight:700;color:#1e293b;padding:2px 14px 2px 0;text-align:left;">Report #</td>
                  <td style="font-weight:700;color:#1e293b;padding:2px 0;text-align:right;">${escapeHtml(
                        reportCode
                    )}</td>
                </tr>
                <tr>
                  <td style="font-weight:700;color:#1e293b;padding:2px 14px 2px 0;text-align:left;">Date</td>
                  <td style="font-weight:700;color:#1e293b;padding:2px 0;text-align:right;">${escapeHtml(
                        dateStr
                    )}</td>
                </tr>
                <tr>
                  <td style="font-weight:700;color:#1e293b;padding:2px 14px 2px 0;text-align:left;">Page</td>
                  <td style="font-weight:700;color:#1e293b;padding:2px 0;text-align:right;">${pageIdx + 1
                    } / ${pagesData.length}</td>
                </tr>
              </table>
            </div>
          </div>
          `
                    : `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:11px;color:#475569;">
            <span><b>Report #:</b> ${escapeHtml(reportCode)}</span>
            <span><b>Page:</b> ${pageIdx + 1} / ${pagesData.length}</span>
          </div>
          `
                }

          <!-- Product Table -->
          <table style="width:100%;table-layout:fixed;border-collapse:collapse;font-size:9.5px;">
            <colgroup>
              <col style="width:24px;" />
              <col style="width:128px;" />
              <col style="width:98px;" />
              <col style="width:74px;" />
              <col style="width:76px;" />
              <col style="width:78px;" />
              <col style="width:48px;" />
              <col style="width:48px;" />
              <col style="width:36px;" />
              <col style="width:54px;" />
              <col style="width:46px;" />
            </colgroup>
            <thead>
              <tr style="background:#2d3a4b;color:#ffffff;height:29px;">
                <th style="border:1px solid #2d3a4b;text-align:center;">No</th>
                <th style="border:1px solid #2d3a4b;text-align:left;padding:0 6px;">Name</th>
                <th style="border:1px solid #2d3a4b;text-align:left;padding:0 4px;">SKU</th>
                <th style="border:1px solid #2d3a4b;text-align:left;padding:0 4px;">Barcode</th>
                <th style="border:1px solid #2d3a4b;text-align:left;padding:0 5px;">Category</th>
                <th style="border:1px solid #2d3a4b;text-align:left;padding:0 5px;">Brand</th>
                <th style="border:1px solid #2d3a4b;text-align:right;padding:0 5px;">Cost</th>
                <th style="border:1px solid #2d3a4b;text-align:right;padding:0 5px;">Price</th>
                <th style="border:1px solid #2d3a4b;text-align:center;">Stock</th>
                <th style="border:1px solid #2d3a4b;text-align:center;">Unit</th>
                <th style="border:1px solid #2d3a4b;text-align:center;">Status</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
              ${emptyRowsHtml}
            </tbody>
          </table>
        </div>

        <!-- Bottom Summary + Signature + Yellow Footer -->
        <div>
          ${isLast
                    ? `
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:20px;margin-top:12px;">
            <div style="flex:1;font-size:11px;color:#475569;line-height:1.65;">
              <div style="font-weight:800;color:#1e293b;margin-bottom:2px;">Stock Summary:</div>
              <div>Total Products: <b>${products.length}</b> items (Active: <b>${activeCount}</b>)</div>
              <div>Total Units in Stock: <b>${totalStockQty.toLocaleString('en-US')}</b></div>

              <div style="font-weight:800;color:#1e293b;margin-top:10px;margin-bottom:2px;">Notes / Term &amp; Condition</div>
              <div>ឯកសាររបាយការណ៍ស្តុកទំនិញសម្រាប់ផ្ទៀងផ្ទាត់បញ្ជី និងគណនេយ្យ។</div>
            </div>

            <div style="width:270px;">
              <table style="width:100%;border-collapse:collapse;font-size:11px;">
                <tr>
                  <td style="border:1px solid #8fa2b7;padding:6px 10px;font-weight:700;color:#1e293b;">Total Items</td>
                  <td style="border:1px solid #8fa2b7;padding:6px 10px;text-align:right;font-weight:700;">${products.length
                    }</td>
                </tr>
                <tr>
                  <td style="border:1px solid #8fa2b7;padding:6px 10px;font-weight:700;color:#1e293b;">Total Stock Qty</td>
                  <td style="border:1px solid #8fa2b7;padding:6px 10px;text-align:right;font-weight:700;">${totalStockQty.toLocaleString(
                        'en-US'
                    )}</td>
                </tr>
                <tr>
                  <td style="border:1px solid #8fa2b7;padding:6px 10px;font-weight:700;color:#1e293b;">Est. Retail Value</td>
                  <td style="border:1px solid #8fa2b7;padding:6px 10px;text-align:right;font-weight:700;">${money(
                        totalSellValue
                    )}</td>
                </tr>
                <tr style="background:#f7b928;">
                  <td style="border:1px solid #8fa2b7;padding:7px 10px;font-weight:800;color:#1e293b;">TOTAL COST VALUE</td>
                  <td style="border:1px solid #8fa2b7;padding:7px 10px;text-align:right;font-weight:800;color:#1e293b;">${money(
                        totalCostValue
                    )}</td>
                </tr>
              </table>

              <div style="margin-top:24px;text-align:center;">
                <div style="width:160px;margin:0 auto 5px;border-top:1.5px solid #2d3a4b;"></div>
                <div style="font-size:11px;font-weight:700;color:#1e293b;">Authorised Sign</div>
              </div>
            </div>
          </div>
          `
                    : ''
                }

          <!-- Yellow Bottom Footer Bar -->
          <div style="margin-top:12px;background:#f7b928;padding:9px 18px;display:flex;justify-content:space-between;align-items:center;font-size:11px;font-weight:700;color:#1e293b;">
            <span>📞 ${escapeHtml(phone)}</span>
            <span>📍 ${escapeHtml(address)}</span>
            <span>✉️ ${escapeHtml(email)}</span>
          </div>
        </div>
      `;

            wrapper.innerHTML = '';
            wrapper.appendChild(host);

            await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

            const dataUrl = await toPng(host, {
                cacheBust: true,
                pixelRatio: 2,
                backgroundColor: '#ffffff',
                skipFonts: true,
            });

            if (pageIdx > 0) pdf.addPage();
            pdf.addImage(dataUrl, 'PNG', 0, 0, pageW, pageH);
        }

        pdf.save(filename);
    } finally {
        wrapper.remove();
    }
}