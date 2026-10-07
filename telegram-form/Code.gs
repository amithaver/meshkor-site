/**
 * MESHKOR — пересилання заявок із сайту в Telegram.
 * Токен бота і chat_id зберігаються у Script Properties, а не в коді й не на сайті.
 *   TG_TOKEN   — токен від @BotFather
 *   TG_CHAT_ID — ваш chat_id (число)
 *   SHEET_ID   — (необов’язково) id Google-таблиці: кожна заявка ще й дописується рядком — резервна копія
 */

function doPost(e) {
  try {
    var p = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // захист від ботів: приховане поле має бути порожнім
    if (p.hp) return out_('ok');

    // обмеження: не більше 20 заявок за 10 хвилин
    var cache = CacheService.getScriptCache();
    var n = Number(cache.get('n') || 0);
    if (n >= 20) return out_('rate');
    cache.put('n', String(n + 1), 600);

    var name = clip_(p.name, 80), phone = clip_(p.phone, 30);
    if (!name || !/\d{7,}/.test(phone.replace(/\D/g, ''))) return out_('bad');

    var lines = [
      '<b>🔴 Нова заявка — meshkor.io' + (p.lang === 'en' ? ' 🇬🇧 EN' : '') + '</b>',
      '',
      '<b>Ім’я:</b> ' + esc_(name),
      '<b>Телефон:</b> ' + esc_(phone),
      '<b>Зв’язок:</b> ' + esc_(clip_(p.messenger, 20)) + (p.tg ? ' ' + esc_(clip_(p.tg, 40)) : '')
    ];
    if (p.goals) lines.push('<b>Потрібно:</b> ' + esc_(clip_(p.goals, 200)));
    if (p.site)  lines.push('<b>Сайт:</b> ' + esc_(clip_(p.site, 200)));
    if (p.utm)   lines.push('<b>UTM:</b> ' + esc_(clip_(p.utm, 300)));
    lines.push('', '<i>' + esc_(clip_(p.page, 200)) + (p.tz ? ' · ' + esc_(clip_(p.tz, 40)) : '') + '</i>');

    var props = PropertiesService.getScriptProperties();
    var token = props.getProperty('TG_TOKEN');
    var chat  = props.getProperty('TG_CHAT_ID');
    var sheet = props.getProperty('SHEET_ID');
    if (sheet) {
      try {
        SpreadsheetApp.openById(sheet).getSheets()[0].appendRow([new Date(), name, phone, p.messenger || '', p.tg || '', p.goals || '', p.site || '', p.lang || '', p.utm || '', p.page || '']);
      } catch (x) {}
    }

    var digits = phone.replace(/\D/g, '');
    var buttons = [[{ text: 'WhatsApp', url: 'https://wa.me/' + digits }]];
    if (p.tg && /^@[A-Za-z0-9_]{5,32}$/.test(p.tg)) buttons[0].unshift({ text: 'Telegram', url: 'https://t.me/' + p.tg.slice(1) });

    UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
      method: 'post',
      contentType: 'application/json',
      muteHttpExceptions: true,
      payload: JSON.stringify({
        chat_id: chat,
        text: lines.join('\n'),
        parse_mode: 'HTML',
        disable_web_page_preview: true,
        reply_markup: { inline_keyboard: buttons }
      })
    });
    return out_('ok');
  } catch (err) {
    return out_('error');
  }
}

// перевірка з редактора: Run → testSend
function testSend() {
  doPost({ postData: { contents: JSON.stringify({ name: 'Тест', phone: '+380 00 000 00 00', messenger: 'Telegram', tg: '@test_user', goals: 'Більше заявок', page: 'https://meshkor.io/' }) } });
}

function doGet() { return out_('MESHKOR form relay is running'); }

function out_(s) { return ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.TEXT); }
function clip_(s, n) { return String(s || '').trim().slice(0, n); }
function esc_(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
