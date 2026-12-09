import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import LanguageSelect from './components/LanguageSelect'
import Layout from './components/Layout'
import About from './pages/About'
import Admission from './pages/Admission'
import BusinessAccount from './pages/BusinessAccount'
import Certificate from './pages/Certificate'
import { CryptoGuide, Disclosure, OperatingStatus } from './pages/Documents'
import Enroll from './pages/Enroll'
import { Contact, Login, Register, StaffLogin } from './pages/Forms'
import StaffWorkspace from './admin/StaffWorkspace'
import Home from './pages/Home'
import LearnAlong from './pages/LearnAlong'
import NotFound from './pages/NotFound'
import PhotoCredits from './pages/PhotoCredits'
import Plan from './pages/Plan'
import Program from './pages/Program'
import { Account, Dashboard, Operation, PortalLayout, Referrals, Transactions, TransferBalance } from './pages/Portal'
import { SecurityPage, SupportPage, TicketPage } from './pages/AccountServices'
import { DepositReview } from './pages/DepositFlow'
import { WithdrawalReview, WithdrawalSubmitted } from './pages/WithdrawalFlow'
import { OperationHistory, OperationReceipt } from './pages/PortalHistory'

const pages = {
  '/': Home,
  '/about': About,
  '/plan': Plan,
  '/program': Program,
  '/certificate': Certificate,
  '/certificate-of-operation': OperatingStatus,
  '/certificate-of-license': () => <OperatingStatus license />,
  '/important-disclosure': Disclosure,
  '/admission': Admission,
  '/business-account': BusinessAccount,
  '/copy-trading': LearnAlong,
  '/how-to-enroll': Enroll,
  '/how-to-buy-crypto': CryptoGuide,
  '/contact': Contact,
  '/photo-credits': PhotoCredits,
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/staff" element={<StaffWorkspace />} />
        <Route path="/staff/sign-in" element={<StaffLogin />} />
        <Route path="/staff/manage/*" element={<Navigate to="/staff?section=management" replace />} />
        <Route path="/admin" element={<Navigate to="/staff" replace />} />
        <Route element={<PortalLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/investment" element={<Operation key="investments" kind="investments" />} />
          <Route path="/investment/history" element={<OperationHistory kind="investments" />} />
          <Route path="/investment/history/:reference" element={<OperationReceipt kind="investments" />} />
          <Route path="/deposit" element={<Operation key="deposits" kind="deposits" />} />
          <Route path="/deposit/confirm" element={<DepositReview key="confirm" />} />
          <Route path="/deposit/proof" element={<DepositReview key="proof" proof />} />
          <Route path="/deposit/history" element={<OperationHistory kind="deposits" />} />
          <Route path="/deposit/history/:reference" element={<OperationReceipt kind="deposits" />} />
          <Route path="/withdraw" element={<Operation key="withdrawals" kind="withdrawals" />} />
          <Route path="/withdraw/review" element={<WithdrawalReview />} />
          <Route path="/withdraw/submitted" element={<WithdrawalSubmitted />} />
          <Route path="/withdraw/history" element={<OperationHistory kind="withdrawals" />} />
          <Route path="/withdraw/history/:reference" element={<OperationReceipt kind="withdrawals" />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/transactions/interest" element={<Transactions wallet="interest" />} />
          <Route path="/referrals" element={<Referrals key="referred-users" />} />
          <Route path="/referrals/commissions" element={<Referrals key="referral-commissions" commissions />} />
          <Route path="/account" element={<Account />} />
          <Route path="/account/password" element={<Account key="change-password" passwordOnly />} />
          <Route path="/account/transfer" element={<TransferBalance />} />
          <Route path="/account/2fa" element={<SecurityPage />} />
          <Route path="/account/support" element={<SupportPage />} />
          <Route path="/account/support/new" element={<SupportPage key="new-ticket" createOnly />} />
          <Route path="/account/support/:reference" element={<TicketPage />} />
        </Route>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<><LanguageSelect /><Outlet /></>}>
          <Route element={<Layout />}>
            {Object.entries(pages).map(([path, Page]) => <Route key={path} path={path} element={<Page />} />)}
            <Route path="*" element={<NotFound />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
