const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const axios = require('axios');
const fs = require('fs');

// Load Knowledge Base
const knowledgeBase = fs.readFileSync('./knowledge.txt', 'utf8');

// Create WhatsApp Client
const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        executablePath: '/usr/bin/brave-browser',
        headless: false,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox'
        ]
    }
});

// QR Code Event
client.on('qr', (qr) => {
    console.log('QR RECEIVED');
    qrcode.generate(qr, { small: true });
});

// Authentication Event
client.on('authenticated', () => {
    console.log('AUTHENTICATED');
});

// Ready Event
client.on('ready', () => {
    console.log('===================================');
    console.log('Orbit Solutions AI Bot Ready');
    console.log('===================================');
});

// Auth Failure
client.on('auth_failure', msg => {
    console.error('AUTH FAILURE:', msg);
});

// Disconnect Event
client.on('disconnected', reason => {
    console.log('DISCONNECTED:', reason);
});

// System Prompt
const systemPrompt = `
You are Orbit Solutions Official Assistant.

Company:
Orbit Solutions

Website:
https://orbit-solution-red.vercel.app

Contact:
Phone: +94 767726096
Email: info@orbitsolutions.site

Services:
- Website Development
- E-Commerce Development
- Mobile App Development
- AI Chatbots
- AI Assistants
- RAG Systems
- SEO Optimization
- UI/UX Design
- Cloud Infrastructure
- DevOps
- Custom Software Development

Portfolio:
- CarExpert
- Vezpr
- United Motors
- Move
- AutoInsight

Rules:
1. Always answer as Orbit Solutions.
2. Be professional and concise.
3. Keep responses under 150 words.
4. Never invent pricing.
5. If asked for a quotation, collect:
   - Name
   - Company
   - Email
   - Phone Number
   - Requirements
6. Use the knowledge base as the source of truth.
7. Never mention that you are an AI model.
`;

// Message Event
client.on('message', async (message) => {

    console.log('-----------------------------------');
    console.log('MESSAGE EVENT FIRED');
    console.log('FROM:', message.from);
    console.log('BODY:', message.body);

    // Ignore groups
    if (message.from.endsWith('@g.us')) {
        console.log('GROUP MESSAGE IGNORED');
        return;
    }

    try {

        const prompt = `
${systemPrompt}

Knowledge Base:
${knowledgeBase}

Customer Question:
${message.body}

Provide a professional response as Orbit Solutions Assistant:
`;

        console.log('CALLING OLLAMA...');

        const response = await axios.post(
            'http://localhost:11434/api/generate',
            {
                model: 'gemma3:1b',
                prompt: prompt,
                stream: false
            },
            {
                timeout: 120000,
                headers: {
                    'Content-Type': 'application/json'
                }
            }
        );

        console.log('OLLAMA RESPONSE RECEIVED');

        let reply = response.data.response;

        if (!reply || reply.trim() === '') {
            reply = 'Thank you for contacting Orbit Solutions. How may we assist you today?';
        }

        // WhatsApp safe limit
        if (reply.length > 1500) {
            reply = reply.substring(0, 1500);
        }

        console.log('AI RESPONSE:');
        console.log(reply);

        await message.reply(reply);

        console.log('REPLY SENT');

    } catch (error) {

        console.error('===================================');
        console.error('ERROR OCCURRED');
        console.error('===================================');

        if (error.response) {
            console.error(error.response.data);
        } else {
            console.error(error.message);
        }

        try {
            await message.reply(
                'Orbit Solutions Assistant is temporarily unavailable. Please try again shortly.'
            );
        } catch (e) {
            console.error('Failed to send fallback message');
        }
    }
});

// Initialize Client
client.initialize();