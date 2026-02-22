const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Product = require('../models/Product');
const scrapePrice = require('../utils/scraper');

// @route    POST api/products
// @desc     Add a product to wishlist
// @access   Private
router.post('/', auth, async (req, res) => {
    const { url, targetPrice } = req.body;

    try {
        // Scrape product details
        const scrapedData = await scrapePrice(url);

        if (!scrapedData || !scrapedData.price) {
            return res.status(400).json({ msg: 'Could not scrape product details. Please check the URL or try another site.' });
        }

        const newProduct = new Product({
            user: req.user.id,
            url,
            name: scrapedData.name || 'Unknown Product',
            image: scrapedData.image,
            currentPrice: scrapedData.price,
            targetPrice,
            priceHistory: [{ price: scrapedData.price, date: Date.now() }]
        });

        const product = await newProduct.save();
        res.json(product);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route    GET api/products
// @desc     Get all user's products
// @access   Private
router.get('/', auth, async (req, res) => {
    try {
        const products = await Product.find({ user: req.user.id }).sort({ date: -1 });
        res.json(products);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route    DELETE api/products/:id
// @desc     Delete product
// @access   Private
router.delete('/:id', auth, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ msg: 'Product not found' });
        }

        // Check user
        if (product.user.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        await product.deleteOne();

        res.json({ msg: 'Product removed' });
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Product not found' });
        }
        res.status(500).send('Server Error');
    }
});

module.exports = router;
