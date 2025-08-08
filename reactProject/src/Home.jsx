import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, getDocs, addDoc, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase-config';
import { useCart } from './contexts/CartContext';
import imageStorage from './utils/imageStorage';

import './styles/Home.css';
import ProductCard from './ProductCard';
import Cart from './components/Cart';

export default function Home() {
  const navigate = useNavigate();
  const { totalItems } = useCart();
  const [showModal, setShowModal] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ image: '', title: '', desc: '', price: '', quantity: '' });
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      const querySnapshot = await getDocs(collection(db, 'products'));
      const items = [];
      querySnapshot.forEach(doc => {
        items.push({ id: doc.id, ...doc.data() });
      });
      setProducts(items);
      setLoading(false);
    }
    fetchProducts();
    return () => {
      if (imagePreview && imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, []);

  const handleOpenModal = () => {
    setEditingProduct(null);
    setForm({ image: '', title: '', desc: '', price: '', quantity: '' });
    setSelectedImage(null);
    setImagePreview('');
    setShowModal(true);
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setForm({
      image: product.image,
      title: product.title,
      desc: product.desc,
      price: product.price,
      quantity: product.quantity || 0
    });
    setSelectedImage(null);
    setImagePreview(product.image || '');
    setShowModal(true);
  };

  const handleCloseModal = () => {
    if (imagePreview && imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }
    setShowModal(false);
    setEditingProduct(null);
    setForm({ image: '', title: '', desc: '', price: '', quantity: '' });
    setSelectedImage(null);
    setImagePreview('');
  };

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Please select a valid image file.');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size should be less than 5MB.');
        return;
      }
      setSelectedImage(file);
      await imageStorage.storeImage(file);
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
      setForm({ ...form, image: file.name });
    }
  };

  const removeSelectedImage = () => {
    if (selectedImage) {
      imageStorage.removeImage(selectedImage.name);
    }
    if (imagePreview && imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }
    setSelectedImage(null);
    setImagePreview('');
    setForm({ ...form, image: '' });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      if (editingProduct) {
        const productRef = doc(db, 'products', editingProduct.id);
        await updateDoc(productRef, form);
      } else {
        await addDoc(collection(db, 'products'), form);
      }
      handleCloseModal();
      const querySnapshot = await getDocs(collection(db, 'products'));
      const items = [];
      querySnapshot.forEach(doc => {
        items.push({ id: doc.id, ...doc.data() });
      });
      setProducts(items);
    } catch (error) {
      alert('Failed to add product: ' + error.message);
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      await deleteDoc(doc(db, 'products', productId));
      const querySnapshot = await getDocs(collection(db, 'products'));
      const items = [];
      querySnapshot.forEach(doc => {
        items.push({ id: doc.id, ...doc.data() });
      });
      setProducts(items);
    }
  };

  return (
    <div className="home-container">
      <div className="home-header">
        <div className="home-title">Welcome back Admin</div>
      </div>
      <div className="home-subtitle">
        Manage your store, track sales, and grow your business—all in one place.
      </div>
      <div className="home-actions">
        <button className="home-action-btn" onClick={() => navigate('/dashboard')}>View Dashboard</button>
        <button className="home-action-btn" onClick={handleOpenModal}>Add Product</button>
        <button className="home-action-btn cart-btn" onClick={() => setShowCart(true)}>
          Cart ({totalItems})
        </button>
      </div>

      {/* Modal for Add/Edit Product */}
      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: '#fff', borderRadius: 16, boxShadow: '0 4px 24px rgba(0,0,0,0.08)', padding: '2rem', minWidth: 340 }}>
            <h2 style={{ marginBottom: '1rem', color: '#DC143C' }}>
              {editingProduct ? 'Edit Product' : 'Add Product'}
            </h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label style={{ fontWeight: '600', color: '#212b36' }}>Product Image:</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    style={{ display: 'none' }}
                    id="image-upload"
                  />
                  <label
                    htmlFor="image-upload"
                    style={{
                      background: '#DC143C',
                      color: 'white',
                      padding: '0.5rem 1rem',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '0.875rem',
                      fontWeight: '600',
                      textAlign: 'center',
                      minWidth: '120px',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    Choose Image
                  </label>
                  {imagePreview && (
                    <button
                      type="button"
                      onClick={removeSelectedImage}
                      style={{
                        background: '#dc3545',
                        color: 'white',
                        border: 'none',
                        padding: '0.5rem 1rem',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '0.875rem',
                        fontWeight: '600'
                      }}
                    >
                      Remove
                    </button>
                  )}
                </div>
                {imagePreview && (
                  <div style={{ marginTop: '0.5rem' }}>
                    <img
                      src={imagePreview}
                      alt="Preview"
                      style={{
                        width: '100px',
                        height: '100px',
                        objectFit: 'cover',
                        borderRadius: '8px',
                        border: '2px solid #e0e5ec'
                      }}
                    />
                    <p style={{ fontSize: '0.875rem', color: '#637381', marginTop: '0.25rem' }}>
                      Selected: {form.image}
                    </p>
                  </div>
                )}
              </div>
              
              <input name="title" value={form.title} onChange={handleChange} placeholder="Product Title" required style={{ padding: '0.5rem', borderRadius: 8, border: '1px solid #e0e5ec' }} />
              <input name="desc" value={form.desc} onChange={handleChange} placeholder="Description" required style={{ padding: '0.5rem', borderRadius: 8, border: '1px solid #e0e5ec' }} />
              <input name="price" value={form.price} onChange={handleChange} placeholder="Price (₱)" required style={{ padding: '0.5rem', borderRadius: 8, border: '1px solid #e0e5ec' }} />
              <input name="quantity" type="number" value={form.quantity} onChange={handleChange} placeholder="Quantity" required style={{ padding: '0.5rem', borderRadius: 8, border: '1px solid #e0e5ec' }} />
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button type="button" onClick={handleCloseModal} style={{ background: '#eee', color: '#212b36', border: 'none', borderRadius: 8, padding: '0.5rem 1.2rem', fontWeight: 600 }}>Cancel</button>
                <button type="submit" style={{ background: '#DC143C', color: '#fff', border: 'none', borderRadius: 8, padding: '0.5rem 1.2rem', fontWeight: 600, transition: 'all 0.3s ease' }}>
                  {editingProduct ? 'Update' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Cart Modal */}
      <Cart isOpen={showCart} onClose={() => setShowCart(false)} />

      {/* Product List */}
      <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', justifyContent: 'center', marginTop: '2rem' }}>
        {loading ? (
          <div>Loading products...</div>
        ) : (
          products.map(product => (
            <ProductCard
              key={product.id}
              id={product.id}
              image={product.image}
              title={product.title}
              desc={product.desc}
              price={product.price}
              quantity={product.quantity || 0}
              onEdit={handleEditProduct}
              onDelete={handleDeleteProduct}
            />
          ))
        )}
      </div>
    </div>
  );
}
