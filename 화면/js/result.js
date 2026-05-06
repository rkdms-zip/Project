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

  data.forEach(policy => {
    const card = document.createElement("article");
    card.className = "policy-card";

    card.innerHTML = `
      <div class="policy-content">
        <div class="policy-top">
          <span class="category">${policy.category}</span>
          <span class="deadline">${policy.deadlineText}</span>
        </div>

        <h3>${policy.title}</h3>

        <p>${policy.description || "정책 설명이 없습니다."}</p>

        <div class="tag-row">
          <span>${policy.region}</span>
          <span>${policy.category}</span>
          <span>추천</span>
        </div>

        <div class="reason">
          ${policy.reason}
        </div>
      </div>

      <div class="score-box">
        <div class="score">${policy.score}%</div>
        <button>상세보기</button>
      </div>
    `;

    policyList.appendChild(card);
  });
}

// 정렬
function handleSort() {
  const type = sortSelect.value;

  currentPolicies.sort((a, b) => {
    if (type === "score") return b.score - a.score;
    if (type === "name") return a.title.localeCompare(b.title, "ko");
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
    handleSort();

  } catch (error) {
    console.error("추천 정책 연결 오류:", error);
    alert("서버 연결 실패");
  }
}

if (sortSelect) {
  sortSelect.addEventListener("change", handleSort);
}

loadRecommendedPolicies();