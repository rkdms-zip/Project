let selectedGender = "";

// 시/군/구 데이터
const subRegionData = {
    "seoul": ["강남구", "강동구", "강북구", "강서구", "관악구", "광진구", "구로구", "금천구", "노원구", "도봉구", "동대문구", "동작구", "마포구", "서대문구", "서초구", "성동구", "성북구", "송파구", "양천구", "영등포구", "용산구", "은평구", "종로구", "중구", "중랑구"],
    "gyeonggi": ["수원시", "고양시", "용인시", "성남시", "부천시", "화성시", "안산시", "남양주시", "안양시", "평택시"],
    "incheon": ["계양구", "미추홀구", "남동구", "동구", "부평구", "서구", "연수구", "중구", "강화군", "옹진군"]
};

// 시/도 선택 시 시/군/구 업데이트
function updateSubRegion() {
    const regionEl = document.getElementById("region");
    const subRegionEl = document.getElementById("subRegion");
    const wrapper = document.getElementById("subRegionWrapper");
    const selectedRegion = regionEl.value;

    subRegionEl.innerHTML = '<option value="" disabled selected>시/군/구 선택</option>';

    if (subRegionData[selectedRegion]) {
        subRegionData[selectedRegion].forEach(city => {
            const opt = document.createElement("option");
            opt.value = city;
            opt.innerText = city;
            subRegionEl.appendChild(opt);
        });

        wrapper.style.display = "block";
    } else {
        wrapper.style.display = "none";
    }

    checkProgress();
}

// 진행 상태 업데이트
function checkProgress() {
    let score = 0;

    score += 1;

    if (selectedGender) score += 1;

    const subRegion = document.getElementById("subRegion");
    if (subRegion && subRegion.value !== "") score += 1;

    const selectors = ["job", "family", "weak", "military", "income"];

    selectors.forEach(id => {
        const el = document.getElementById(id);

        if (el && el.value !== "") {
            score += 1;

            const card = el.closest(".card");
            if (card) {
                card.classList.add("completed");
            }
        }
    });

    const percent = (score / 8) * 100;

    document.getElementById("progressBar").style.width = percent + "%";
    document.getElementById("progressCount").innerText = score;
}

// 성별 선택
function selectGender(el) {
    document.querySelectorAll(".gender-btn").forEach(btn => {
        btn.classList.remove("active");
    });

    el.classList.add("active");
    selectedGender = el.dataset.value;

    const card = el.closest(".card");
    if (card) {
        card.classList.add("completed");
    }

    checkProgress();
}

// 연령 슬라이더
function updateAge(value) {
    const slider = document.getElementById("ageSlider");
    const bubble = document.getElementById("ageBubble");
    const text = document.getElementById("ageValue");

    text.innerText = value + "세";
    bubble.innerText = value;

    const percent = (value - slider.min) / (slider.max - slider.min);
    bubble.style.left = `calc(${percent * 100}% + (${8 - percent * 16}px))`;
}

// 제출 및 DB 저장
async function submitData() {
    const loginUser = JSON.parse(localStorage.getItem("loginUser"));

    if (!loginUser) {
        alert("로그인 후 이용해주세요.");
        window.location.href = "로그인.html";
        return;
    }

    if (!selectedGender) {
        alert("성별을 선택해주세요!");
        return;
    }

    const incomeMap = {
    "1분위 (하위 10%)": 1,
    "2~5분위": 2,
    "6~8분위": 3,
    "9~10분위 (상위 20%)": 4
};

    const data = {
        users_id: loginUser.id,
        age: document.getElementById("ageSlider").value,
        gender: selectedGender,
        region: document.getElementById("region").options[document.getElementById("region").selectedIndex].text,
        employment_status: document.getElementById("job").value,
        household_type: document.getElementById("family").value,
        vulnerable_status: document.getElementById("weak").value,
        military_status: document.getElementById("military").value,
        income: incomeMap[document.getElementById("income").value],
        marital_status: null,
        education_status: null
    };

    if (
        !data.region ||
        !data.employment_status ||
        !data.household_type ||
        !data.vulnerable_status ||
        !data.military_status ||
        !data.income
    ) {
        if (!confirm("아직 선택하지 않은 항목이 있습니다. 그대로 진행할까요?")) return;
    }

    try {
        const response = await fetch("http://localhost:3000/api/user-conditions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        console.log("보낸 데이터:", data);
        console.log("서버 응답:", result);

        if (!response.ok) {
            alert("조건 저장 실패: " + (result.error || result.message));
            return;
        }

        alert("조건 저장 성공");
        window.location.href = "조건매칭.html";

    } catch (error) {
        console.error("연결 오류:", error);
        alert("서버 연결 실패. node server.js 켜져 있는지 확인해줘!");
    }
}

window.onload = function() {
    updateAge(document.getElementById("ageSlider").value);
    checkProgress();
};