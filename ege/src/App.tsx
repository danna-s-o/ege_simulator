import React from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Catalog } from './pages/Catalog';
import { Trainer } from './pages/Trainer';
import { RussianTaskList } from './pages/RussianTaskList';

// Placeholders for other routes
const Placeholder = ({ title }: { title: string }) => (
  <div className="flex flex-col items-center justify-center h-full text-gray-400 p-6 text-center">
    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
      <span className="text-2xl">🚧</span>
    </div>
    <h2 className="text-xl font-bold text-gray-900 mb-2">{title}</h2>
    <p>Этот раздел находится в разработке</p>
  </div>
);

function App() {
  return (
    <Router>
      <Routes>
        {/* Routes with Bottom Navigation (if we add it back later) or Main Layout */}
        <Route element={<Layout><Outlet /></Layout>}>
          <Route path="/" element={<Catalog />} />
          <Route path="/trainer/russian" element={<RussianTaskList />} />
          
          <Route path="/stats" element={<Placeholder title="Статистика" />} />
          <Route path="/tests" element={<Placeholder title="Тесты" />} />
          <Route path="/profile" element={<Placeholder title="Профиль" />} />
        </Route>

        {/* Fullscreen Routes (No Navigation) */}
        <Route path="/trainer/russian/:taskId" element={
          <div className="min-h-screen bg-gray-50 flex justify-center">
             <div className="w-full max-w-md bg-white min-h-screen shadow-2xl relative">
                <Trainer />
             </div>
          </div>
        } />
      </Routes>
    </Router>
  );
}

export default App;
