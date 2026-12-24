import { BrowserRouter, Routes, Route } from 'react-router';
import Homepage from './Homepage/Homepage';
import Feed from './FeedPage/Feed';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/feed" element={<Feed />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;