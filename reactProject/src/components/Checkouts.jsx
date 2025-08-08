import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../../firebase-config';
import imageStorage from '../utils/imageStorage';
import './Checkouts.css';

export default function Checkouts() {
  const [checkouts, setCheckouts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCheckouts() {
      setLoading(true);
      try {
        const q = query(collection(db, 'checkouts'), orderBy('timestamp', 'desc'));
        const querySnapshot = await getDocs(q);
        const items = [];
        querySnapshot.forEach(doc => {
          const data = doc.data();
          items.push({ 
            id: doc.id, 
            ...data,
            timestamp: data.timestamp ? data.timestamp.toDate().toLocaleString() : 'N/A'
          });
        });
        setCheckouts(items);
      } catch (error) {
        console.error('Error fetching checkouts:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchCheckouts();
  }, []);

  if (loading) {
    return <div className="checkouts-loading">Loading checkouts...</div>;
  }

  return (
    <div className="checkouts-container">
      <h2 className="checkouts-title">Checkout History</h2>
      
      {checkouts.length === 0 ? (
        <div className="checkouts-empty">
          <p>No checkouts found</p>
        </div>
      ) : (
        <div className="checkouts-list">
          {checkouts.map((checkout) => (
            <div key={checkout.id} className="checkout-item">
              <div className="checkout-header">
                <h3>Order #{checkout.id.slice(-8)}</h3>
                <span className={`checkout-status ${checkout.status}`}>
                  {checkout.status}
                </span>
              </div>
              
              <div className="checkout-customer">
                <p><strong>Customer:</strong> {checkout.customerName}</p>
                <p><strong>Email:</strong> {checkout.email}</p>
                <p><strong>Phone:</strong> {checkout.phone}</p>
                <p><strong>Address:</strong> {checkout.address}</p>
              </div>
              
              <div className="checkout-items">
                <h4>Items:</h4>
                                 {checkout.items.map((item, index) => (
                   <div key={index} className="checkout-item-detail">
                     <img 
                       src={imageStorage.hasImage(item.image) ? imageStorage.getImage(item.image) : item.image} 
                       alt={item.title} 
                       className="checkout-item-image" 
                     />
                    <div className="checkout-item-info">
                      <p><strong>{item.title}</strong></p>
                      <p>Quantity: {item.quantity}</p>
                      <p>Price: {item.price}</p>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="checkout-footer">
                <p><strong>Total:</strong> ₱{checkout.totalPrice.toFixed(2)}</p>
                <p><strong>Date:</strong> {checkout.timestamp}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
