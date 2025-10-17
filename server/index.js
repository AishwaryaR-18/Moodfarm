const express = require('express');
const cors = require('cors');
const fs = require('fs');
const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// GET all moods
app.get('/api/moods', (req, res) => {
  fs.readFile('./moods.json', 'utf8', (err, data) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to read moods file' });
    }
    res.json(JSON.parse(data));
  });
});

// POST a new mood
app.post('/api/moods', (req, res) => {
  const newMood = req.body;

  fs.readFile('./moods.json', 'utf8', (err, data) => {
    if (err) return res.status(500).json({ error: 'Failed to read moods' });

    const moods = JSON.parse(data);
    moods.push(newMood);

    fs.writeFile('./moods.json', JSON.stringify(moods, null, 2), err => {
      if (err) return res.status(500).json({ error: 'Failed to save mood' });

      res.status(201).json(newMood);
    });
  });
});

app.listen(PORT, () => {
  console.log(`MoodFarm server running at http://localhost:${PORT}`);
});

