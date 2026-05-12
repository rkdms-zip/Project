let currentPolicies = [];

const policyList = document.getElementById("policyList");
const sortSelect = document.getElementById("sortSelect");
const policyCount = document.getElementById("policyCount");

// 정책 카드 렌더링
function renderPolicies(data) {
  policyList.innerHTML = "";

  if (policyCount) {
    policyCount.textContent = `${data.length}개`;
  }

  if (data.length === 0) {
    policyList.innerHTML = "<p>추천 정책이 없습니다.</p>";
    return;
  }

  data.forEach((policy) => {
    const card = document.createElement("article");
    card.className = "policy-card";
    card.style.cursor = "pointer";

    // 상세정보 이동
    card.addEventListener("click", () => {
      window.location.href = `상세정보.html?id=${policy.id}`;
    });

    card.innerHTML = `
  <button class="bookmark-btn" type="button">
    <img src="img/하트2.png" class="bookmark-icon" alt="북마크">
  </button>

  <div class="policy-content">
    <div class="policy-top">
      <span class="category">${policy.category || "정책"}</span>
      <span class="deadline">${policy.deadlineText || "상시"}</span>
    </div>

    <h3>${policy.title || "정책명 없음"}</h3>

    <p>${policy.description || "정책 설명이 없습니다."}</p>

    <div class="tag-row">
      <span>${policy.region || "지역 정보 없음"}</span>
      <span>${policy.category || "정책"}</span>
      <span>추천</span>
    </div>
  </div>

  <div class="score-box">
    <div class="score">${policy.score || 0}점</div>
  </div>
`;

    const bookmarkBtn = card.querySelector(".bookmark-btn");
    const bookmarkIcon = card.querySelector(".bookmark-icon");

    let isBookmarked = false;

    bookmarkBtn.addEventListener("click", async (event) => {
  event.stopPropagation();

  const loginUser = JSON.parse(localStorage.getItem("loginUser"));

  if (!loginUser) {
    alert("로그인 후 이용해주세요.");
    window.location.href = "로그인.html";
    return;
  }

  isBookmarked = !isBookmarked;

  if (isBookmarked) {
    bookmarkIcon.src = "img/하트.png";

    await fetch("http://localhost:3000/api/bookmark", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        users_id: loginUser.id,
        policy_id: policy.id,
      }),
    });
  } else {
    bookmarkIcon.src = "img/하트2.png";

    await fetch("http://localhost:3000/api/bookmark", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        users_id: loginUser.id,
        policy_id: policy.id,
      }),
    });
  }
});

    policyList.appendChild(card);
  });
}

// 추천 정책 저장
async function saveRecommendations(recommendations) {
  const loginUser = JSON.parse(localStorage.getItem("loginUser"));

  if (!loginUser) return;

  try {
    const response = await fetch("http://localhost:3000/api/recommendations/save", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        users_id: loginUser.id,
        recommendations: recommendations
      })
    });

    const result = await response.json();

    if (!response.ok) {
      console.error("추천 정책 저장 실패:", result);
      return;
    }

    console.log("추천 정책 저장 성공:", result);

  } catch (error) {
    console.error("추천 정책 저장 연결 오류:", error);
  }
}

// 정렬
function handleSort() {
  const type = sortSelect.value;

  currentPolicies.sort((a, b) => {
    if (type === "score") {
      return (b.score || 0) - (a.score || 0);
    }

    if (type === "name") {
      return (a.title || "").localeCompare(b.title || "", "ko");
    }

    if (type === "deadline") {
      const dateA = a.end_date ? new Date(a.end_date) : new Date("9999-12-31");
      const dateB = b.end_date ? new Date(b.end_date) : new Date("9999-12-31");

      return dateA - dateB;
    }

    return 0;
  });

  renderPolicies(currentPolicies);
}

// DB에서 추천 정책 가져오기
async function loadRecommendedPolicies() {
  const loginUser = JSON.parse(localStorage.getItem("loginUser"));

  if (!loginUser) {
    alert("로그인 후 이용해주세요.");
    window.location.href = "로그인.html";
    return;
  }

  try {
    const response = await fetch(`http://localhost:3000/api/recommendations/${loginUser.id}`);
    const result = await response.json();

    if (!response.ok) {
      alert("추천 정책 조회 실패: " + result.error);
      return;
    }

    currentPolicies = result;

    // 화면 출력
    handleSort();

    // DB 저장
    await saveRecommendations(result);

  } catch (error) {
    console.error("추천 정책 연결 오류:", error);
    alert("서버 연결 실패");
  }
}

if (sortSelect) {
  sortSelect.addEventListener("change", handleSort);
}

loadRecommendedPolicies();

function logout() {
  localStorage.removeItem("loginUser");

  alert("로그아웃 되었습니다.");

  window.location.href = "메인화면.html";
}