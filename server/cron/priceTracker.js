const cron = require('node-cron');
const Product = require('../models/Product');
const User = require('../models/User');
const scrapePrice = require('../utils/scraper');
const sendEmail = require('../utils/email');

const startPriceTracker = () => {
    // Run every day at midnight: '0 0 * * *'
    // For testing purposes, let's run every hour: '0 * * * *'
    cron.schedule('0 * * * *', async () => {
        console.log('Running Price Tracker...');
        try {
            const products = await Product.find();

            for (const product of products) {
                const scrapedData = await scrapePrice(product.url);
                if (scrapedData && scrapedData.price) {
                    const currentPrice = scrapedData.price;

                    // Add to history
                    product.priceHistory.push({
                        price: currentPrice,
                        date: Date.now()
                    });

                    // Check for drop
                    if (currentPrice < product.currentPrice) {
                        // Price dropped!
                        // Get user email
                        const user = await User.findById(product.user);
                        if (user) {
                            const subject = `Price Drop Validation for ${product.name}`;
                            const text = `The price for ${product.name} has dropped to ${currentPrice}. Check it out here: ${product.url}`;
                            await sendEmail(user.email, subject, text);
                        }
                    }

                    // Check target price
                    if (product.targetPrice && currentPrice <= product.targetPrice) {
                        // Target met!
                        const user = await User.findById(product.user);
                        if (user) {
                            const subject = `Target Price Reached for ${product.name}`;
                            const text = `The price for ${product.name} is now ${currentPrice}, which matches or is lower than your target price of ${product.targetPrice}. Link: ${product.url}`;
                            await sendEmail(user.email, subject, text);
                        }
                    }

                    product.currentPrice = currentPrice;
                    await product.save();
                }
            }
            console.log('Price Tracker Finished.');
        } catch (err) {
            console.error('Price Tracker Error:', err);
        }
    });
};

module.exports = startPriceTracker;
