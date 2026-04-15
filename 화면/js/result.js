const policies = [
    {
        id: 1,
        title: "서울시 청년 월세 지원",
        description: "청년의 주거비 부담 완화를 위해 월세 일부를 최대 20만원까지 지원하는 정책입니다.",
        score: 88,
        icon: "🏠",
        category: "주거",
        color: "#4f46e5"
    },
    {
        id: 2,
        title: "예술인 산재 보험 지원",
        description: "예술 활동 중 발생할 수 있는 사고와 위험에 대비하여 보험료의 일부를 국가가 지원합니다.",
        score: 66,
        icon: "🎨",
        category: "복지",
        color: "#10b981"
    },
    {
        id: 3,
        title: "청년 내일 채움 공제",
        description: "중소기업 취업 청년이 목돈을 마련할 수 있도록 정부와 기업이 함께 적립해주는 제도입니다.",
        score: 94,
        icon: "💰",
        category: "일자리",
        color: "#f59e0b"
    }
];

let currentPolicies = [...policies];
const policyList = document.getElementById("policyList");
const sortSelect = document.getElementById("sortSelect");

function renderPolicies(data) {
    policyList.innerHTML = data.length ? "" : '<div class="empty-message">검색 결과가 없습니다.</div>';

    data.forEach(policy => {
        const degree = (policy.score / 100) * 360;
        const card = document.createElement("div");
        card.className = "policy-card";

        card.innerHTML = `
            <div class="card-left">
                <div class="icon-box">${policy.icon}</div>
                <div class="text-area">
                    <h3 class="policy-title">${policy.title}</h3>
                    <p class="policy-desc">${policy.description}</p>
                    <div class="policy-meta">
                        <span class="badge">${policy.category}</span>
                        <span style="font-size: 13px; color: #94a3b8;">Matching Success</span>
                    </div>
                </div>
            </div>
            <div class="card-right">
                <div class="score-circle" style="background: conic-gradient(${policy.color} ${degree}deg, #f1f5f9 0deg)">
                    <span>${policy.score}%</span>
                </div>
            </div>
        `;
        policyList.appendChild(card);
    });
}

function handleSort() {
    const type = sortSelect.value;
    currentPolicies.sort((a, b) => {
        return type === "score" 
            ? b.score - a.score 
            : a.title.localeCompare(b.title, "ko");
    });
    renderPolicies(currentPolicies);
}

sortSelect.addEventListener("change", handleSort);

// 초기 정렬 및 렌더링
handleSort();