const axios = require('axios');
axios.get('https://www.exclusiveshopperu.com/wp-content/uploads/Nike-Ja-3-Swarovski-1.jpg.webp', {
  responseType: 'arraybuffer',
  headers: {
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'
  }
}).then(res => {
  console.log('Status:', res.status, 'Size:', res.data.length);
}).catch(err => console.error(err.message));
