const dotenv = require('dotenv');
dotenv.config();

console.log('GOOGLE_API_KEY from env:', process.env.GOOGLE_API_KEY);
console.log('PORT from env:', process.env.PORT);