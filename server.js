const express = require('express');
const fetch = require('node-fetch');
const app = express();
const PORT = process.env.PORT || 3000;

const TELEGRAM_TOKEN = process.env.TELEGRAM_TOKEN;
const CHAT_ID = process.env.CHAT_ID;

app.use(express.json());
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'POST');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    next();
});

app.get('/', (req, res) => res.send('Бот-сервер работает!'));

app.post('/send-order', async (req, res) => {
    try {
        const { name, phone, details, model, price, service } = req.body;
        if (!name || !phone) return res.status(400).json({ error: 'Имя и телефон обязательны' });

        const message = `
🔔 НОВАЯ ЗАЯВКА НА АРЕНДУ ЭКСКАВАТОРА

📋 Детали:
• Модель: ${model || 'не указана'}
• Услуга: ${service || 'не указана'}
• Цена: ${price || 'не указана'} ₽/смена
• Имя: ${name}
• Телефон: ${phone}
• Дополнительно: ${details || 'не указано'}
• Дата: ${new Date().toLocaleString('ru-RU')}
        `;

        const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chat_id: CHAT_ID, text: message })
        });

        const data = await response.json();
        res.json(data.ok ? { success: true } : { error: 'Telegram error' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

app.listen(PORT, () => console.log(`Сервер запущен на порту ${PORT}`));