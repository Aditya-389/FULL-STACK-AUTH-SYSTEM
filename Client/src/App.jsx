/*
npm install axios react-router-dom react-toastify
*/

import Home from "./pages/Home"
import { Routes, Route } from "react-router-dom"
import Login from "./pages/login"
import EmailVerify from "./pages/emailVerify"
import ResetPassword from "./pages/resetPassword"
import { ToastContainer} from 'react-toastify';

function App() {

  return (
    <div>
      <ToastContainer />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/verify-email" element={<EmailVerify />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Routes>
    </div>
  )
}

export default App
