let selectedGender = "";

// 3) 진행 상태 업데이트 함수
function checkProgress() {
    let score = 0;

    // 1. 연령 (기본값이 있으므로 항상 1점)
    score += 1;

    // 2. 성별
    if (selectedGender) score += 1;

    // 3~8. 셀렉트 박스들 (값이 비어있지 않으면 점수 추가)
    const selectors = ["region", "job", "family", "weak", "military", "income"];
    selectors.forEach(id => {
        const el = document.getElementById(id);
        if (el && el.value !== "") {
            score += 1;
            el.closest('.card').classList.add('completed');
        }
    });

    // 애니메이션 적용
    const percent = (score / 8) * 100;
    document.getElementById("progressBar").style.width = percent + "%";
    document.getElementById("progressCount").innerText = score;
}

// 성별 선택
function selectGender(el) {
    document.querySelectorAll('.gender-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    el.classList.add('active');
    selectedGender = el.dataset.value;
    
    checkProgress(); // 상태 업데이트
}

// 연령 슬라이더
function updateAge(value) {
    const slider = document.getElementById("ageSlider");
    const bubble = document.getElementById("ageBubble");
    const text = document.getElementById("ageValue");

    text.innerText = value + "세";
    bubble.innerText = value;

    const percent = (value - slider.min) / (slider.max - slider.min);
    // 슬라이더 엄지 손가락 위치에 맞춰 말풍선 이동
    bubble.style.left = `calc(${percent * 100}% + (${8 - percent * 16}px))`;
}

// 제출
function submitData() {
    if (!selectedGender) {
        alert("성별을 선택해주세요!");
        return;
    }

    const data = {
        age: document.getElementById("ageSlider").value,
        gender: selectedGender,
        region: document.getElementById("region").value,
        job: document.getElementById("job").value,
        family: document.getElementById("family").value,
        weak: document.getElementById("weak").value,
        military: document.getElementById("military").value,
        income: document.getElementById("income").value
    };

    if (Object.values(data).includes("")) {
        if(!confirm("아직 선택하지 않은 항목이 있습니다. 그대로 진행할까요?")) return;
    }

    console.log("제출 데이터:", data);
    localStorage.setItem("userData", JSON.stringify(data));
    window.location.href = "result.html";
}

// 페이지 로드 시 초기화
window.onload = function() {
    updateAge(document.getElementById("ageSlider").value);
    checkProgress();
};