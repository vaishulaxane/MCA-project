import React from 'react';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import moment from 'moment';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
);

const PriceChart = ({ priceHistory }) => {
    // Format data for Chart.js
    const data = {
        labels: priceHistory.map(h => moment(h.date).format('MMM Do')),
        datasets: [
            {
                label: 'Price (INR)',
                data: priceHistory.map(h => h.price),
                fill: false,
                backgroundColor: 'rgb(75, 192, 192)',
                borderColor: 'rgba(75, 192, 192, 0.2)',
            },
        ],
    };

    const options = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top',
            },
            title: {
                display: true,
                text: 'Price Trends',
            },
        },
    };

    return <Line data={data} options={options} />;
};

export default PriceChart;
