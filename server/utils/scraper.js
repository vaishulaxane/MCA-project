const axios = require('axios');
const cheerio = require('cheerio');

const scrapePrice = async (url) => {
    try {
        const { data } = await axios.get(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        });

        const $ = cheerio.load(data);

        let price = null;
        let name = null;
        let image = null;

        // Example selectors - these would need to be robust for a real generic scraper
        // Implementing for Amazon and Flipkart as common examples

        if (url.includes('amazon')) {
            name = $('#productTitle').text().trim();
            const priceText = $('.a-price-whole').first().text().replace(/[^0-9.]/g, '');
            price = parseFloat(priceText);
            image = $('#landingImage').attr('src');
        } else if (url.includes('flipkart')) {
            name = $('.B_NuCI').text().trim(); // Note: Selectors change often
            const priceText = $('._30jeq3').first().text().replace(/[^0-9.]/g, '');
            price = parseFloat(priceText);
            // Image selector for flipkart varies
            image = $('.CXW8mj img').attr('src');
        } else {
            // Generic fallback logic (very basic)
            name = $('title').text().trim();
            // Try to find something that looks like a price? Hard to do generically without specific heuristics
        }

        return { name, price, image };
    } catch (err) {
        console.error('Scraping Error:', err.message);
        return null;
    }
};

module.exports = scrapePrice;
