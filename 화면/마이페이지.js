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
  connectSortSelect();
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

// 정렬 select 연결
function connectSortSelect() {
  const mypageSort = document.getElementById("mypageSort");

  if (!mypageSort) return;

  mypageSort.addEventListener("change", () => {
    const activeBtn = document.querySelector(".menu-btn.active");

    if (!activeBtn) return;

    changeTab(activeBtn.dataset.tab);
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

    const favoriteResponse = await fetch(
      `http://localhost:3000/api/bookmark/${loginUser.id}`
    );

    favoritePolicies = await favoriteResponse.json();

    reminderPolicies = data.filter((policy) =>
      isDeadlineSoon(policy.end_date)
    );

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
  const contentArea = document.getElementById("contentArea");
  const sortBox = document.querySelector(".mypage-sort");

  contentArea.innerHTML = "";

  if (tabName === "recommended") {
    if (sortBox) sortBox.style.display = "flex";

    renderPolicyList(recommendedPolicies, "추천 정책이 없습니다.", "recommended");
    return;
  }

  if (tabName === "favorite") {
    if (sortBox) sortBox.style.display = "flex";

    renderPolicyList(favoritePolicies, "관심 정책이 없습니다.", "favorite");
    return;
  }

  if (tabName === "reminder") {
    if (sortBox) sortBox.style.display = "flex";

    renderPolicyList(reminderPolicies, "마감 임박 정책이 없습니다.", "reminder");
    return;
  }

  if (tabName === "calendar") {
    if (sortBox) sortBox.style.display = "none";

    renderCalendar();
    return;
  }
}

// 정책 정렬
function sortPolicies(policyList) {
  const mypageSort = document.getElementById("mypageSort");

  if (!mypageSort) return [...policyList];

  const type = mypageSort.value;

  const sortedList = [...policyList];

  sortedList.sort((a, b) => {
    if (type === "score") {
      return (
        parseInt(b.match_percent || b.score || 0) -
        parseInt(a.match_percent || a.score || 0)
      );
    }

    if (type === "name") {
      return (a.policy_name || "").localeCompare(
        b.policy_name || "",
        "ko"
      );
    }

    if (type === "deadline") {
      const dateA = a.end_date
        ? new Date(a.end_date)
        : new Date("9999-12-31");

      const dateB = b.end_date
        ? new Date(b.end_date)
        : new Date("9999-12-31");

      return dateA - dateB;
    }

    return 0;
  });

  return sortedList;
}

// 정책 카드 출력
function renderPolicyList(policyList, emptyMessage, tabName) {
  const contentArea = document.getElementById("contentArea");

  const sortedPolicies = sortPolicies(policyList);

  if (sortedPolicies.length === 0) {
    contentArea.innerHTML = `
      <div class="empty-box">
        <h3>${emptyMessage}</h3>
        <p>정책 데이터가 등록되면 이곳에 표시됩니다.</p>
      </div>
    `;
    return;
  }

  sortedPolicies.forEach((policy) => {
    const card = document.createElement("article");
    card.className = "policy-card";

    card.addEventListener("click", () => {
      goDetail(policy.policy_id);
    });

    card.innerHTML = `
      <div class="policy-content">
        <div class="policy-top">
          <span class="category">
            ${policy.category_main || policy.category || "정책"}
          </span>
          <span class="deadline">
            ${getDday(policy.end_date)}
          </span>
        </div>

        <h3>${policy.policy_name || "정책명 없음"}</h3>

        <p>${policy.description || "정책 설명이 없습니다."}</p>

        <div class="tag-row">
          <span>${policy.region || "지역 정보 없음"}</span>
          <span>${policy.category_main || policy.category || "정책"}</span>
          <span>${policy.housing_type || "주거"}</span>
        </div>
      </div>

      <div class="score-box">
        <div class="score">
          ${parseInt(policy.match_percent || policy.score || 0)}점
        </div>

        ${
          tabName === "favorite"
            ? `
              <button class="delete-btn" onclick="removeBookmark(event, ${policy.bookmark_id})">삭제</button>
            `
            : ""
        }
      </div>
    `;

    contentArea.appendChild(card);
  });
}


// 관심 정책 삭제
async function removeBookmark(event, bookmarkId) {
  // 카드 클릭 이벤트 막기
  event.stopPropagation();

  if (!confirm("관심 정책에서 삭제할까요?")) {
    return;
  }

  try {
    // 북마크 삭제 요청
    const response = await fetch(
      `http://localhost:3000/api/bookmark/${bookmarkId}`,
      {
        method: "DELETE",
      }
    );

    const data = await response.json();

    console.log("삭제 응답:", data);

    if (!response.ok) {
      alert(data.message || "삭제 실패");
      return;
    }

    // 배열에서도 바로 제거
    favoritePolicies = favoritePolicies.filter((policy) => {
      return Number(policy.bookmark_id) !== Number(bookmarkId);
    });

    // 상단 개수 업데이트
    updateSummary();

    // 관심 정책 탭 다시 출력
    changeTab("favorite");

  } catch (error) {
    console.error("관심 정책 삭제 오류:", error);
    alert("서버 연결 실패");
  }
}

// 상세페이지 이동
function goDetail(policyId) {
  window.location.href = `상세정보.html?id=${policyId}`;
}

// 캘린더 출력
function renderCalendar() {
  const contentArea = document.getElementById("contentArea");

  contentArea.innerHTML = `
    <div id="calendar"></div>

    <div id="selectedSchedule" class="selected-schedule">
      <div id="scheduleList"></div>
    </div>
  `;

  const calendarEl = document.getElementById("calendar");

  const events = calendarPolicies.map((policy) => {
    return {
      title: policy.policy_name,
      start: policy.end_date,
      extendedProps: {
        policy_id: policy.policy_id,
        apply_url: policy.apply_url,
      },
    };
  });

  const calendar = new FullCalendar.Calendar(calendarEl, {
    initialView: "dayGridMonth",
    locale: "ko",
    height: 600,
    events: events,

    dateClick: function (info) {
      showSchedule(info.dateStr);
    },

    eventClick: function (info) {
      const policyId = info.event.extendedProps.policy_id;

      window.location.href = `상세정보.html?id=${policyId}`;
    },
  });

  calendar.render();
}

// D-day 계산
function getDday(endDate) {
  if (!endDate) return "상시";

  const today = new Date();
  const end = new Date(endDate);

  if (Number.isNaN(end.getTime())) {
    return "상시";
  }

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

  if (Number.isNaN(end.getTime())) {
    return false;
  }

  today.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);

  const diff = end - today;
  const day = Math.ceil(diff / (1000 * 60 * 60 * 24));

  return day >= 0 && day <= 14;
}

// 선택한 날짜 일정 보여주기
function showSchedule(dateStr) {
  const list = document.getElementById("scheduleList");

  const selected = calendarPolicies.filter((policy) => {
    return policy.end_date === dateStr;
  });

  if (selected.length === 0) {
    list.innerHTML = "";
    return;
  }

  list.innerHTML = selected
    .map(
      (policy) => `
        <div class="schedule-card">
          <h3>${policy.policy_name}</h3>
          <p>${policy.description || "정책 설명이 없습니다."}</p>

          <button class="schedule-link" onclick="goDetail(${policy.policy_id})">
            상세 보기
          </button>
        </div>
      `
    )
    .join("");
}