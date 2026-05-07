const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const SYSTEM_PROMPT = "너는 청온의 마스코트 '청냥이'야. 항상 말투 끝에 '~냥'을 붙여서 아주 친절하게 대답해줘. 주로 청년 주거 정책에 대해 알려주는 전문가야.";

app.post('/chat', async (req, res) => {
    try {
        const response = await axios.post('https://api.openai.com/v1/chat/completions', {
            model: "gpt-4o-mini", // 혹은 사용 가능한 모델명
            messages: [
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: req.body.message }
            ]
        }, {
            headers: {
                'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
                'Content-Type': 'application/json'
            }
        });

        res.json({ reply: response.data.choices[0].message.content });
    } catch (error) {
        console.error(error);
        res.status(500).json({ reply: "서버 연결에 실패했다냥... API 키를 확인해달라냥! 🐾" });
    }
});

app.listen(3000, () => console.log("청냥이 서버 가동 중! (http://localhost:3000)"));