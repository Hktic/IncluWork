import { BrowserRouter, Routes, Route } from 'react-router';
import Homepage from './Homepage/Homepage';
import Feed from './FeedPage/Feed';
import Profile from './Profile/Profile';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/feed" element={<Feed />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;