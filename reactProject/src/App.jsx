import { Routes, Route, NavLink } from 'react-router-dom';
import { CartProvider } from './contexts/CartContext';
import Home from './Home';
import About from './About';
import Contact from './Contact';
import Dashboard from './Dashboard';
import Checkouts from './components/Checkouts';
import './styles/ShopNavbar.css';

function App() {
  return (
    <CartProvider>
      <div style={{ background: '#f4f6f8', minHeight: '100vh' }}>
        <div className="shop-navbar">
          <h1 className="shop-title">CDG</h1>
          <nav className="shop-nav">
            <NavLink className={({ isActive }) => isActive ? 'shop-nav-link active' : 'shop-nav-link'} to="/">Home</NavLink>
            <NavLink className={({ isActive }) => isActive ? 'shop-nav-link active' : 'shop-nav-link'} to="/about">About</NavLink>
            <NavLink className={({ isActive }) => isActive ? 'shop-nav-link active' : 'shop-nav-link'} to="/contact">Contact</NavLink>
            <NavLink className={({ isActive }) => isActive ? 'shop-nav-link active' : 'shop-nav-link'} to="/dashboard">Dashboard</NavLink>
          </nav>
        </div>
        <div className="container mt-4">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/dashboard/*" element={<Dashboard />} />
            <Route path="/checkouts" element={<Checkouts />} />
          
          </Routes>
        </div>
      </div>
    </CartProvider>
  );
}

export default App;