import { useCart } from './contexts/CartContext';
import imageStorage from './utils/imageStorage';
import './styles/ProductCard.css';

export default function ProductCard({ 
  id, 
  image, 
  title, 
  desc, 
  price, 
  quantity = 0, 
  onEdit, 
  onDelete 
}) {
  const { addToCart } = useCart();

  const handleAddToCart = () => {
    addToCart({ id, image, title, desc, price, quantity, stockQuantity: quantity });
  };

  // Check image source (local storage or external URL)
  const getImageSrc = () => {
    if (imageStorage.hasImage(image)) {
      return imageStorage.getImage(image);
    }
    return image;
  };

  const imgSrc = getImageSrc();
  const hasImage = imgSrc && imgSrc.trim() !== "";

  return (
    <div className="product-card">
      {hasImage ? (
        <img className="product-image" src={imgSrc} alt={title} />
      ) : null}
      <div className="product-title">{title}</div>
      <div className="product-desc">{desc}</div>
      <div className="product-price">{price}</div>
      <div className="product-quantity">Stock: {quantity}</div>
      
      <button 
        className="product-btn" 
        onClick={handleAddToCart}
        disabled={quantity <= 0}
      >
        {quantity > 0 ? 'Add to Cart' : 'Out of Stock'}
      </button>

      {/* Edit & Delete buttons */}
      <div className="product-actions">
        <button 
          className="edit-btn" 
          onClick={() => onEdit && onEdit({ id, image, title, desc, price, quantity })}
        >
          Edit
        </button>
        <button 
          className="delete-btn" 
          onClick={() => onDelete && onDelete(id)}
        >
          Delete
        </button>
      </div>
    </div>
  );
}
