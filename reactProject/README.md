# CDG E-Commerce App

A complete e-commerce application built with React, Firebase, and modern web technologies.

## Features

### ✅ CRUD Operations on Products
- **Create**: Add new products with image, title, description, price, and quantity
- **Read**: Display all products in a responsive grid layout
- **Update**: Edit existing product information
- **Delete**: Remove products from the database
- All operations are saved to Firestore database

### ✅ Shopping Cart with useReducer
- **Add to Cart**: Add products to shopping cart
- **Update Quantity**: Modify item quantities in cart
- **Remove Items**: Remove items from cart
- **Cart State Management**: Uses React useReducer hook for state management
- **Cart Persistence**: Cart state is maintained across page navigation

### ✅ Checkout System
- **Customer Information**: Collect name, email, address, and phone
- **Order Processing**: Complete checkout with order details
- **Database Integration**: All checkouts are saved to Firestore
- **Stock Management**: Product quantities are automatically updated after checkout

### ✅ Checkout History
- **Order Tracking**: View all completed checkouts
- **Order Details**: See customer information, items, and totals
- **Status Management**: Track order status (pending, completed, cancelled)

## Technology Stack

- **Frontend**: React 19.1.0
- **Routing**: React Router DOM 7.7.1
- **Database**: Firebase Firestore
- **Styling**: CSS with Bootstrap 5.3.7
- **Build Tool**: Vite
- **State Management**: React useReducer + Context API

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Firebase Configuration**
   - Create a Firebase project
   - Enable Firestore database
   - Create collections: `products`, `checkouts`
   - Add your Firebase config to `src/firebase-config.js`

3. **Environment Variables**
   Create a `.env` file in the root directory:
   ```
   VITE_API_KEY=your_api_key
   VITE_AUTH_DOMAIN=your_auth_domain
   VITE_PROJECT_ID=your_project_id
   VITE_STORAGE_BUCKET=your_storage_bucket
   VITE_MESSAGING_SENDER_ID=your_messaging_sender_id
   VITE_APP_ID=your_app_id
   ```

4. **Run Development Server**
   ```bash
   npm run dev
   ```

## Project Structure

```
src/
├── components/
│   ├── Cart.jsx          # Shopping cart component
│   ├── Cart.css          # Cart styles
│   ├── Checkouts.jsx     # Checkout history component
│   └── Checkouts.css     # Checkout styles
├── contexts/
│   └── CartContext.jsx   # Cart state management
├── styles/               # Component-specific CSS
├── App.jsx              # Main app component
├── Home.jsx             # Product management page
├── Dashboard.jsx        # Admin dashboard
├── ProductCard.jsx      # Individual product display
└── firebase-config.js   # Firebase configuration
```

## Database Schema

### Products Collection
```javascript
{
  id: "auto-generated",
  title: "Product Name",
  desc: "Product Description",
  price: "₱100.00",
  image: "image_url",
  quantity: 10
}
```

### Checkouts Collection
```javascript
{
  id: "auto-generated",
  customerName: "John Doe",
  email: "john@example.com",
  address: "123 Main St",
  phone: "+1234567890",
  items: [...], // Array of cart items
  totalPrice: 150.00,
  timestamp: "server_timestamp",
  status: "pending"
}
```

## Features in Detail

### Product Management
- Add products with full details
- Edit existing products
- Delete products with confirmation
- Real-time stock quantity tracking
- Responsive product grid layout

### Shopping Cart
- Add products to cart
- Update quantities
- Remove items
- Calculate total price
- Persistent cart state

### Checkout Process
- Customer information form
- Order summary
- Database integration
- Stock quantity updates
- Order confirmation

### Admin Dashboard
- Quick access to product management
- View checkout history
- Sales overview
- Navigation shortcuts

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.
