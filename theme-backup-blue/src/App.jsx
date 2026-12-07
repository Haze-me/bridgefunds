import { BrowserRouter, Route, Routes } from 'react-router-dom'
import LanguageSelect from './components/LanguageSelect'
import Layout from './components/Layout'
import About from './pages/About'
import Admission from './pages/Admission'
import BusinessAccount from './pages/BusinessAccount'
import Certificate from './pages/Certificate'
import { Disclosure } from './pages/Documents'
import Enroll from './pages/Enroll'
import { Contact, Login, Register } from './pages/Forms'
import Home from './pages/Home'
import LearnAlong from './pages/LearnAlong'
import NotFound from './pages/NotFound'
import PhotoCredits from './pages/PhotoCredits'
import Plan from './pages/Plan'
import Program from './pages/Program'

const pages = {
  '/': Home,
  '/about': About,
  '/plan': Plan,
  '/program': Program,
  '/certificate': Certificate,
  '/important-disclosure': Disclosure,
  '/admission': Admission,
  '/business-account': BusinessAccount,
  '/copy-trading': LearnAlong,
  '/how-to-enroll': Enroll,
  '/contact': Contact,
  '/photo-credits': PhotoCredits,
}

export default function App() {
  return (
    <BrowserRouter>
      <LanguageSelect />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<Layout />}>
          {Object.entries(pages).map(([path, Page]) => <Route key={path} path={path} element={<Page />} />)}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
