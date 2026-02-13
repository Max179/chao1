import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Details from './pages/Details';
import SearchMap from './pages/SearchMap';

const App: React.FC = () => {
  return (
    <HashRouter>
      <div className="antialiased font-sans text-slate-900 bg-slate-50 min-h-screen">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/details" element={<Details />} />
          <Route path="/search" element={<SearchMap />} />
        </Routes>
      </div>
    </HashRouter>
  );
};

export default App;