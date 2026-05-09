# WhatsApp Business API + Excel Integration Guide

## 📋 Prerequisites
- WhatsApp Business Account (active)
- Meta Business Account with API access
- Node.js 16+ installed
- Microsoft Excel (2016 or later / Office 365)
- ngrok or similar tunneling service (for webhook)

---

## 🚀 STEP 1: Get WhatsApp Business API Credentials

### 1.1 Create Meta Business Account
1. Go to https://business.facebook.com/
2. Click "Create Account" if needed
3. Complete verification (email, phone)

### 1.2 Create App
1. Go to https://developers.facebook.com/
2. Apps → Create App
3. Choose "Business" as app type
4. Name: "WhatsApp Excel Sync"
5. Complete setup

### 1.3 Add WhatsApp Product
1. In your app, click "Add Product"
2. Search for "WhatsApp"
3. Add "WhatsApp Business API"
4. Complete onboarding

### 1.4 Get Your Credentials
After setup, you'll have:
- **Phone Number ID**: Found in WhatsApp → Phone Numbers
  - Format: 1234567890123456
- **Business Account ID**: Settings → Business Accounts
  - Format: 9876543210123456
- **Access Token**: Dashboard → System User Access Tokens
  - Format: EAAxxxxxxxxxxxxxx...

**IMPORTANT**: Store these securely in a `.env` file!

---

## 🔧 STEP 2: Set Up Webhook for Real-Time Messages

### 2.1 Create Webhook URL (Use ngrok for local testing)
```bash
# Install ngrok: https://ngrok.com/download
ngrok http 3000
# You'll get: Forwarding https://abc123.ngrok.io -> http://localhost:3000
```

### 2.2 Configure Webhook in Meta
1. Go to WhatsApp → Configuration
2. Set **Callback URL**: `https://your-ngrok-url.ngrok.io/webhook`
3. Set **Verify Token**: `verify_token_12345` (can be anything)
4. Click Verify and Save

### 2.3 Subscribe to Events
1. In Configuration, find "Webhook fields"
2. Check: `messages`, `message_status`, `message_template_status_update`
3. Save

---

## 💻 STEP 3: Set Up Backend Server

### 3.1 Install Dependencies
```bash
npm install
```

### 3.2 Create `.env` File
```env
WHATSAPP_ACCESS_TOKEN=EAAxxxxxxxxxxxxxx
WHATSAPP_PHONE_ID=1234567890123456
WHATSAPP_BUSINESS_ID=9876543210123456
WEBHOOK_TOKEN=verify_token_12345
PORT=3000
```

### 3.3 Start Server
```bash
npm start
# Output: ✓ WhatsApp Excel Server running on port 3000
```

---

## 📊 STEP 4: Install Excel Add-in

### 4.1 Upload Manifest to Excel
1. Open Microsoft Excel
2. Go to **Insert** → **Get Add-ins** → **My Add-ins** → **Upload My Add-in**
3. Upload `manifest.xml`
4. Excel will load the add-in

### 4.2 Alternative: Developer Ribbon (for development)
1. File → Options → Trust Center → Trust Center Settings
2. Trusted Add-in Catalogs → Add `manifest.xml` location
3. Add-ins will appear in Developer ribbon

### 4.3 Configure Add-in
1. Open the WhatsApp add-in panel in Excel
2. Enter your **Access Token** and **Phone Number ID**
3. Click "Save Configuration"
4. Conversations will auto-load

---

## 🔄 STEP 5: Start Real-Time Sync

### Option A: Manual Sync
1. Select a conversation from the list
2. Click "📥 Import to Excel"
3. Messages appear as new rows in Excel

### Option B: Auto Sync (Every 5 minutes)
1. In Add-in, change "Sync Mode" to "Auto"
2. Add-in will pull new messages every 5 minutes
3. Excel sheet updates automatically

### Option C: Real-Time Sync (Webhook)
1. Ensure webhook is configured in Meta
2. Change "Sync Mode" to "Real-time"
3. New messages appear in Excel instantly

---

## 📁 API Endpoints Reference

### Get Conversations
```
GET /api/conversations
```

### Get Messages from Conversation
```
GET /api/conversations/:conversationId/messages
```

### Get All Contacts
```
GET /api/contacts
```

### Send Message
```
POST /api/send-message
Body: { "to": "1234567890", "message": "Hello!" }
```

### Export to Excel
```
POST /api/export-to-excel
Body: { "conversationId": "xxx", "fileName": "messages.xlsx" }
```

---

## 🐛 Troubleshooting

### Issue: "Webhook not verifying"
- Check verify token matches in `.env` and Meta dashboard
- Ensure server is running on correct port
- Use ngrok to expose local server

### Issue: "Can't load conversations"
- Verify access token is valid
- Check Phone Number ID is correct
- Ensure WhatsApp Business API is active

### Issue: "Messages not syncing"
- Check webhook events are subscribed
- Verify callback URL is accessible
- Monitor server logs for errors

### Issue: "Excel add-in won't load"
- Ensure manifest.xml is valid XML
- Check SourceLocation in manifest points to correct URL
- Try clearing Excel cache: Delete %appdata%\Microsoft\Excel\XRKExtensions

---

## 🔒 Security Best Practices

1. **Never hardcode tokens**: Always use `.env` files
2. **Regenerate tokens**: Use token rotation in Meta dashboard
3. **Restrict webhook**: Only allow Meta IP ranges
4. **Validate signatures**: Verify webhook requests are from Meta
5. **Encrypt data**: Use HTTPS for all communications
6. **Audit logs**: Monitor all API calls

---

## 📈 Scaling Beyond Excel

Once working locally, you can:
1. Deploy to cloud (Heroku, AWS, Azure)
2. Use database for history (MongoDB, PostgreSQL)
3. Add analytics dashboard
4. Integrate with CRM (Salesforce, HubSpot)
5. Create mobile app

---

## 📞 Need Help?

- Meta Developer Docs: https://developers.facebook.com/docs/whatsapp
- Excel Add-in Docs: https://docs.microsoft.com/en-us/office/dev/add-ins/excel/
- Webhook Documentation: https://developers.facebook.com/docs/whatsapp/cloud-api/webhooks/

Good luck! 🚀
