const express = require('express');
const multer = require('multer');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');
const sessions = {};

const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: function (req, file, cb) {
    cb(null, Date.now() + '.jpg');
  }
});
const upload = multer({ storage: storage });

app.use('/uploads', express.static('uploads'));

app.get('/upload', function (req, res) {
  const session = req.query.session || '';
  const html = [
    '<!DOCTYPE html><html><head>',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>HW Gallery</title>',
    '<style>',
    'body{background:#09090B;color:#fff;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;}',
    '.card{background:#141418;padding:24px;border-radius:20px;text-align:center;width:85%;max-width:340px;}',
    'h2{margin-top:0;color:#FF3B5C;}',
    'input{margin:20px 0;color:#ccc;width:100%;}',
    'button{background:#7B2CBF;color:#fff;border:none;padding:14px;border-radius:14px;font-size:16px;font-weight:bold;width:100%;}',
    '</style></head><body><div class="card">',
    '<h2>HW Gallery</h2>',
    '<p>Session: <b>' + session + '</b></p>',
    '<form action="/send?session=' + session + '" method="post" enctype="multipart/form-data">',
    '<input type="file" name="photo" accept="image/*" required />',
    '<button type="submit">Send to Watch</button>',
    '</form></div></body></html>'
  ].join('');
  res.send(html);
});

app.post('/send', upload.single('photo'), function (req, res) {
  const session = req.query.session;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  if (session && req.file) {
    sessions[session] = 'https://' + host + '/uploads/' + req.file.filename;
    res.send('<h2 style="font-family:sans-serif;text-align:center;margin-top:40px;color:#30D158;">Done! Photo sent to watch.</h2>');
  } else {
    res.status(400).send('Upload error');
  }
});

app.get('/check', function (req, res) {
  const session = req.query.session;
  if (sessions[session]) {
    const url = sessions[session];
    delete sessions[session];
    res.json({ imageUrl: url });
  } else {
    res.json({ imageUrl: null });
  }
});

app.listen(PORT, function () {
  console.log('Server running on port ' + PORT);
});
