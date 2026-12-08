export const portalLanguages = {
  en: 'English',
  es: 'Español',
  fr: 'Français',
  pt: 'Português',
  de: 'Deutsch',
  ar: 'العربية',
  it: 'Italiano',
  hi: 'हिन्दी',
  ja: '日本語',
  zh: '简体中文',
}

const extraCoreLabels = {
  Language: ['Lingua', 'भाषा', '言語', '语言'],
  Dashboard: ['Panoramica', 'डैशबोर्ड', 'ダッシュボード', '仪表板'],
  Investment: ['Investimento', 'निवेश', '投資', '投资'],
  'Investment Plans': ['Piani di investimento', 'निवेश योजनाएँ', '投資プラン', '投资方案'],
  Deposit: ['Deposito', 'जमा', '入金', '存款'],
  'Deposit Methods': ['Metodi di deposito', 'जमा करने के तरीके', '入金方法', '存款方式'],
  'Deposit History': ['Cronologia depositi', 'जमा इतिहास', '入金履歴', '存款记录'],
  'Confirm Deposit': ['Conferma deposito', 'जमा की पुष्टि करें', '入金を確認', '确认存款'],
  'Upload Simulation Slip': ['Carica la ricevuta simulata', 'सिमुलेशन रसीद अपलोड करें', 'シミュレーションの明細をアップロード', '上传模拟凭证'],
  Withdraw: ['Prelievo', 'निकासी', '出金', '提现'],
  'Withdrawal Methods': ['Metodi di prelievo', 'निकासी के तरीके', '出金方法', '提现方式'],
  'Withdrawal History': ['Cronologia prelievi', 'निकासी इतिहास', '出金履歴', '提现记录'],
  Transactions: ['Transazioni', 'लेन-देन', '取引', '交易'],
  Referrals: ['Inviti', 'रेफ़रल', '紹介', '推荐'],
  'Referred Users': ['Utenti invitati', 'रेफ़र किए गए उपयोगकर्ता', '紹介したユーザー', '推荐用户'],
  'Referral Commissions': ['Commissioni sugli inviti', 'रेफ़रल कमीशन', '紹介手数料', '推荐佣金'],
  Account: ['Account', 'खाता', 'アカウント', '账户'],
  'Profile Settings': ['Impostazioni del profilo', 'प्रोफ़ाइल सेटिंग्स', 'プロフィール設定', '个人资料设置'],
  'Transfer Balance': ['Trasferisci saldo', 'शेष राशि ट्रांसफ़र करें', '残高の振替', '划转余额'],
  '2FA Security': ['Sicurezza 2FA', 'दो-चरणीय सुरक्षा', '二要素認証', '双重验证'],
  'Support Ticket': ['Richiesta di assistenza', 'सहायता अनुरोध', 'サポートチケット', '客服工单'],
  Home: ['Home', 'होम', 'ホーム', '首页'],
  'Educational simulation · Simulated USDT · No real funds': ['Simulazione didattica · USDT simulati · Nessun fondo reale', 'शैक्षिक सिमुलेशन · नकली USDT · कोई वास्तविक धन नहीं', '学習用シミュレーション・仮想USDT・実際の資金は使用しません', '教学模拟 · 模拟 USDT · 不涉及真实资金'],
  'Available Balance': ['Saldo disponibile', 'उपलब्ध शेष राशि', '利用可能残高', '可用余额'],
  'Interest Wallet Balance': ['Saldo degli interessi', 'ब्याज वॉलेट शेष', '利息ウォレット残高', '利息钱包余额'],
  'Bonus Balance': ['Saldo bonus', 'बोनस शेष', 'ボーナス残高', '奖励余额'],
  'Total Invested': ['Totale investito', 'कुल निवेश', '投資総額', '投资总额'],
  'Total Deposited': ['Totale depositato', 'कुल जमा', '入金総額', '存款总额'],
  'Total Withdrawn': ['Totale prelevato', 'कुल निकासी', '出金総額', '提现总额'],
  'Referral Earnings': ['Guadagni da inviti', 'रेफ़रल आय', '紹介報酬', '推荐收益'],
  'Your referral link': ['Il tuo link di invito', 'आपका रेफ़रल लिंक', 'あなたの紹介リンク', '您的推荐链接'],
  Copy: ['Copia', 'कॉपी करें', 'コピー', '复制'],
  'Proceed to Deposit': ['Procedi al deposito', 'जमा करने के लिए आगे बढ़ें', '入金へ進む', '继续存款'],
  'Enter a simulated deposit amount': ['Inserisci un importo simulato', 'सिमुलेशन की राशि दर्ज करें', '仮想入金額を入力', '输入模拟存款金额'],
  'Amount (simulated USDT)': ['Importo (USDT simulati)', 'राशि (नकली USDT)', '金額（仮想USDT）', '金额（模拟 USDT）'],
  'Non-payable simulation identifier': ['Identificativo simulato non pagabile', 'भुगतान के लिए अमान्य सिमुलेशन पहचानकर्ता', '支払いに使えないシミュレーションID', '不可支付的模拟标识'],
  'Payment Completed (Simulation)': ['Pagamento completato (simulazione)', 'भुगतान पूरा हुआ (सिमुलेशन)', '支払い完了（シミュレーション）', '付款完成（模拟）'],
  'Done — View Deposit History': ['Fatto, vai alla cronologia depositi', 'हो गया, जमा इतिहास देखें', '完了して入金履歴を表示', '完成并查看存款记录'],
  'Back to deposit methods': ['Torna ai metodi di deposito', 'जमा के तरीकों पर वापस जाएँ', '入金方法に戻る', '返回存款方式'],
  'Simulation slip': ['Ricevuta simulata', 'सिमुलेशन रसीद', 'シミュレーション明細', '模拟凭证'],
  'Deposit fee': ['Commissione di deposito', 'जमा शुल्क', '入金手数料', '存款手续费'],
  Status: ['Stato', 'स्थिति', 'ステータス', '状态'],
  Next: ['Avanti', 'आगे', '次へ', '下一步'],
  Close: ['Chiudi', 'बंद करें', '閉じる', '关闭'],
  'Support chat': ['Chat di assistenza', 'सहायता चैट', 'サポートチャット', '客服聊天'],
  'Send us a message': ['Inviaci un messaggio', 'हमें संदेश भेजें', 'メッセージを送信', '给我们留言'],
  'Open Smartsupp chat': ['Apri la chat Smartsupp', 'Smartsupp चैट खोलें', 'Smartsuppチャットを開く', '打开 Smartsupp 聊天'],
  'Start chat': ['Avvia chat', 'चैट शुरू करें', 'チャットを開始', '开始聊天'],
  'How can we help with your simulation?': ['Come possiamo aiutarti con la simulazione?', 'सिमुलेशन में हम आपकी कैसे सहायता कर सकते हैं?', 'シミュレーションについて何かお困りですか？', '我们可以为您的模拟操作提供什么帮助？'],
}

export const browserLanguages = {
  bg: 'Български', bn: 'বাংলা', cs: 'Čeština', da: 'Dansk', el: 'Ελληνικά', fi: 'Suomi',
  he: 'עברית', hr: 'Hrvatski', hu: 'Magyar', id: 'Bahasa Indonesia', kn: 'ಕನ್ನಡ', ko: '한국어',
  lt: 'Lietuvių', mr: 'मराठी', nl: 'Nederlands', no: 'Norsk', pl: 'Polski', ro: 'Română', ru: 'Русский',
  sk: 'Slovenčina', sl: 'Slovenščina', sv: 'Svenska', ta: 'தமிழ்', te: 'తెలుగు', th: 'ไทย',
  tr: 'Türkçe', uk: 'Українська', vi: 'Tiếng Việt', 'zh-Hant': '繁體中文',
}

const extraLabels = {
  'Language': ['Idioma', 'Sprache', 'اللغة'],
  'Dashboard': ['Painel', 'Übersicht', 'لوحة التحكم'],
  'Investment': ['Investimento', 'Anlage', 'الاستثمار'],
  'Investment Plans': ['Planos de investimento', 'Anlagepläne', 'خطط الاستثمار'],
  'Deposit': ['Depósito', 'Einzahlung', 'الإيداع'],
  'Deposit Methods': ['Métodos de depósito', 'Einzahlungsmethoden', 'طرق الإيداع'],
  'Deposit History': ['Histórico de depósitos', 'Einzahlungshistorie', 'سجل الإيداعات'],
  'Confirm Deposit': ['Confirmar depósito', 'Einzahlung bestätigen', 'تأكيد الإيداع'],
  'Upload Simulation Slip': ['Enviar comprovativo simulado', 'Simulationsbeleg hochladen', 'رفع إيصال المحاكاة'],
  'Withdraw': ['Levantamento', 'Auszahlung', 'السحب'],
  'Withdrawal Methods': ['Métodos de levantamento', 'Auszahlungsmethoden', 'طرق السحب'],
  'Withdrawal History': ['Histórico de levantamentos', 'Auszahlungshistorie', 'سجل السحب'],
  'Transactions': ['Transações', 'Transaktionen', 'المعاملات'],
  'Referrals': ['Indicações', 'Empfehlungen', 'الإحالات'],
  'Referred Users': ['Utilizadores indicados', 'Geworbene Nutzer', 'المستخدمون المحالون'],
  'Referral Commissions': ['Comissões de indicação', 'Empfehlungsprovisionen', 'عمولات الإحالة'],
  'Account': ['Conta', 'Konto', 'الحساب'],
  'Profile Settings': ['Definições do perfil', 'Profileinstellungen', 'إعدادات الملف الشخصي'],
  'Transfer Balance': ['Transferir saldo', 'Guthaben übertragen', 'تحويل الرصيد'],
  '2FA Security': ['Segurança 2FA', '2FA-Sicherheit', 'أمان المصادقة الثنائية'],
  'Support Ticket': ['Pedido de suporte', 'Support-Ticket', 'تذكرة دعم'],
  'Home': ['Início', 'Startseite', 'الرئيسية'],
  'Educational simulation · Simulated USDT · No real funds': ['Simulação educativa · USDT simulado · Sem fundos reais', 'Lernsimulation · Simulierte USDT · Kein echtes Geld', 'محاكاة تعليمية · USDT افتراضي · لا توجد أموال حقيقية'],
  'Available Balance': ['Saldo disponível', 'Verfügbares Guthaben', 'الرصيد المتاح'],
  'Interest Wallet Balance': ['Saldo da carteira de juros', 'Guthaben im Zins-Wallet', 'رصيد محفظة العوائد'],
  'Bonus Balance': ['Saldo de bónus', 'Bonusguthaben', 'رصيد المكافآت'],
  'Total Invested': ['Total investido', 'Insgesamt angelegt', 'إجمالي الاستثمار'],
  'Total Deposited': ['Total depositado', 'Insgesamt eingezahlt', 'إجمالي الإيداعات'],
  'Total Withdrawn': ['Total levantado', 'Insgesamt ausgezahlt', 'إجمالي السحوبات'],
  'Referral Earnings': ['Ganhos de indicações', 'Empfehlungsprämien', 'أرباح الإحالات'],
  'Your referral link': ['A sua ligação de indicação', 'Ihr Empfehlungslink', 'رابط الإحالة الخاص بك'],
  'Copy': ['Copiar', 'Kopieren', 'نسخ'],
  'Copied': ['Copiado', 'Kopiert', 'تم النسخ'],
  'Deposit fee': ['Taxa de depósito', 'Einzahlungsgebühr', 'رسوم الإيداع'],
  'Non-payable simulation identifier': ['Identificador simulado sem valor de pagamento', 'Simulationskennung ohne Zahlungsfunktion', 'معرّف محاكاة غير قابل للدفع'],
  'Proceed to Deposit': ['Continuar para o depósito', 'Weiter zur Einzahlung', 'متابعة الإيداع'],
  'Enter a simulated deposit amount': ['Introduza um montante simulado', 'Simulierten Einzahlungsbetrag eingeben', 'أدخل مبلغ الإيداع الافتراضي'],
  'Amount (simulated USDT)': ['Montante (USDT simulado)', 'Betrag (simulierte USDT)', 'المبلغ (USDT افتراضي)'],
  'Close': ['Fechar', 'Schließen', 'إغلاق'],
  'Next': ['Seguinte', 'Weiter', 'التالي'],
  'Deposit method': ['Método de depósito', 'Einzahlungsmethode', 'طريقة الإيداع'],
  'Simulated total': ['Total simulado', 'Simulierte Gesamtsumme', 'الإجمالي الافتراضي'],
  'Status': ['Estado', 'Status', 'الحالة'],
  'Awaiting a simulation slip': ['A aguardar comprovativo simulado', 'Warten auf Simulationsbeleg', 'بانتظار إيصال المحاكاة'],
  'Use the identifier for this exercise only. Do not send real funds.': ['Use o identificador apenas para este exercício. Não envie fundos reais.', 'Verwenden Sie die Kennung nur für diese Übung. Senden Sie kein echtes Geld.', 'استخدم المعرّف لهذا التمرين فقط. لا ترسل أموالاً حقيقية.'],
  'Payment Completed (Simulation)': ['Pagamento concluído (simulação)', 'Zahlung abgeschlossen (Simulation)', 'اكتمل الدفع (محاكاة)'],
  'Back to deposit methods': ['Voltar aos métodos de depósito', 'Zurück zu den Einzahlungsmethoden', 'العودة إلى طرق الإيداع'],
  'Simulation slip': ['Comprovativo simulado', 'Simulationsbeleg', 'إيصال المحاكاة'],
  'Upload a fictional PNG or JPEG slip up to 2 MB. Use only sample data.': ['Envie um comprovativo fictício em PNG ou JPEG até 2 MB. Use apenas dados de exemplo.', 'Laden Sie einen fiktiven PNG- oder JPEG-Beleg bis 2 MB hoch. Verwenden Sie nur Beispieldaten.', 'ارفع إيصالاً افتراضياً بصيغة PNG أو JPEG بحجم لا يزيد عن 2 ميغابايت. استخدم بيانات تجريبية فقط.'],
  'A submitted slip creates a pending request. Your balance updates after staff approval.': ['O envio cria um pedido pendente. O saldo é atualizado após aprovação.', 'Der Upload erstellt eine offene Anfrage. Das Guthaben wird nach Freigabe aktualisiert.', 'يؤدي إرسال الإيصال إلى إنشاء طلب معلق. يتحدث رصيدك بعد موافقة فريق الدعم.'],
  'Done — View Deposit History': ['Concluir e ver o histórico de depósitos', 'Fertig und Einzahlungshistorie anzeigen', 'تم، عرض سجل الإيداعات'],
  'Loading…': ['A carregar…', 'Wird geladen…', 'جارٍ التحميل…'],
  'No records yet.': ['Ainda não existem registos.', 'Noch keine Einträge.', 'لا توجد سجلات بعد.'],
  'Reference': ['Referência', 'Referenz', 'المرجع'],
  'Date': ['Data', 'Datum', 'التاريخ'],
  'Amount (USDT)': ['Montante (USDT)', 'Betrag (USDT)', 'المبلغ (USDT)'],
  'Method': ['Método', 'Methode', 'الطريقة'],
  'Proof': ['Comprovativo', 'Beleg', 'الإيصال'],
  'Uploaded': ['Enviado', 'Hochgeladen', 'تم الرفع'],
  'No slip': ['Sem comprovativo', 'Kein Beleg', 'لا يوجد إيصال'],
  'Pending': ['Pendente', 'Ausstehend', 'معلق'],
  'Confirmed': ['Confirmado', 'Bestätigt', 'مؤكد'],
  'Rejected': ['Recusado', 'Abgelehnt', 'مرفوض'],
  'Expired': ['Expirado', 'Abgelaufen', 'منتهي'],
  'Support chat': ['Chat de suporte', 'Support-Chat', 'دردشة الدعم'],
  'Send us a message': ['Envie-nos uma mensagem', 'Schreiben Sie uns', 'أرسل لنا رسالة'],
  'How can we help with your simulation?': ['Como podemos ajudar com a sua simulação?', 'Wie können wir bei Ihrer Simulation helfen?', 'كيف يمكننا مساعدتك في المحاكاة؟'],
  'Start chat': ['Iniciar conversa', 'Chat starten', 'بدء الدردشة'],
  'Let’s chat': ['Vamos conversar', 'Jetzt chatten', 'لنبدأ الدردشة'],
  'Connecting to support…': ['A ligar ao suporte…', 'Verbindung zum Support wird hergestellt…', 'جارٍ الاتصال بالدعم…'],
  'Send a message to the support team. Replies appear here when staff respond.': ['Envie uma mensagem ao suporte. As respostas da equipa aparecem aqui.', 'Senden Sie eine Nachricht an den Support. Antworten des Teams erscheinen hier.', 'أرسل رسالة إلى فريق الدعم. ستظهر الردود هنا عند وصولها.'],
  'Message': ['Mensagem', 'Nachricht', 'الرسالة'],
  'Send': ['Enviar', 'Senden', 'إرسال'],
  'You': ['Você', 'Sie', 'أنت'],
  'Support team': ['Equipa de suporte', 'Support-Team', 'فريق الدعم'],
  'Start a new conversation': ['Iniciar nova conversa', 'Neue Unterhaltung starten', 'بدء محادثة جديدة'],
}

const extraIndexes = { pt: 0, de: 1, ar: 2 }
const coreIndexes = { it: 0, hi: 1, ja: 2, zh: 3 }

export function extraPortalTranslation(language, label) {
  if (Object.hasOwn(extraCoreLabels, label) && Object.hasOwn(coreIndexes, language)) {
    return extraCoreLabels[label][coreIndexes[language]]
  }
  return Object.hasOwn(extraLabels, label) ? extraLabels[label][extraIndexes[language]] : undefined
}

export async function translatePortalCatalog(api, language, labels, onProgress) {
  const options = { sourceLanguage: 'en', targetLanguage: language }
  const translator = await api.create({
    ...options,
    monitor(monitor) {
      monitor.addEventListener('downloadprogress', event => onProgress(Math.round(event.loaded * 100)))
    },
  })
  const translated = {}
  try {
    for (let start = 0; start < labels.length; start += 18) {
      const batch = labels.slice(start, start + 18)
      const output = (await translator.translate(batch.join('\n'))).split('\n').map(value => value.trim()).filter(Boolean)
      const values = output.length === batch.length
        ? output : await Promise.all(batch.map(label => translator.translate(label)))
      batch.forEach((label, index) => { translated[label] = values[index]?.trim() || label })
    }
    return translated
  } finally {
    translator.destroy()
  }
}
