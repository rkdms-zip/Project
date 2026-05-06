let selectedGender = "";

// 시/군/구 데이터 (예시 데이터)
const subRegionData = {
    "seoul": ["강남구", "강동구", "강북구", "강서구", "관악구", "광진구", "구로구", "금천구", "노원구", "도봉구", "동대문구", "동작구", "마포구", "서대문구", "서초구", "성동구", "성북구", "송파구", "양천구", "영등포구", "용산구", "은평구", "종로구", "중구", "중랑구"],
    "gyeonggi": ["수원시", "고양시", "용인시", "성남시", "부천시", "화성시", "안산시", "남양주시", "안양시", "평택시"],
    "incheon": ["계양구", "미추홀구", "남동구", "동구", "부평구", "서구", "연수구", "중구", "강화군", "옹진군"]
};

// 1) 시/도 선택 시 시/군/구 업데이트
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

// 2) 진행 상태 업데이트 함수
function checkProgress() {
    let score = 0;

    // 1. 연령 (기본값 존재)
    score += 1;

    // 2. 성별
    if (selectedGender) score += 1;

    // 3. 거주지 (시/군/구까지 선택해야 점수 인정)
    const subRegion = document.getElementById("subRegion");
    if (subRegion && subRegion.value !== "") score += 1;

    // 4~8. 나머지 셀렉트 박스들
    const selectors = ["job", "family", "weak", "military", "income"];
    selectors.forEach(id => {
        const el = document.getElementById(id);
        if (el && el.value !== "") {
            score += 1;
            el.closest('.card').classList.add('completed');
        }
    });

    const percent = (score / 8) * 100;
    document.getElementById("progressBar").style.width = percent + "%";
    document.getElementById("progressCount").innerText = score;
}

// 3) 성별 선택
function selectGender(el) {
    document.querySelectorAll('.gender-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    el.classList.add('active');
    selectedGender = el.dataset.value;
    el.closest('.card').classList.add('completed');
    checkProgress();
}

// 4) 연령 슬라이더
function updateAge(value) {
    const slider = document.getElementById("ageSlider");
    const bubble = document.getElementById("ageBubble");
    const text = document.getElementById("ageValue");

    text.innerText = value + "세";
    bubble.innerText = value;

    const percent = (value - slider.min) / (slider.max - slider.min);
    bubble.style.left = `calc(${percent * 100}% + (${8 - percent * 16}px))`;
}

// 5) 제출 및 페이지 이동
function submitData() {
    if (!selectedGender) {
        alert("성별을 선택해주세요!");
        return;
    }

    const data = {
        age: document.getElementById("ageSlider").value,
        gender: selectedGender,
        region: document.getElementById("region").options[document.getElementById("region").selectedIndex].text,
        subRegion: document.getElementById("subRegion").value,
        job: document.getElementById("job").value,
        family: document.getElementById("family").value,
        weak: document.getElementById("weak").value,
        military: document.getElementById("military").value,
        income: document.getElementById("income").value
    };

    if (Object.values(data).includes("")) {
        if(!confirm("아직 선택하지 않은 항목이 있습니다. 그대로 진행할까요?")) return;
    }

    localStorage.setItem("userData", JSON.stringify(data));
    window.location.href = "조건매칭.html";
}

window.onload = function() {
    updateAge(document.getElementById("ageSlider").value);
    checkProgress();
};

/* 캘린더 시작*/

document.addEventListener('DOMContentLoaded', function() {
    // 캘린더 뷰 탭 전환 로직
    const tabs = document.querySelectorAll('.view-tabs button');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // 모든 탭에서 'active' 클래스 제거
            tabs.forEach(btn => btn.classList.remove('active'));
            // 클릭된 탭에 'active' 클래스 추가
            tab.classList.add('active');

            const viewMode = tab.textContent;
            if(viewMode === '월간') {
                // 월간 뷰 로직 (현재 기본)
            } else if(viewMode === '주간') {
                // 주간 뷰 처리
            } else if(viewMode === '목록') {
                // 목록 뷰 처리
            }
        });
    });

    // 오늘 버튼 및 이전/다음 버튼 이벤트 예시
    document.querySelector('.btn-today').addEventListener('click', () => {
        alert('오늘 날짜로 이동합니다.');
    });

    document.querySelector('.nav-arrows .arrow-btn:first-child').addEventListener('click', () => {
        alert('이전 달로 이동합니다.');
    });

    document.querySelector('.nav-arrows .arrow-btn:last-child').addEventListener('click', () => {
        alert('다음 달로 이동합니다.');
    });
});
/* 캘린더 끝 */