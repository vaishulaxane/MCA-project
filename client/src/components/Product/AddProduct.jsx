import React, { useState } from 'react';
import axios from 'axios';

const AddProduct = ({ onProductAdded }) => {
    const [url, setUrl] = useState('');
    const [targetPrice, setTargetPrice] = useState('');
    const [loading, setLoading] = useState(false);

    const onSubmit = async e => {
        e.preventDefault();
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token
                }
            };
            const body = JSON.stringify({ url, targetPrice });
            await axios.post('http://localhost:5000/api/products', body, config);

            setUrl('');
            setTargetPrice('');
            alert('Product added successfully!');
            if (onProductAdded) onProductAdded();
        } catch (err) {
            console.error(err);
            alert('Error adding product. Check URL or try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="add-product-form">
            <h2>Track New Product</h2>
            <form onSubmit={onSubmit}>
                <input
                    type="url"
                    placeholder="Product URL"
                    value={url}
                    onChange={e => setUrl(e.target.value)}
                    required
                />
                <input
                    type="number"
                    placeholder="Target Price (Optional)"
                    value={targetPrice}
                    onChange={e => setTargetPrice(e.target.value)}
                />
                <button type="submit" disabled={loading}>
                    {loading ? 'Adding...' : 'Track Product'}
                </button>
            </form>
        </div>
    );
};

export default AddProduct;
