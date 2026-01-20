const jwt = require('jsonwebtoken');

const generateJitsiToken = (user, roomName) => {
    try {
        const privateKey = process.env.JITSI_APP_SECRET.replace(/\\n/g, '\n');

        const payload = {
            iss: "chat",
            sub: process.env.JITSI_APP_ID, 
            aud: "jitsi",
            room: "*",
            exp: Math.floor(Date.now() / 1000) + (60 * 60),
            context: {
                user: {
                    name: user.name,
                    email: user.email,
                    avatar: user.profileImage || "",
                    affiliation: user.role === 'tutor' ? 'owner' : 'member'
                },
                features: {
                    recording: true,
                    "screen-sharing": true
                }
            }
        };
        return jwt.sign(payload, privateKey, { 
            algorithm: 'RS256',
            header: {
                kid: process.env.JITSI_API_KEY_ID, 
                typ: "JWT"
            }
            
        });
    } catch (error) {
        console.error("JWT Signing Error:", error.message);
        throw error;
    }
};

module.exports = generateJitsiToken; 