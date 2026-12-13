import { BrandMark } from './Brand'
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { api } from '../data/api'
import { site } from '../data/site'
import { browserLanguages, extraPortalTranslation, portalLanguages, translatePortalCatalog } from '../data/portalLanguages'
import WhatsAppSupportLink from './WhatsAppSupportLink'
import { hideSmartsupp, loadSmartsupp, onSmartsuppClose, smartsuppWidgetKey } from '../data/smartsupp'
import { pill, wrap } from './ui'

const labels = {
  'Check your inbox for a six-digit code. The code expires in 10 minutes.': ['Revisa tu correo para ver el código de seis dígitos. Caduca en 10 minutos.', 'Consultez votre boîte mail pour obtenir le code à six chiffres. Il expire dans 10 minutes.'],
  'Verification code': ['Código de verificación', 'Code de vérification'],
  'Resend code': ['Reenviar código', 'Renvoyer le code'],
  'Edit details': ['Editar datos', 'Modifier les informations'],
  'Email me a code': ['Enviarme un código por correo', 'M’envoyer un code par e-mail'],
  'Verify and change password': ['Verificar y cambiar contraseña', 'Vérifier et changer le mot de passe'],
  'Verify email and register': ['Verificar correo y registrarse', 'Vérifier l’e-mail et s’inscrire'],
  'Verify and save profile': ['Verificar y guardar perfil', 'Vérifier et enregistrer le profil'],
  'Overview': ['Resumen', 'Vue d’ensemble'],
  'Management': ['Gestionar', 'Gestion'],
  'Deposits': ['Depósitos', 'Dépôts'],
  'Withdrawals': ['Retiros', 'Retraits'],
  'Language': ['Idioma', 'Langue'],
  'Dashboard': ['Panel', 'Tableau de bord'],
  'Investment': ['Inversión', 'Investissement'],
  'Investment Plans': ['Planes de inversión', 'Plans d’investissement'],
  'Deposit': ['Depósito', 'Dépôt'],
  'Deposit Methods': ['Métodos de depósito', 'Méthodes de dépôt'],
  'Deposit History': ['Historial de depósitos', 'Historique des dépôts'],
  'Confirm Deposit': ['Confirmar depósito', 'Confirmer le dépôt'],
  'Upload Slip': ['Subir comprobante', 'Téléverser le justificatif'],
  'Withdraw': ['Retiro', 'Retrait'],
  'Withdrawal Methods': ['Métodos de retiro', 'Méthodes de retrait'],
  'Withdrawal History': ['Historial de retiros', 'Historique des retraits'],
  'Transactions': ['Transacciones', 'Transactions'],
  'Referrals': ['Referidos', 'Parrainages'],
  'Referred Users': ['Usuarios referidos', 'Utilisateurs parrainés'],
  'Referral Commissions': ['Comisiones por referidos', 'Commissions de parrainage'],
  'Account': ['Cuenta', 'Compte'],
  'Profile Settings': ['Ajustes de perfil', 'Paramètres du profil'],
  'Transfer Balance': ['Transferir saldo', 'Transférer le solde'],
  '2FA Security': ['Seguridad 2FA', 'Sécurité 2FA'],
  'Support Ticket': ['Solicitud de ayuda', 'Ticket d’assistance'],
  'Home': ['Inicio', 'Accueil'],
  'Available Balance': ['Saldo disponible', 'Solde disponible'],
  'Interest Wallet Balance': ['Saldo de intereses', 'Solde des intérêts'],
  'Bonus Balance': ['Saldo de bonificación', 'Solde du bonus'],
  'Total Invested': ['Total invertido', 'Total investi'],
  'Total Deposited': ['Total depositado', 'Total déposé'],
  'Total Withdrawn': ['Total retirado', 'Total retiré'],
  'Referral Earnings': ['Ganancias por referidos', 'Gains de parrainage'],
  'Your referral code': ['Tu código de referido', 'Votre code de parrainage'],
  'Copy': ['Copiar', 'Copier'],
  'Copied': ['Copiado', 'Copié'],
  'Deposit fee': ['Comisión de depósito', 'Frais de dépôt'],
  'Proceed to Deposit': ['Continuar con el depósito', 'Continuer vers le dépôt'],
  'Identifier copied.': ['Identificador copiado.', 'Identifiant de copié.'],
  'Identifier selected. Copy it manually.': ['Identificador seleccionado. Cópialo manualmente.', 'Identifiant sélectionné. Copiez-le manuellement.'],
  'Amount': ['Importe', 'Montant'],
  'Enter a positive amount with up to six decimal places.': ['Introduce un importe positivo con hasta seis decimales.', 'Saisissez un montant positif avec six décimales au maximum.'],
  'Close': ['Cerrar', 'Fermer'],
  'Next': ['Siguiente', 'Suivant'],
  'Deposit method': ['Método de depósito', 'Méthode de dépôt'],
  'Total': ['Total', 'Total'],
  'Status': ['Estado', 'Statut'],
  'Awaiting a Slip': ['En espera de un comprobante', 'En attente d’un justificatif'],
  'Use the identifier for this exercise only. Do not send real funds.': ['Usa este identificador solo para el ejercicio. No envíes fondos reales.', 'Utilisez cet identifiant uniquement pour cet exercice. N’envoyez pas de fonds réels.'],
  'Payment Completed': ['Pago completado', 'Paiement terminé'],
  'Back to deposit methods': ['Volver a los métodos de depósito', 'Retour aux méthodes de dépôt'],
  'Upload a fictional PNG or JPEG slip up to 2 MB. Use only sample data.': ['Sube un comprobante ficticio PNG o JPEG de hasta 2 MB. Usa solo datos de prueba.', 'Téléversez un justificatif fictif PNG ou JPEG de 2 Mo maximum. Utilisez uniquement des données de test.'],
  'A submitted slip creates a pending request. Your balance updates after staff approval.': ['El comprobante crea una solicitud pendiente. El saldo se actualiza tras la aprobación del equipo.', 'Le justificatif crée une demande en attente. Votre solde est mis à jour après validation.'],
  'Choose a PNG or JPEG image up to 2 MB.': ['Elige una imagen PNG o JPEG de hasta 2 MB.', 'Choisissez une image PNG ou JPEG de 2 Mo maximum.'],
  'Slip': ['Comprobante', 'Justificatif'],
  'Done — View Deposit History': ['Listo: ver historial de depósitos', 'Terminé : voir l’historique des dépôts'],
  'Submitting…': ['Enviando…', 'Envoi…'],
  'Deposit submitted for review.': ['Depósito enviado para revisión.', 'Dépôt envoyé pour vérification.'],
  'Loading…': ['Cargando…', 'Chargement…'],
  'No records yet.': ['Aún no hay registros.', 'Aucun enregistrement.'],
  'No options are available right now.': ['No hay opciones disponibles en este momento.', 'Aucune option n’est disponible pour le moment.'],
  'Previous': ['Anterior', 'Précédent'],
  'Page': ['Página', 'Page'],
  'Reference': ['Referencia', 'Référence'],
  'Method': ['Método', 'Méthode'],
  'Date': ['Fecha', 'Date'],
  'Amount (USDT)': ['Importe (USDT)', 'Montant (USDT)'],
  'Proof': ['Comprobante', 'Justificatif'],
  'Uploaded': ['Subido', 'Téléversé'],
  'No slip': ['Sin comprobante', 'Aucun justificatif'],
  'Pending': ['Pendiente', 'En attente'],
  'Confirmed': ['Confirmado', 'Confirmé'],
  'Rejected': ['Rechazado', 'Rejeté'],
  'Expired': ['Vencido', 'Expiré'],
  'Chat on WhatsApp': ['Chatear por WhatsApp', 'Discuter sur WhatsApp'],
  'Support chat': ['Chat de soporte', 'Chat d’assistance'],
  'Send us a message': ['Envíanos un mensaje', 'Envoyez-nous un message'],
  'Welcome to BridgeFunds! 👋 Whether you have a specific question or need assistance, we’re here for you.': ['¡Te damos la bienvenida a BridgeFunds! 👋 Si tienes una pregunta concreta o necesitas ayuda, estamos aquí para ayudarte.', 'Bienvenue sur BridgeFunds ! 👋 Si vous avez une question précise ou besoin d’aide, nous sommes là pour vous.'],
  'Start chat': ['Iniciar chat', 'Démarrer la discussion'],
  'Let’s chat': ['Hablemos', 'Discutons'],
  'Connecting to support…': ['Conectando con soporte…', 'Connexion à l’assistance…'],
  'Smartsupp is unavailable. You can still send a message here.': ['Smartsupp no está disponible. Puedes enviar un mensaje aquí.', 'Smartsupp est indisponible. Vous pouvez envoyer un message ici.'],
  'Send a message to the support team. Replies appear here when staff respond.': ['Envía un mensaje a soporte. Las respuestas del equipo aparecerán aquí.', 'Envoyez un message à l’assistance. Les réponses apparaîtront ici.'],
  'You': ['Tú', 'Vous'],
  'Support team': ['Equipo de soporte', 'Équipe d’assistance'],
  'Message': ['Mensaje', 'Message'],
  'Send': ['Enviar', 'Envoyer'],
  'Start a new conversation': ['Iniciar una conversación nueva', 'Commencer une nouvelle conversation'],
  'My Investments': ['Mis inversiones', 'Mes investissements'],
  'Select Plan': ['Elegir plan', 'Choisir un plan'],
  'Withdrawal': ['Retiro', 'le retrait'],
  'Illustrative return over the term': ['Rendimiento ilustrativo durante el plazo', 'Rendement indicatif sur la durée'],
  'Duration': ['Duración', 'Durée'],
  'days': ['días', 'jours'],
  'Investment range': ['Rango de inversión', 'Fourchette d’investissement'],
  'Fee': ['Comisión', 'Frais'],
  'Source wallet': ['Cartera de origen', 'Portefeuille source'],
  'Deposit Wallet': ['Cartera de depósitos', 'Portefeuille de dépôt'],
  'Interest Wallet': ['Cartera de intereses', 'Portefeuille d’intérêts'],
  'Bonus Wallet': ['Cartera de bonificaciones', 'Portefeuille de bonus'],
  'Referral Wallet': ['Cartera de referidos', 'Portefeuille de parrainage'],
  'Submit request': ['Enviar solicitud', 'Envoyer la demande'],
  'Available interest': ['Intereses disponibles', 'Intérêts disponibles'],
  'Transfer from your Interest Wallet to your Deposit Wallet.': ['Transfiere de tu cartera de intereses a tu cartera de depósitos.', 'Transférez de votre portefeuille d’intérêts vers votre portefeuille de dépôt.'],
  'Transfer': ['Transferir', 'Transférer'],
  'Transfer history': ['Historial de transferencias', 'Historique des transferts'],
  'Newest first': ['Más recientes primero', 'Plus récents en premier'],
  'Oldest first': ['Más antiguos primero', 'Plus anciens en premier'],
  'Highest amount': ['Mayor importe', 'Montant le plus élevé'],
  'Lowest amount': ['Menor importe', 'Montant le plus faible'],
  'Filter by type': ['Filtrar por tipo', 'Filtrer par type'],
  'Fee (USDT)': ['Comisión (USDT)', 'Frais (USDT)'],
  'Plan': ['Plan', 'Plan'],
  'Start date': ['Fecha de inicio', 'Date de début'],
  'Maturity date': ['Fecha de vencimiento', 'Date d’échéance'],
  'Illustrative rate (%)': ['Tasa ilustrativa (%)', 'Taux indicatif (%)'],
  'Description': ['Descripción', 'Description'],
  'Type': ['Tipo', 'Type'],
  'Username': ['Usuario', 'Nom d’utilisateur'],
  'From': ['De', 'De'],
  'Level': ['Nivel', 'Niveau'],
  'Percent': ['Porcentaje', 'Pourcentage'],
  'Deposit Commission': ['Comisión por depósito', 'Commission sur les dépôts'],
  'Interest Commission': ['Comisión por intereses', 'Commission sur les intérêts'],
  'Investment Commission': ['Comisión por inversión', 'Commission sur les investissements'],
  'Referral code copied.': ['Código de referido copiado.', 'Code de parrainage copié.'],
  'Copy is unavailable. Select the code to copy it manually.': ['Selecciona el código para copiarlo manualmente.', 'Sélectionnez le code pour le copier manuellement.'],
  'First name': ['Nombre', 'Prénom'],
  'Last name': ['Apellido', 'Nom'],
  'Email': ['Correo electrónico', 'Courriel'],
  'Save profile': ['Guardar perfil', 'Enregistrer le profil'],
  'Change password': ['Cambiar contraseña', 'Changer le mot de passe'],
  'Current password': ['Contraseña actual', 'Mot de passe actuel'],
  'New password': ['Contraseña nueva', 'Nouveau mot de passe'],
  'Logout': ['Cerrar sesión', 'Se déconnecter'],
  'Two-factor authentication enabled.': ['Autenticación de dos factores activada.', 'L’authentification à deux facteurs est activée.'],
  'Two-factor authentication disabled.': ['Autenticación de dos factores desactivada.', 'L’authentification à deux facteurs est désactivée.'],
  'Set up authenticator': ['Configurar autenticador', 'Configurer l’authentificateur'],
  'Scan this QR code with Google Authenticator or Microsoft Authenticator. You can also enter the setup key manually.': ['Escanea este código QR con Google Authenticator o Microsoft Authenticator. También puedes introducir la clave manualmente.', 'Scannez ce code QR avec Google Authenticator ou Microsoft Authenticator. Vous pouvez aussi saisir la clé manuellement.'],
  'Authenticator enrollment QR code': ['Código QR de inscripción', 'Code QR de configuration'],
  'Setup key': ['Clave de configuración', 'Clé de configuration'],
  'Enable 2FA': ['Activar 2FA', 'Activer la 2FA'],
  'Cancel setup': ['Cancelar configuración', 'Annuler la configuration'],
  'Disable 2FA': ['Desactivar 2FA', 'Désactiver la 2FA'],
  'Save your recovery codes': ['Guarda tus códigos de recuperación', 'Enregistrez vos codes de récupération'],
  'Each code works once. Save them somewhere private before leaving this page.': ['Cada código se usa una vez. Guárdalos en un lugar seguro antes de salir.', 'Chaque code ne sert qu’une fois. Conservez-les dans un endroit sûr avant de quitter cette page.'],
  'Six-digit authenticator code': ['Código de seis dígitos', 'Code d’authentification à six chiffres'],
  'General': ['General', 'Général'],
  'Wallet': ['Cartera', 'Portefeuille'],
  'Investments': ['Inversiones', 'Investissements'],
  'Technical': ['Técnico', 'Technique'],
  'Open': ['Abierto', 'Ouvert'],
  'In Progress': ['En curso', 'En cours'],
  'Resolved': ['Resuelto', 'Résolu'],
  'Closed': ['Cerrado', 'Fermé'],
  'Open a ticket': ['Abrir una solicitud', 'Ouvrir un ticket'],
  'Subject': ['Asunto', 'Sujet'],
  'Category': ['Categoría', 'Catégorie'],
  'Choose a category': ['Elige una categoría', 'Choisissez une catégorie'],
  'Submit ticket': ['Enviar solicitud', 'Envoyer le ticket'],
  'Your tickets': ['Tus solicitudes', 'Vos tickets'],
  'No tickets yet.': ['Aún no hay solicitudes.', 'Aucun ticket pour le moment.'],
  'Updated': ['Actualizado', 'Mis à jour'],
  'Opened': ['Abierto', 'Ouvert'],
  'Reply sent.': ['Respuesta enviada.', 'Réponse envoyée.'],
  'Back to tickets': ['Volver a las solicitudes', 'Retour aux tickets'],
  'Original message': ['Mensaje original', 'Message d’origine'],
  'Reply': ['Respuesta', 'Réponse'],
  'Send reply': ['Enviar respuesta', 'Envoyer la réponse'],
  'Recent activity': ['Actividad reciente', 'Activité récente'],
  'Post balance (USDT)': ['Saldo posterior (USDT)', 'Solde après transaction (USDT)'],
  'Received interest (USDT)': ['Intereses recibidos (USDT)', 'Intérêts reçus (USDT)'],
  'Next payment': ['Próximo pago', 'Prochain paiement'],
  'Interest Wallet Transactions': ['Movimientos de la cartera de intereses', 'Transactions du portefeuille d’intérêts'],
  'Deposit Wallet Transactions': ['Movimientos de la cartera de depósitos', 'Transactions du portefeuille de dépôt'],
  'Transaction details': ['Detalles de la transacción', 'Détails de la transaction'],
  'View': ['Ver', 'Voir'],
  'Edit': ['Editar', 'Modifier'],
  'Confirm request': ['Confirmar solicitud', 'Confirmer la demande'],
  'Request recorded.': ['Solicitud registrada.', 'Demande  enregistrée.'],
  'Back to history': ['Volver al historial', 'Retour à l’historique'],
  'Confirm new password': ['Confirmar contraseña nueva', 'Confirmer le nouveau mot de passe'],
  'Passwords do not match.': ['Las contraseñas no coinciden.', 'Les mots de passe ne correspondent pas.'],
}
const Locale = createContext({ lang: 'en', activateLanguage: () => {}, t: label => label })
const catalogLabels = Object.keys(labels)
const cacheKey = language => `portal-translation-v1:${language}`

function storedLanguage() {
  try {
    const lang = window.localStorage.getItem('portal-language')
    if (Object.hasOwn(portalLanguages, lang)) return { lang }
    if (Object.hasOwn(browserLanguages, lang)) {
      const dictionary = JSON.parse(window.localStorage.getItem(cacheKey(lang)))
      if (dictionary && Object.hasOwn(dictionary, 'Dashboard')) return { lang, dictionary }
    }
  } catch {
    // Translation still works for the current session if local storage is blocked.
  }
  return { lang: 'en' }
}

export function PortalLocale({ children }) {
  const [{ lang, dictionary }, setLocale] = useState(storedLanguage)
  useEffect(() => {
    const previous = document.documentElement.lang
    const previousDirection = document.documentElement.dir
    document.documentElement.lang = lang
    document.documentElement.dir = ['ar', 'he'].includes(lang) ? 'rtl' : 'ltr'
    return () => {
      document.documentElement.lang = previous
      document.documentElement.dir = previousDirection
    }
  }, [lang])

  function activateLanguage(language, translations) {
    setLocale({ lang: language, dictionary: translations })
    try {
      if (translations) window.localStorage.setItem(cacheKey(language), JSON.stringify(translations))
      window.localStorage.setItem('portal-language', language)
    } catch {
      // Keep the new language active even if it cannot be stored.
    }
  }

  const t = label => {
    if (dictionary && Object.hasOwn(dictionary, label)) return dictionary[label]
    return (lang === 'es' || lang === 'fr'
      ? labels[label]?.[lang === 'es' ? 0 : 1]
      : extraPortalTranslation(lang, label)) ?? label
  }
  return <Locale.Provider value={{ lang, activateLanguage, t }}>{children}</Locale.Provider>
}

export function usePortalText() {
  return useContext(Locale)
}

export function PortalLanguageSelect() {
  const { lang, activateLanguage, t } = usePortalText()
  const [requested, setRequested] = useState(null)
  const [status, setStatus] = useState({})
  const translator = globalThis.Translator
  const browserOptions = typeof translator?.create === 'function'

  function chooseLanguage(event) {
    const language = event.target.value
    setStatus({})
    if (Object.hasOwn(portalLanguages, language)) {
      setRequested(null)
      activateLanguage(language)
    } else if (language !== lang) {
      setRequested(language)
    } else {
      setRequested(null)
    }
  }

  async function translate() {
    if (!requested || status.busy) return
    setStatus({ busy: true })
    try {
      const translations = await translatePortalCatalog(
        translator, requested, catalogLabels, progress => setStatus({ busy: true, progress }),
      )
      activateLanguage(requested, translations)
      setRequested(null)
      setStatus({})
    } catch {
      setStatus({ error: true })
    }
  }

  return <div className="grid justify-items-start gap-1.5 text-sm text-sage sm:justify-items-end">
    <div className="flex flex-wrap items-center gap-2">
      <label className="block">
        <span className="sr-only">{t('Language')}</span>
        <select className="language-picker" disabled={status.busy} value={requested ?? lang} onChange={chooseLanguage}>
          <optgroup label="Built-in languages">
            {Object.entries(portalLanguages).map(([code, name]) => <option key={code} value={code} lang={code}>{name}</option>)}
          </optgroup>
          {(browserOptions || Object.hasOwn(browserLanguages, lang)) && <optgroup label="Browser translation">
            {Object.entries(browserLanguages).filter(([code]) => browserOptions || code === lang).map(([code, name]) =>
              <option key={code} value={code} lang={code}>{name}</option>)}
          </optgroup>}
        </select>
      </label>
      {requested && <button type="button" className="rounded-lg bg-gold px-3 py-2 font-bold text-ink" disabled={status.busy} onClick={translate}>Apply language</button>}
    </div>
    {status.busy && <p role="status">{status.progress != null && status.progress < 100 ? `Downloading language pack… ${status.progress}%` : 'Preparing translation…'}</p>}
    {status.error && <p role="alert">This browser couldn’t load the language. Try again or choose a built-in language.</p>}
  </div>
}

export function PortalLanguageBar({ aboveTicker = false }) {
  return <div className={`fixed bottom-3 left-3 z-30 max-w-[calc(100%_-_7rem)] sm:bottom-5 sm:left-5 ${aboveTicker ? 'md:bottom-17' : ''}`}>
    <PortalLanguageSelect />
  </div>
}

const pageTitles = {
  '/dashboard': 'Dashboard', '/investment': 'Investment Plans', '/deposit': 'Deposit Methods',
  '/deposit/confirm': 'Confirm Deposit', '/deposit/proof': 'Upload Slip', '/deposit/history': 'Deposit History',
  '/investment/history': 'My Investments', '/withdraw': 'Withdrawal Methods', '/withdraw/history': 'Withdrawal History',
  '/withdraw/review': 'Review Withdrawal', '/withdraw/submitted': 'Withdrawal Submitted',
  '/transactions': 'Deposit Wallet Transactions', '/transactions/interest': 'Interest Wallet Transactions', '/referrals': 'Referred Users',
  '/referrals/commissions': 'Referral Commissions', '/account': 'Account', '/account/transfer': 'Transfer Balance',
  '/account/2fa': '2FA Security', '/account/support': 'Support Ticket',
  '/account/password': 'Change password', '/account/support/new': 'Open a ticket',
}

export function PortalBanner() {
  const { pathname } = useLocation()
  const { t } = usePortalText()
  const currentPath = pathname.replace(/\/+$/, '')
  const title = t(pageTitles[currentPath] || (currentPath.includes('/history/') ? 'Transaction details' : 'Support Ticket'))
  return <section className="relative isolate overflow-hidden border-t border-white/10 bg-forest-dark text-white">
    <img src={`${import.meta.env.BASE_URL}images/portal-banner-dark.jpg`} alt=""
      className="absolute inset-0 -z-10 h-full w-full object-cover object-center" />
    <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-forest-dark/85 via-forest-dark/50 to-forest-dark/15 rtl:bg-gradient-to-l" />
    <div className={`${wrap} py-10 sm:py-14`}>
      <h1 className="text-3xl sm:text-4xl">{title}</h1>
      <nav aria-label="Breadcrumb" className="mt-3 flex flex-wrap items-center gap-2 text-sm text-sage">
        <Link to="/dashboard" className="font-bold text-gold hover:underline">{t('Home')}</Link>
        <span aria-hidden="true" className="rtl:rotate-180">›</span>
        <span aria-current="page">{title}</span>
      </nav>
    </div>
  </section>
}

const chatPath = '/account/support/chat/'
const chatKey = smartsuppWidgetKey(
  import.meta.env.VITE_SMARTSUPP_CHAT_URL, import.meta.env.VITE_SMARTSUPP_WIDGET_KEY,
) ?? site.smartsuppWidgetKey
const whatsappChatLink = 'mt-2 block rounded-full border border-forest px-4 py-2.5 text-center text-sm font-bold text-forest hover:bg-sage'
export function PortalChat({ publicPage = false }) {
  const { t } = usePortalText()
  const welcomeKey = publicPage ? 'bridgefunds-public-chat-welcome-seen' : 'hazemobile-chat-welcome-seen'
  const [stage, setStage] = useState(() => {
    try {
      return window.sessionStorage.getItem(welcomeKey) ? null : 'welcome'
    } catch {
      return 'welcome'
    }
  })
  const [providerUnavailable, setProviderUnavailable] = useState(false)
  const open = !publicPage && stage === 'conversation'
  const [ticket, setTicket] = useState(null)
  const [status, setStatus] = useState({})
  const sending = useRef(false)
  const revision = useRef(0)
  const transcript = useRef(null)
  const launch = useRef(0)
  const replyCount = ticket?.replies?.length
  useEffect(() => {
    try { window.sessionStorage.setItem(welcomeKey, '1') } catch { /* Keep chat available when storage is disabled. */ }
    const unsubscribe = onSmartsuppClose(() => setStage(current => current === 'provider' ? null : current))
    return () => {
      launch.current += 1
      unsubscribe()
      hideSmartsupp()
    }
  }, [welcomeKey])
  useEffect(() => {
    if (open && transcript.current) transcript.current.scrollTop = transcript.current.scrollHeight
  }, [open, ticket?.reference, replyCount])
  useEffect(() => {
    if (!open) return
    let active = true
    async function poll() {
      if (sending.current) return
      const request = ++revision.current
      try {
        const result = await api(chatPath)
        if (active && request === revision.current) setTicket(result.ticket)
      } catch {
        // Keep the current conversation visible during a transient polling failure.
      }
    }
    poll()
    const timer = window.setInterval(poll, 5000)
    return () => { active = false; window.clearInterval(timer) }
  }, [open])

  function dismiss() {
    launch.current += 1
    setStage(null)
  }

  async function startChat() {
    setProviderUnavailable(false)
    if (!chatKey) {
      setStage(publicPage ? 'sign-in' : 'conversation')
      return
    }
    const request = ++launch.current
    setStage('connecting')
    try {
      const chat = await loadSmartsupp(chatKey)
      if (request !== launch.current) return
      setStage('provider')
      chat('chat:show')
      chat('chat:open')
    } catch {
      if (request !== launch.current) return
      setProviderUnavailable(true)
      setStage(publicPage ? 'sign-in' : 'conversation')
    }
  }

  async function send(event) {
    event.preventDefault()
    if (sending.current) return
    const form = event.currentTarget
    const message = new FormData(form).get('message').trim()
    if (!message) return
    sending.current = true
    revision.current += 1
    setStatus({ busy: true })
    try {
      const result = await api(chatPath, { method: 'POST', data: { message } })
      setTicket(result.ticket)
      form.reset()
      setStatus({})
    } catch (error) {
      setStatus({ error })
    } finally {
      sending.current = false
    }
  }

  if (stage === 'provider') return null

  return <div className={`fixed right-3 z-30 flex max-w-[calc(100%_-_1.5rem)] flex-col items-end gap-2 sm:right-5 ${publicPage ? 'bottom-3 sm:bottom-5' : 'bottom-3 sm:bottom-5 md:bottom-17'}`}>
    {(stage === 'welcome' || stage === 'connecting') && <section id="portal-chat" aria-labelledby="portal-chat-title" className="w-80 max-w-full rounded-2xl border border-ink/15 bg-white p-4 shadow-xl">
      <header className="flex items-center gap-3">
        <BrandMark />
        <h2 id="portal-chat-title" className="flex-1 text-base text-forest">{t('Send us a message')}</h2>
        <button type="button" aria-label={t('Close')} onClick={dismiss} className="rounded px-2 text-xl hover:bg-sage">×</button>
      </header>
      <p className="mt-3 text-sm">{t('Welcome to BridgeFunds! 👋 Whether you have a specific question or need assistance, we’re here for you.')}</p>
      <button type="button" className={`${pill} mt-4 w-full`} disabled={stage === 'connecting'} onClick={startChat}>
        {t(stage === 'connecting' ? 'Connecting to support…' : 'Let’s chat')}
      </button>
      <WhatsAppSupportLink className={whatsappChatLink}>{t('Chat on WhatsApp')}</WhatsAppSupportLink>
    </section>}
    {stage === 'sign-in' && <section id="portal-chat" aria-labelledby="portal-chat-title" className="w-80 max-w-full rounded-2xl border border-ink/15 bg-white p-4 shadow-xl">
      <header className="flex items-center gap-3">
        <BrandMark />
        <h2 id="portal-chat-title" className="flex-1 text-base text-forest">Support chat</h2>
        <button type="button" aria-label="Close" onClick={dismiss} className="rounded px-2 text-xl hover:bg-sage">×</button>
      </header>
      <p className="mt-3 text-sm">Sign in to send a message through BridgeFunds support.</p>
      <Link to="/login?return=contact" className={`${pill} mt-4 w-full text-center`}>Sign in for support</Link>
      <WhatsAppSupportLink className={whatsappChatLink}>{t('Chat on WhatsApp')}</WhatsAppSupportLink>
    </section>}
    {open && <section id="portal-chat" aria-labelledby="portal-chat-title" className="flex max-h-[calc(100dvh-8rem)] w-88 max-w-full flex-col overflow-hidden rounded-2xl border border-ink/15 bg-white shadow-xl">
      <header className="flex items-center justify-between gap-3 bg-forest px-4 py-3 text-white">
        <h2 id="portal-chat-title">{t('Support chat')}</h2>
        <button type="button" aria-label={t('Close')} onClick={dismiss} className="rounded px-2 text-xl hover:bg-forest-dark">×</button>
      </header>
      <div ref={transcript} className="min-h-0 space-y-3 overflow-auto p-4 text-sm" aria-live="polite">
        <p>{t('Send a message to the support team. Replies appear here when staff respond.')}</p>
        {providerUnavailable && <p role="status" className="rounded-lg bg-sage p-2">{t('Smartsupp is unavailable. You can still send a message here.')}</p>}
        {ticket && [{ message: ticket.message, from_staff: false }, ...ticket.replies].map((item, index) =>
          <div key={`${ticket.reference}-${index}`} className={`rounded-xl p-3 ${item.from_staff ? 'bg-sage' : 'bg-paper'}`}>
            <p className="font-bold">{t(item.from_staff ? 'Support team' : 'You')}</p>
            <p className="whitespace-pre-wrap break-words">{item.message}</p>
          </div>)}
      </div>
      <form onSubmit={send} className="grid gap-2 border-t border-ink/10 p-4">
        <label className="grid gap-1 text-sm font-bold">{t('Message')}
          <textarea name="message" rows={2} maxLength={5000} required className="rounded-lg border border-ink/20 px-3 py-2 font-normal" />
        </label>
        <button type="submit" className={pill} disabled={status.busy}>{t(ticket && ['resolved', 'closed'].includes(ticket.status) ? 'Start a new conversation' : 'Send')}</button>
        {status.error && <p role="alert" className="text-sm">{status.error.message}</p>}
      </form>
    </section>}
    <button type="button" className="inline-flex h-11 items-center gap-2 rounded-full bg-blue-700 py-1 pl-3 pr-1 text-sm font-bold text-white shadow-md hover:bg-blue-800 md:h-12 md:bg-forest md:px-8 md:py-3 md:text-base md:hover:bg-forest-dark"
      aria-label={t('Support chat')} aria-expanded={stage !== null} aria-controls={stage ? 'portal-chat' : undefined}
      onClick={() => stage ? dismiss() : setStage('welcome')}>
      <span className="md:hidden">{t('Chat')}</span>
      <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-blue-600 md:hidden">
        <svg viewBox="0 0 24 24" className="size-5 fill-current">
          <path d="M12 3c5 0 9 3.4 9 7.7s-4 7.7-9 7.7a11 11 0 0 1-2.4-.3L5 21l.8-4.7A7.4 7.4 0 0 1 3 10.7C3 6.4 7 3 12 3Z" />
        </svg>
      </span>
      <span className="hidden md:inline">{t('Support chat')}</span>
    </button>
  </div>
}
