const loginUser = JSON.parse(localStorage.getItem("loginUser"));

if (!loginUser) {
  alert("로그인 후 이용해주세요.");
  window.location.href = "로그인.html";
}

let recommendedPolicies = [];
let favoritePolicies = [];
let reminderPolicies = [];
let calendarPolicies = [];

document.addEventListener("DOMContentLoaded", () => {
  connectMenuButtons();
  connectLogoutButton();
  loadMyPageData();
});

// 왼쪽 메뉴 버튼 연결
function connectMenuButtons() {
  const buttons = document.querySelectorAll(".menu-btn");

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      buttons.forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");

      changeTab(button.dataset.tab);
    });
  });
}

// 로그아웃 버튼 연결
function connectLogoutButton() {
  const logoutBtn = document.getElementById("logoutBtn");

  if (!logoutBtn) return;

  logoutBtn.addEventListener("click", (event) => {
    event.preventDefault();

    localStorage.removeItem("loginUser");

    alert("로그아웃 되었습니다.");
    window.location.href = "메인화면.html";
  });
}

// 마이페이지 데이터 불러오기
async function loadMyPageData() {
  try {
    const response = await fetch(
      `http://localhost:3000/api/mypage/${loginUser.id}`
    );

    const data = await response.json();

    if (!response.ok) {
      alert(data.message || "마이페이지 데이터를 불러오지 못했습니다.");
      return;
    }

    recommendedPolicies = data;

    // 관심 정책은 나중에 bookmark 테이블 연결 예정
    favoritePolicies = [];

    // 마감 14일 이내 정책만 리마인더에 표시
    reminderPolicies = data.filter((policy) => isDeadlineSoon(policy.end_date));

    // 마감일이 있는 정책만 캘린더에 표시
    calendarPolicies = data.filter((policy) => policy.end_date);

    updateSummary();
    changeTab("recommended");

  } catch (error) {
    console.error("마이페이지 오류:", error);
    alert("서버 연결 실패");
  }
}

// 상단 개수 업데이트
function updateSummary() {
  document.getElementById("recommendedCount").textContent =
    `${recommendedPolicies.length}개`;

  document.getElementById("favoriteCount").textContent =
    `${favoritePolicies.length}개`;

  document.getElementById("reminderCount").textContent =
    `${reminderPolicies.length}개`;

  document.getElementById("calendarCount").textContent =
    `${calendarPolicies.length}개`;
}

// 탭 변경
function changeTab(tabName) {
  const title = document.getElementById("panelTitle");
  const desc = document.getElementById("panelDesc");
  const contentArea = document.getElementById("contentArea");

  contentArea.innerHTML = "";

  if (tabName === "reminder") {
    title.textContent = "리마인더";
    renderPolicyList(reminderPolicies, "마감 임박 정책이 없습니다.");
  }

  if (tabName === "calendar") {
    title.textContent = "캘린더";
    renderCalendar();
  }

  if (tabName === "recommended") {
    title.textContent = "추천 정책";
    renderPolicyList(recommendedPolicies, "추천 정책이 없습니다.");
  }

  if (tabName === "favorite") {
    title.textContent = "관심 정책";
    renderPolicyList(favoritePolicies, "관심 정책이 없습니다.");
  }
}

// 정책 카드 출력
function renderPolicyList(policyList, emptyMessage) {
  const contentArea = document.getElementById("contentArea");

  if (policyList.length === 0) {
    contentArea.innerHTML = `
      <div class="empty-box">
        <h3>${emptyMessage}</h3>
        <p>정책 데이터가 등록되면 이곳에 표시됩니다.</p>
      </div>
    `;
    return;
  }

  policyList.forEach((policy) => {
    const card = document.createElement("article");
    card.className = "policy-card";

    card.innerHTML = `
      <div>
        <h3>${policy.policy_name}</h3>
        <p>${policy.description || "정책 설명이 없습니다."}</p>

        <div class="tag-row">
          <span class="tag">${policy.region || "지역 정보 없음"}</span>
          <span class="tag">${policy.category_main || policy.category || "정책"}</span>
          <span class="tag">${policy.housing_type || "주거"}</span>
        </div>

        <p class="reason">
          추천 이유: ${policy.reason || "조건 기반으로 추천되었습니다."}
        </p>
      </div>

      <div class="card-right">
        <span class="d-day">${getDday(policy.end_date)}</span>
        <strong class="match-score">${policy.match_percent || policy.score || 0}%</strong>
        <button onclick="openPolicy('${policy.apply_url || ""}')">신청 보기</button>
      </div>
    `;

    contentArea.appendChild(card);
  });
}

// 캘린더 출력
function renderCalendar() {
  const contentArea = document.getElementById("contentArea");

  contentArea.innerHTML = `
    <div id="calendar"></div>
  `;

  const calendarEl = document.getElementById("calendar");

  const events = calendarPolicies.map((policy) => {
    return {
      title: policy.policy_name,
      start: policy.end_date,
      extendedProps: {
        apply_url: policy.apply_url,
      },
    };
  });

  const calendar = new FullCalendar.Calendar(calendarEl, {
    initialView: "dayGridMonth",
    locale: "ko",
    height: 600,
    events: events,

    dateClick: function(info) {
    showSchedule(info.dateStr);
  },

  eventClick: function(info) {
    showSchedule(info.event.startStr);
  }

  });

  calendar.render();
}

// D-day 계산
function getDday(endDate) {
  if (!endDate) return "상시";

  const today = new Date();
  const end = new Date(endDate);

  today.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);

  const diff = end - today;
  const day = Math.ceil(diff / (1000 * 60 * 60 * 24));

  if (day < 0) return "마감";
  if (day === 0) return "D-DAY";

  return `D-${day}`;
}

// 마감 임박 여부 확인
function isDeadlineSoon(endDate) {
  if (!endDate) return false;

  const today = new Date();
  const end = new Date(endDate);

  today.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);

  const diff = end - today;
  const day = Math.ceil(diff / (1000 * 60 * 60 * 24));

  return day >= 0 && day <= 14;
}

// 신청 링크 열기
function openPolicy(url) {
  if (!url) {
    alert("신청 링크가 없습니다.");
    return;
  }

  window.open(url, "_blank");
}

function showSchedule(dateStr) {
  const title = document.querySelector(".selected-schedule h3");
  const list = document.getElementById("scheduleList");

  const selected = calendarPolicies.filter(policy => {
    return policy.end_date === dateStr;
  });

  const dateObj = new Date(dateStr);

  title.innerText =
    `${dateObj.getFullYear()}년 ${dateObj.getMonth() + 1}월 ${dateObj.getDate()}일`;

  if (selected.length === 0) {
    list.innerHTML = `
      <p>해당 날짜 일정이 없습니다.</p>
    `;
    return;
  }

  list.innerHTML = selected.map(policy => `
    <div class="schedule-card">
      <div class="schedule-time">
        신청 마감일
      </div>

      <div class="schedule-title">
        ${policy.policy_name}
      </div>

      <a class="schedule-link"
         href="${policy.apply_url}"
         target="_blank">
         신청 페이지 바로가기 →
      </a>
    </div>
  `).join("");
}