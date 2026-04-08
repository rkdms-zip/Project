let selectedGender = "";

// 성별 선택
function selectGender(el) {
    document.querySelectorAll('.gender-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    el.classList.add('active');
    selectedGender = el.dataset.value;
}

// 연령 슬라이더 (텍스트 + 말풍선)
function updateAge(value) {
    const slider = document.getElementById("ageSlider");
    const bubble = document.getElementById("ageBubble");
    const text = document.getElementById("ageValue");

    // 위 텍스트
    text.innerText = value + "세";

    // 말풍선 숫자
    bubble.innerText = value;

    // 위치 이동
    const percent = (value - slider.min) / (slider.max - slider.min);
    bubble.style.left = `calc(${percent * 100}% )`;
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
        weak: document.getElementById("weak").value,
        military: document.getElementById("military").value
    };

    console.log(data);

    // 저장
    localStorage.setItem("userData", JSON.stringify(data));

    // 이동
    window.location.href = "result.html";

    // 페이지 로드 시 초기값 맞추기
    window.onload = function() {
        updateAge(document.getElementById("ageSlider").value);
    };
}