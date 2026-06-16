const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 41103;

const DATA_DIR = path.join(__dirname, 'data');
const SECRETS_FILE = path.join(DATA_DIR, 'secrets.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

if (!fs.existsSync(SECRETS_FILE)) {
  fs.writeFileSync(SECRETS_FILE, JSON.stringify([]));
}

app.use(cors());
app.use(express.json());

function readSecrets() {
  const data = fs.readFileSync(SECRETS_FILE, 'utf8');
  return JSON.parse(data);
}

function writeSecrets(secrets) {
  fs.writeFileSync(SECRETS_FILE, JSON.stringify(secrets, null, 2));
}

app.post('/api/secrets', (req, res) => {
  try {
    const { content, isPrivate } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ error: '秘密内容不能为空' });
    }

    const secrets = readSecrets();
    const newSecret = {
      id: uuidv4(),
      content: content.trim(),
      status: '已宽恕',
      isPrivate: !!isPrivate,
      createdAt: new Date().toISOString()
    };

    secrets.push(newSecret);
    writeSecrets(secrets);

    res.json({
      success: true,
      message: '浣犵殑绉樺瘑宸茶瀹芥仌',
      secret: newSecret
    });
  } catch (error) {
    console.error('淇濆瓨绉樺瘑鏃跺嚭閿?', error);
    res.status(500).json({ error: '鏈嶅姟鍣ㄥ唴閮ㄩ敊璇? });
  }
});

app.get('/api/secrets/random', (req, res) => {
  try {
    const secrets = readSecrets();
    const forgivenSecrets = secrets.filter(s => s.status === '已宽恕' && !s.isPrivate);

    if (forgivenSecrets.length === 0) {
      return res.json({
        hasSecret: false,
        message: '杩樻病鏈夎瀹芥仌鐨勭瀵嗭紝鎴愪负绗竴涓垎浜殑浜哄惂'
      });
    }

    const randomIndex = Math.floor(Math.random() * forgivenSecrets.length);
    const randomSecret = forgivenSecrets[randomIndex];

    res.json({
      hasSecret: true,
      secret: {
        id: randomSecret.id,
        content: randomSecret.content,
        status: randomSecret.status
      }
    });
  } catch (error) {
    console.error('鑾峰彇闅忔満绉樺瘑鏃跺嚭閿?', error);
    res.status(500).json({ error: '鏈嶅姟鍣ㄥ唴閮ㄩ敊璇? });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`蹇忔倲瀹ゅ悗绔湇鍔¤繍琛屽湪 http://localhost:${PORT}`);
});

