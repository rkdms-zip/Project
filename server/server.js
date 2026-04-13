const express = require("express");
const mysql = require("mysql2");
const bcrypt = require("bcrypt");
const cors = require("cors");
const axios = require("axios");

const app = express();

app.use(cors());
app.use(express.json());

// =======================
// 📌 DB 연결 (수정 완료)
// =======================
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "manager",
  database: "madang_a", // 🔥 여기 중요
});

db.connect((err) => {
  if (err) {
    console.error("DB 연결 실패:", err);
  } else {
    console.log("DB 연결 성공");
  }
});

// =======================
// 📌 1. 회원가입
// =======================
app.post("/signup", async (req, res) => {
  const { email, password, name } = req.body;

  if (!email || !password || !name) {
    return res.status(400).send("값 부족");
  }

  try {
    const hashed = await bcrypt.hash(password, 10);

    const sql = "INSERT INTO users (email, password, name) VALUES (?, ?, ?)";

    db.query(sql, [email, hashed, name], (err) => {
      if (err) {
        return res.status(400).send("이미 존재하는 이메일");
      }
      res.send("회원가입 완료");
    });

  } catch (err) {
    res.status(500).send("서버 오류");
  }
});

// =======================
// 📌 2. 로그인
// =======================
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  const sql = "SELECT * FROM users WHERE email = ?";

  db.query(sql, [email], async (err, result) => {
    if (err) return res.status(500).send("DB 오류");

    if (result.length === 0) {
      return res.status(400).json({ message: "유저 없음" });
    }

    const user = result[0];

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(400).json({ message: "비밀번호 틀림" });
    }

    res.json({
      message: "로그인 성공",
      user: {
        id: user.users_id,
        email: user.email,
        name: user.name,
      },
    });
  });
});

// =======================
// 📌 3. 정책 조회 (DB)
// =======================
app.get("/api/policy", (req, res) => {
  db.query("SELECT * FROM policy", (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).send("DB 오류");
    }
    res.json(results);
  });
});

// =======================
// 📌 4. 외부 API (기존 유지)
// =======================
app.get("/policies", async (req, res) => {
  try {
    const response = await axios.get(
      "https://www.youthcenter.go.kr/go/ythip/getPlcy",
      {
        params: {
          apiKeyNm: "29b26499-f479-4ff9-ac6a-f3cd799f532c",
          pageNum: 1,
          pageSize: 10,
          rtnType: "json",
        },
      }
    );

    res.json(response.data);

  } catch (err) {
    console.error(err);
    res.status(500).send("외부 API 오류");
  }
});

// =======================
// 📌 서버 실행
// =======================
app.listen(3000, () => {
  console.log("서버 실행: http://localhost:3000");
});