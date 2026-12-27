import AccessibilityPanel from "./AccessibilityPanel";
import { BrowserRouter, Routes, Route } from 'react-router';
import Homepage from './Homepage/Homepage';
import Feed from './FeedPage/Feed';
import Profile from './Profile/Profile';
import { AboutPage, SupportPage, NotFoundPage } from './InfoPages';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <AccessibilityPanel />
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/feed" element={<Feed />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/support" element={<SupportPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;