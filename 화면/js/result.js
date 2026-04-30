// 🔥 테스트용 정책 데이터 (나중에 DB로 교체)
const policies = [
  {
    id: 1,
    title: "서울시 청년 월세 지원",
    description: "청년의 주거비 부담 완화를 위해 월세 일부를 지원하는 정책입니다.",
    score: 88,
    category: "주거",
    region: "서울",
    deadlineText: "D-5",
    reason: "연령, 지역, 소득 조건이 모두 일치함"
  },
  {
    id: 2,
    title: "청년 전세보증금 반환보증 지원",
    description: "전세보증금 반환보증 가입 시 보증료 일부를 지원합니다.",
    score: 82,
    category: "주거",
    region: "경기",
    deadlineText: "D-12",
    reason: "주거 정책 조건과 사용자 조건이 높게 일치함"
  },
  {
    id: 3,
    title: "청년 내일채움공제",
    description: "중소기업 취업 청년이 목돈을 마련할 수 있도록 지원하는 제도입니다.",
    score: 91,
    category: "일자리",
    region: "전국",
    deadlineText: "상시",
    reason: "재직 상태 조건과 높은 일치도"
  },
  {
    id: 4,
    title: "청년 주택구입 대출이자 지원",
    description: "주택 구입 시 발생하는 대출 이자의 일부를 지원합니다.",
    score: 76,
    category: "주거",
    region: "서울",
    deadlineText: "D-20",
    reason: "소득 및 주거 조건 부분 일치"
  }
];

let currentPolicies = [...policies];

const policyList = document.getElementById("policyList");
const sortSelect = document.getElementById("sortSelect");
const policyCount = document.getElementById("policyCount");

// 🔥 카드 렌더링
function renderPolicies(data) {
  policyList.innerHTML = "";

  // 정책 개수 표시
  if (policyCount) {
    policyCount.textContent = `${data.length}개`;
  }

  if (data.length === 0) {
    policyList.innerHTML = "<p>정책이 없습니다.</p>";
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

        <p>${policy.description}</p>

        <div class="tag-row">
          <span>${policy.region}</span>
          <span>${policy.category}</span>
          <span>추천</span>
        </div>

        <div class="reason">
          추천 이유: ${policy.reason}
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

// 🔥 정렬
function handleSort() {
  const type = sortSelect.value;

  currentPolicies.sort((a, b) => {
    if (type === "score") return b.score - a.score;
    if (type === "name") return a.title.localeCompare(b.title, "ko");
    return 0;
  });

  renderPolicies(currentPolicies);
}

// 이벤트 연결
if (sortSelect) {
  sortSelect.addEventListener("change", handleSort);
}

// 최초 실행
handleSort();