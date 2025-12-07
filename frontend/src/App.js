import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Models from './pages/Models';
import Partners from './pages/Partners';
import Contact from './pages/Contact';
import { Toaster } from './components/ui/toaster';

function App() {
  return (
    <BrowserRouter>
      {/* Layout теперь оборачивает Routes. 
        Всё, что внутри тега <Layout>...</Layout>, попадет в {children} 
        и отобразится между Navbar и Footer.
      */}
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/models" element={<Models />} />
          <Route path="/partners" element={<Partners />} />
          <Route path="/contact" element={<Contact />} />
        </Routes>
      </Layout>
      
      <Toaster />
    </BrowserRouter>
  );
}

export default App;