const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// 대화 순서를 기억하기 위한 변수 (서버를 재시작하면 초기화됩니다)
let step = 0;

app.post('/chat', (req, res) => {
    const userMessage = req.body.message;
    let botReply = "";

    if (step === 0) {
        // 첫 번째 질문에 대한 답변
        botReply = "청년 주거 정책에 대해 궁금하시군요! 현재 서울시와 정부에서 지원하는 주거 정책은 크게 '임대주택 지원', '전세자금 대출', '월세 지원' 세 가지가 있어요. 더 자세한 진행 중인 정책을 알려드릴까요?";
        step = 1;
    } else if (step === 1) {
        // 두 번째 질문에 대한 답변
        botReply = "현재 진행 중인 핵심 주거 정책은 다음과 같아요! <br><br>1. <b>청년월세 특별지원</b> (월 최대 20만원)<br>2. <b>행복주택 입주자 모집</b> (주변 시세 60~80% 수준)<br>3. <b>버팀목 전세자금 대출</b> (저금리 대출)<br><br>더 궁금한 세부 사항이 있나요?";
        step = 2;
    } else {
        // 그 이후 답변
        botReply = "더 상세한 내용은 '청온' 정책 검색 페이지에서 확인하실 수 있습니다! 다른 도움이 필요하시면 말씀해 주세요.";
    }

    // 실제 챗봇 느낌을 주기 위해 0.8초 뒤에 응답
    setTimeout(() => {
        res.json({ reply: botReply });
    }, 800);
});

app.listen(3000, () => console.log("시나리오 챗봇 서버 가동 중! (http://localhost:3000)"));