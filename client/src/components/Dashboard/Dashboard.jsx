import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import AddProduct from '../Product/AddProduct';
import PriceChart from '../Charts/PriceChart';

const Dashboard = () => {
    const [products, setProducts] = useState([]);
    const navigate = useNavigate();

    const fetchProducts = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/');
            return;
        }

        try {
            const config = {
                headers: {
                    'x-auth-token': token
                }
            };
            const res = await axios.get('http://localhost:5000/api/products', config);
            setProducts(res.data);
        } catch (err) {
            console.error(err);
            if (err.response && err.response.status === 401) {
                navigate('/');
            }
        }
    };

    useEffect(() => {
        fetchProducts();
    }, [navigate]);

    const deleteProduct = async (id) => {
        if (!window.confirm('Are you sure?')) return;
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:5000/api/products/${id}`, {
                headers: { 'x-auth-token': token }
            });
            fetchProducts();
        } catch (err) {
            console.error(err);
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        navigate('/');
    };

    return (
        <div className="app-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 style={{ margin: 0 }}>My Wishlist</h1>
                <button
                    onClick={logout}
                    style={{
                        background: 'transparent',
                        border: '1px solid var(--secondary-color)',
                        padding: '8px 16px',
                        color: 'var(--text-color)',
                        borderRadius: '8px',
                        cursor: 'pointer'
                    }}
                >
                    Logout
                </button>
            </div>
            <AddProduct onProductAdded={fetchProducts} />

            <div className="product-list">
                {products.length === 0 ? (
                    <p style={{ textAlign: 'center', marginTop: '20px' }}>No products tracked yet. Add one above!</p>
                ) : (
                    products.map(product => (
                        <div key={product._id} className="product-card">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <h3>{product.name}</h3>
                                    <p><strong>Current Price:</strong> ₹{product.currentPrice}</p>
                                    {product.targetPrice && <p><strong>Target:</strong> ₹{product.targetPrice}</p>}
                                    <a href={product.url} target="_blank" rel="noopener noreferrer">View Link</a>
                                </div>
                                {product.image && <img src={product.image} alt={product.name} style={{ width: '100px', height: '100px', objectFit: 'contain' }} />}
                            </div>

                            <div style={{ marginTop: '20px' }}>
                                <PriceChart priceHistory={product.priceHistory} />
                            </div>

                            <button
                                onClick={() => deleteProduct(product._id)}
                                style={{ marginTop: '15px' }}
                            >
                                Remove
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Dashboard;
