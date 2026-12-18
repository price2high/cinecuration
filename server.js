require('dotenv').config();
const express = require('express');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;

app.use(express.static('public'));
app.use(express.json());

// API endpoint to search curated documentaries
app.get('/api/search', async (req, res) => {
  const { topic, type } = req.query;

  if (!topic) {
    return res.status(400).json({ error: 'Topic is required' });
  }

  try {
    // Modify search query based on desired depth
    let refinedQuery = `${topic} documentary`;
    if (type === 'deep-dive') {
      refinedQuery = `${topic} full documentary history analysis`;
    } else if (type === 'crash-course') {
      refinedQuery = `${topic} explained educational overview`;
    }

    const response = await axios.get('https://www.googleapis.com/youtube/v3/search', {
      params: {
        part: 'snippet',
        q: refinedQuery,
        key: YOUTUBE_API_KEY,
        type: 'video',
        videoDuration: 'long', // Fetches videos longer than 20 minutes
        videoEmbeddable: 'true',
        maxResults: 9,
        relevanceLanguage: 'en'
      }
    });

    const videos = response.data.items.map(item => ({
      id: item.id.videoId,
      title: item.snippet.title,
      description: item.snippet.description,
      thumbnail: item.snippet.thumbnails.high ? item.snippet.thumbnails.high.url : item.snippet.thumbnails.default.url,
      channel: item.snippet.channelTitle,
      publishedAt: item.snippet.publishedAt
    }));

    res.json({ results: videos });
  } catch (error) {
    console.error('YouTube API Error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to fetch documentaries.' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
