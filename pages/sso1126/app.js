
/* 플러스원 전용 사이트 이름 */
const siteName = document.querySelector("#site-header .site-name");

if (siteName) {
  siteName.textContent = "ANIMOTION";
}


// HTML 요소 가져오기
const searchForm = document.getElementById("searchForm");
const keywordInput = document.getElementById("keyword");
const keywordList = document.getElementById("keywordList");

const movieResults = document.getElementById("movieResults");
const likedResults = document.getElementById("likedResults");

const resultTitle = document.getElementById("resultTitle");
const resultCount = document.getElementById("resultCount");

const movieDialog = document.getElementById("movieDialog");
const dialogContent = document.getElementById("dialogContent");
const closeDialog = document.getElementById("closeDialog");


// TMDB 이미지 주소
const IMAGE_URL = "https://image.tmdb.org/t/p/w342";

// 찜 목록
let likedMovies = [];

try {
    likedMovies = JSON.parse(
        localStorage.getItem("plusone-liked") || "[]"
    );

    if (!Array.isArray(likedMovies)) {
        likedMovies = [];
    }
} catch (error) {
    likedMovies = [];
}

// 최근 검색 결과
let currentMovies = [];

// 분위기별 TMDB 장르 ID
// 아니근데 장르 눌러도 같은 장르 나오는거는 그 작품의 키워드가 여러개라 그런거 같은데...
const moodGenres = {
    "몽환적인": 14,
    "판타지": 14,
    "힐링": 10751,
    "따뜻한": 10751,
    "로맨스": 10749,
    "모험": 12,
    "슬픈": 18,
    "코미디": 35,
    "신비로운": 9648,
    "성장": 18
};


// API 영화 검색
async function searchMovies(keyword) {

    const mood = keyword.trim();

    if (!mood) {
        alert("분위기나 장르 키워드를 입력해 주세요.");
        keywordInput.focus();
        return;
    }

    // API 키 확인
    if (typeof getKey !== "function" || !getKey("TMDB_KEY")) {
        showMessage("TMDB API 키를 keys.js에 입력해 주세요.");
        return;
    }

    showMessage("어울리는 애니메이션을 찾고 있어요...");

    movieResults.innerHTML = "";
    resultTitle.textContent = `"${mood}"와 어울리는 영화`;
    resultCount.textContent = "검색 중...";

    try {

        // 입력한 키워드에 해당하는 장르 확인
        const matchedMood = Object.keys(moodGenres).find(
            item => mood.includes(item)
        );

        const genreId = matchedMood
            ? moodGenres[matchedMood]
            : null;

        // 기본적으로 애니메이션 장르 ID 16을 사용
        const genres = genreId
            ? `16,${genreId}`
            : "16";

        // TMDB 영화 검색
        const data = await fetchJSON(
            tmdbUrl("discover/movie", {
                with_genres: genres,
                language: "ko-KR",
                sort_by: "popularity.desc",
                include_adult: "false",
                page: "1"
            })
        );

        // 검색 결과 저장
        currentMovies = (data.results || []).filter(movie =>
            movie.poster_path
        );

        // 결과 출력
        renderMovies(currentMovies, movieResults);

        resultCount.textContent =
            `총 ${currentMovies.length}편의 영화를 찾았어요.`;

        if (currentMovies.length === 0) {
            showMessage("조건에 맞는 영화가 없어요. 다른 키워드를 입력해 보세요.");
        } else {
            clearMessage();
        }

    } catch (error) {

        console.error("영화 검색 오류:", error);

        showMessage(
            "영화를 불러오지 못했어요. API 키와 인터넷 연결을 확인해 주세요."
        );

        resultCount.textContent = "검색에 실패했어요.";

    }
}


// 영화 카드 출력
function renderMovies(movies, target) {

    target.innerHTML = "";

    if (!movies || movies.length === 0) {
        target.innerHTML =
            '<p class="empty-message">표시할 영화가 없습니다.</p>';
        return;
    }

    movies.forEach(movie => {

        const isLiked = likedMovies.some(
            item => item.id === movie.id
        );

        const year = movie.release_date
            ? movie.release_date.slice(0, 4)
            : "개봉일 미정";

        const card = document.createElement("article");

        card.className = "movie-card";

        card.innerHTML = `
      <div class="poster-wrap">

        <img
          class="poster"
          src="${IMAGE_URL}${movie.poster_path}"
          alt="${escapeHTML(movie.title)} 포스터"
          loading="lazy"
        >

        <button
          type="button"
          class="like-btn ${isLiked ? "active" : ""}"
          data-id="${movie.id}"
          aria-label="찜하기"
        >
          ${isLiked ? "♥" : "♡"}
        </button>

      </div>

      <div class="movie-info">

        <h3 class="movie-title">
          ${escapeHTML(movie.title)}
        </h3>

        <p class="movie-meta">
          ${year} · ★ ${Number(movie.vote_average || 0).toFixed(1)}
        </p>

        <button
          type="button"
          class="detail-btn"
          data-id="${movie.id}"
        >
          자세히 보기
        </button>

      </div>
    `;

        target.appendChild(card);

    });

}


// 찜 목록 저장
function saveLikedMovies() {

    localStorage.setItem(
        "plusone-liked",
        JSON.stringify(likedMovies)
    );

}


// 찜 버튼 기능
document.addEventListener("click", function (event) {

    const likeButton = event.target.closest(".like-btn");

    if (likeButton) {

        const id = Number(likeButton.dataset.id);

        const movie = currentMovies.find(
            item => item.id === id
        ) || likedMovies.find(
            item => item.id === id
        );

        if (!movie) return;

        const index = likedMovies.findIndex(
            item => item.id === id
        );

        if (index >= 0) {

            likedMovies.splice(index, 1);

        } else {

            likedMovies.push(movie);

        }

        saveLikedMovies();

        renderMovies(currentMovies, movieResults);
        renderMovies(likedMovies, likedResults);

        return;

    }

    // 상세 보기 버튼
    const detailButton = event.target.closest(".detail-btn");

    if (detailButton) {

        const id = Number(detailButton.dataset.id);

        const movie = currentMovies.find(
            item => item.id === id
        ) || likedMovies.find(
            item => item.id === id
        );

        if (movie) {
            showMovieDetail(movie);
        }

    }

});


// 영화 상세 정보
function showMovieDetail(movie) {

    const year = movie.release_date
        ? movie.release_date.slice(0, 4)
        : "개봉일 미정";

    dialogContent.innerHTML = `

    ${movie.poster_path
            ? `<img
            class="dialog-poster"
            src="${IMAGE_URL}${movie.poster_path}"
            alt="${escapeHTML(movie.title)} 포스터"
          >`
            : ""
        }

    <h2 class="dialog-title">
      ${escapeHTML(movie.title)}
    </h2>

    <p class="movie-meta">
      ${year} · ★ ${Number(movie.vote_average || 0).toFixed(1)}
    </p>

    <p class="dialog-overview">
      ${escapeHTML(movie.overview || "줄거리 정보가 없습니다.")}
    </p>

  `;

    movieDialog.showModal();

}


// 키워드 버튼 클릭
keywordList.addEventListener("click", function (event) {

    const button = event.target.closest(".keyword-chip");

    if (!button) return;

    keywordInput.value = button.dataset.keyword;

    document.querySelectorAll(".keyword-chip").forEach(chip => {
        chip.classList.remove("active");
    });

    button.classList.add("active");

    searchMovies(keywordInput.value);

});


// 검색창 제출
searchForm.addEventListener("submit", function (event) {

    event.preventDefault();

    document.querySelectorAll(".keyword-chip").forEach(chip => {
        chip.classList.toggle(
            "active",
            chip.dataset.keyword === keywordInput.value.trim()
        );
    });

    searchMovies(keywordInput.value);

});


// 상세 창 닫기
closeDialog.addEventListener("click", function () {
    movieDialog.close();
});

movieDialog.addEventListener("click", function (event) {

    if (event.target === movieDialog) {
        movieDialog.close();
    }

});


// 안내 문구
function showMessage(message) {

    let status = document.getElementById("status");

    if (!status) {

        status = document.createElement("p");
        status.id = "status";
        status.className = "state-msg";

        movieResults.before(status);

    }

    status.textContent = message;

}

function clearMessage() {

    const status = document.getElementById("status");

    if (status) {
        status.remove();
    }

}


// 첫 화면 찜 목록 표시
renderMovies(likedMovies, likedResults);

