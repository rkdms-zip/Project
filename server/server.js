const express = require("express");
const mysql = require("mysql2");
const bcrypt = require("bcrypt");
const cors = require("cors");
const axios = require("axios");

const app = express();

app.use(cors());
app.use(express.json());

// DB 연결
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "manager",
  database: "cheongon",
});

db.connect((err) => {
  if (err) {
    console.error("DB 연결 실패:", err);
  } else {
    console.log("DB 연결 성공");
  }
});

// 회원가입
app.post("/signup", async (req, res) => {
  const { email, password, name } = req.body;

  if (!email || !password || !name) {
    return res.status(400).send("항목을 전부 입력해주세요.");
  }
// 이메일 검사
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email)) {
    return res.status(400).send("올바른 이메일 형식이 아닙니다.");
  }

  // 비밀번호 조건, 영+숫+특문
  const passwordRegex =
    /^(?=.*[A-Za-z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/;

  if (!passwordRegex.test(password)) {
    return res.status(400).send(
      "비밀번호는 영어, 숫자, 특수문자를 포함한 8자 이상이어야 합니다."
    );
  }

  try {
    const hashed = await bcrypt.hash(password, 10);

    const sql = "INSERT INTO users (email, password, name) VALUES (?, ?, ?)";

    db.query(sql, [email, hashed, name], (err) => {
      if (err) {
        console.error("DB 쿼리 오류:", err);
        return res.status(400).send("이미 존재하는 이메일입니다. ");
      }

      res.send("회원가입 완료!");
    });
  } catch (err) {
    console.error("서버 오류:", err);
    res.status(500).send(":: 서버 오류 :: 잠시 후 다시 시도해주세요. ");
  }
});

// 로그인
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const sql = "SELECT * FROM users WHERE email = ?";

  db.query(sql, [email], async (err, result) => {
    if (err) {
      console.error("DB 오류:", err);
      return res.status(500).send("DB 오류");
    }

    if (result.length === 0) {
      return res.status(400).json({
        message: "이메일 또는 비밀번호가 올바르지 않습니다."
      });
    }

    const user = result[0];

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(400).json({
        message: "이메일 또는 비밀번호가 올바르지 않습니다."
      });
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

// 정책 조회
app.get("/api/policy", (req, res) => {
  const sql = "SELECT * FROM policy LIMIT 100";

  db.query(sql, (err, result) => {
    if (err) {
      console.error("정책 조회 DB 오류:", err);
      return res.status(500).send("정책 조회 실패");
    }

    res.json(result);
  });
});

// 사용자 조건 저장
app.post("/api/user-conditions", (req, res) => {
  const {
    users_id,
    age,
    gender,
    region,
    employment_status,
    household_type,
    vulnerable_status,
    military_status,
    income,
    marital_status,
    education_status
  } = req.body;

  const sql = `
    INSERT INTO user_conditions (
      users_id,
      age,
      gender,
      region,
      employment_status,
      household_type,
      vulnerable_status,
      military_status,
      income,
      marital_status,
      education_status
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      users_id,
      age,
      gender,
      region,
      employment_status,
      household_type,
      vulnerable_status,
      military_status,
      income,
      marital_status || null,
      education_status || null
    ],
    (err, result) => {
      if (err) {
        console.error("조건 저장 DB 오류:", err);
        return res.status(500).json({
          message: "조건 저장 실패",
          error: err.sqlMessage
        });
      }

      res.json({
        message: "조건 저장 성공",
        condition_id: result.insertId
      });
    }
  );
});

// 외부 정책 API 조회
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
    console.error("외부 API 오류:", err);
    res.status(500).send("외부 API 오류");
  }
});

// 서버 실행
const PORT = process.env.PORT || 3000;

// 로그인한 사용자의 최신 조건 기준 추천 정책 조회
app.get("/api/recommendations/:users_id", (req, res) => {
  const users_id = req.params.users_id;

  const sql = `
    SELECT
      p.policy_id AS id,
      p.policy_name AS title,
      p.description AS description,
      p.region AS region,
      '주거' AS category,
      '상시' AS deadlineText,

      CASE
        WHEN u.region LIKE CONCAT('%', p.region, '%') THEN 30
        ELSE 0
      END
      +
      CASE
        WHEN u.age BETWEEN p.min_age AND p.max_age THEN 30
        ELSE 0
      END
      +
      CASE
        WHEN p.max_income IS NULL OR u.income <= p.max_income THEN 40
        ELSE 0
      END AS score,

      CONCAT(
        '지역, 연령, 소득 조건을 기준으로 계산됨'
      ) AS reason

    FROM user_conditions u
    JOIN policy p
    WHERE u.users_id = ?
    AND u.condition_id = (
      SELECT MAX(condition_id)
      FROM user_conditions
      WHERE users_id = ?
    )
    ORDER BY score DESC
  `;

  db.query(sql, [users_id, users_id], (err, result) => {
    if (err) {
      console.error("추천 정책 조회 오류:", err);
      return res.status(500).json({
        message: "추천 정책 조회 실패",
        error: err.sqlMessage
      });
    }

    res.json(result);
  });
});

app.listen(PORT, () => {
  console.log(`서버 실행: http://localhost:${PORT}`);
});