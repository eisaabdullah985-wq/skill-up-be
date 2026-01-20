const dotenv = require('dotenv');
dotenv.config();

module.exports = {
    jitsiAppId: process.env.JITSI_APP_ID,
    jitsiAppSecret: process.env.JITSI_APP_SECRET,
    jitsiBaseUrl: "8x8.vc", // Default for Jitsi/8x8 managed service
};