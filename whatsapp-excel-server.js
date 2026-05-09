const express = require('express');
const axios = require('axios');
const cors = require('cors');
const { ExcelUtils } = require('./excel-utils');

const app = express();
app.use(express.json());
app.use(cors());

// Configuration (replace with your values)
const config = {
  accessToken: process.env.WHATSAPP_ACCESS_TOKEN || 'YOUR_ACCESS_TOKEN',
  phoneNumberId: process.env.WHATSAPP_PHONE_ID || 'YOUR_PHONE_NUMBER_ID',
  businessAccountId: process.env.WHATSAPP_BUSINESS_ID || 'YOUR_BUSINESS_ACCOUNT_ID',
  webhookVerifyToken: process.env.WEBHOOK_TOKEN || 'verify_token_12345'
};

const baseUrl = `https://graph.instagram.com/v18.0`;

// ===== WEBHOOK ENDPOINTS =====

// Verify webhook
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === config.webhookVerifyToken) {
    console.log('✓ Webhook verified');
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

// Receive incoming messages and updates
app.post('/webhook', (req, res) => {
  const body = req.body;

  if (body.object === 'whatsapp_business_account') {
    body.entry.forEach((entry) => {
      const changes = entry.changes[0];
      const value = changes.value;

      if (value.messages) {
        value.messages.forEach((message) => {
          handleIncomingMessage(message, value.contacts);
        });
      }

      if (value.statuses) {
        value.statuses.forEach((status) => {
          handleMessageStatus(status);
        });
      }
    });

    res.send('EVENT_RECEIVED');
  } else {
    res.sendStatus(404);
  }
});

// ===== API ENDPOINTS FOR EXCEL ADD-IN =====

// Get all conversations
app.get('/api/conversations', async (req, res) => {
  try {
    const response = await axios.get(
      `${baseUrl}/${config.phoneNumberId}/conversations`,
      { headers: { Authorization: `Bearer ${config.accessToken}` } }
    );
    res.json(response.data.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get messages from a conversation
app.get('/api/conversations/:conversationId/messages', async (req, res) => {
  try {
    const { conversationId } = req.params;
    const response = await axios.get(
      `${baseUrl}/${conversationId}/messages`,
      { 
        headers: { Authorization: `Bearer ${config.accessToken}` },
        params: { limit: 100, fields: 'id,from,to,timestamp,type,text' }
      }
    );
    res.json(response.data.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get contact list
app.get('/api/contacts', async (req, res) => {
  try {
    const response = await axios.get(
      `${baseUrl}/${config.businessAccountId}/phone_numbers`,
      { headers: { Authorization: `Bearer ${config.accessToken}` } }
    );
    res.json(response.data.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Send message via WhatsApp
app.post('/api/send-message', async (req, res) => {
  try {
    const { to, message } = req.body;
    const response = await axios.post(
      `${baseUrl}/${config.phoneNumberId}/messages`,
      {
        messaging_product: 'whatsapp',
        to: to,
        type: 'text',
        text: { body: message }
      },
      { headers: { Authorization: `Bearer ${config.accessToken}` } }
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Export to Excel
app.post('/api/export-to-excel', async (req, res) => {
  try {
    const { conversationId, fileName } = req.body;
    const messages = await fetchMessages(conversationId);
    const excelFile = await ExcelUtils.createExcel(messages, fileName);
    res.download(excelFile);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== HELPER FUNCTIONS =====

async function fetchMessages(conversationId) {
  try {
    const response = await axios.get(
      `${baseUrl}/${conversationId}/messages`,
      {
        headers: { Authorization: `Bearer ${config.accessToken}` },
        params: { limit: 1000, fields: 'id,from,to,timestamp,type,text' }
      }
    );
    return response.data.data;
  } catch (error) {
    console.error('Error fetching messages:', error);
    return [];
  }
}

function handleIncomingMessage(message, contacts) {
  console.log('📨 New message:', {
    from: message.from,
    type: message.type,
    timestamp: message.timestamp,
    text: message.text?.body || '[Non-text message]'
  });
  // Trigger Excel update here (via WebSocket or polling)
}

function handleMessageStatus(status) {
  console.log('📍 Message status:', {
    id: status.id,
    status: status.status,
    timestamp: status.timestamp
  });
}

// ===== START SERVER =====
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✓ WhatsApp Excel Server running on port ${PORT}`);
  console.log(`📱 Webhook URL: http://localhost:${PORT}/webhook`);
});

module.exports = app;
