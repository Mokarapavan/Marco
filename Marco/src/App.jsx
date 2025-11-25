import './App.css'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Marco from './Marco.jsx'
import HomePage from './HomePage.jsx'
import Upload from './Upload.jsx'
import Profile from './Profile.jsx'
import Payment from "./Payment"
// import ForgetPassword from '.ForgetPassword.jsx'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Marco />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/upload" element={<Upload />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/Payment" element={<Payment />} />

      </Routes>
    </Router>
  )
}

export default App
