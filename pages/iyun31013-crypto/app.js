
// 영화 수상작 검색 기능

const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const movieResult = document.getElementById("movieResult");
const awardResult = document.getElementById("awardResult");
const resultCount = document.getElementById("resultCount");

let currentMovies = [];

// 영화별 수상 정보
// 등록된 영화에 한해 수상 정보를 표시합니다.
const awardData = {
    496243: {
        awards: [
            {
                name: "아카데미 시상식",
                year: "2020년",
                result: "작품상, 감독상, 각본상, 국제장편영화상 수상"
            },
            {
                name: "칸 영화제",
                year: "2019년",
                result: "황금종려상 수상"
            }
        ]
    },

    313369: {
        awards: [
            {
                name: "아카데미 시상식",
                year: "2017년",
                result: "감독상, 여우주연상 등 6개 부문 수상"
            },
            {
                name: "골든글로브",
                year: "2017년",
                result: "뮤지컬·코미디 작품상 등 7개 부문 수상"
            }
        ]
    },

    872585: {
        awards: [
            {
                name: "아카데미 시상식",
                year: "2024년",
                result: "작품상, 감독상, 남우주연상 등 7개 부문 수상"
            }
        ]
    },

    597: {
        awards: [
            {
                name: "아카데미 시상식",
                year: "1998년",
                result: "작품상, 감독상 등 11개 부문 수상"
            }
        ]
    },

    545611: {
        awards: [
            {
                name: "아카데미 시상식",
                year: "2023년",
                result: "작품상, 감독상, 여우주연상 등 7개 부문 수상"
            }
        ]
    }
};

// 영화 검색
async function searchMovie() {
    const keyword = searchInput.value.trim();

    if (!keyword) {
        alert("영화 제목을 입력해 주세요.");
        searchInput.focus();
        return;
    }

    searchBtn.disabled = true;
    searchBtn.textContent = "검색 중";

    resultCount.textContent = "";
    movieResult.innerHTML =
        '<p class="message">영화를 검색하고 있습니다...</p>';
    awardResult.innerHTML = "";

    try {
        if (!getKey("TMDB_KEY")) {
            throw new Error("TMDB API 키를 확인해 주세요.");
        }

        const url = tmdbUrl("search/movie", {
            query: keyword,
            page: 1,
            include_adult: false
        });

        const data = await fetchJSON(url);

        if (!data.results || data.results.length === 0) {
            currentMovies = [];
            resultCount.textContent = "검색 결과가 없습니다.";
            movieResult.innerHTML =
                '<p class="message">다른 영화 제목으로 검색해 보세요.</p>';
            return;
        }

        currentMovies = data.results.slice(0, 10);

        resultCount.textContent =
            "검색 결과 " + currentMovies.length + "편";

        showMovies(currentMovies);

    } catch (error) {
        currentMovies = [];
        resultCount.textContent = "";
        movieResult.innerHTML =
            '<p class="message">' +
            escapeHTML(error.message) +
            '</p>';
    } finally {
        searchBtn.disabled = false;
        searchBtn.textContent = "검색";
    }
}

// 검색 결과 여러 편 표시
function showMovies(movies) {
    movieResult.innerHTML = movies.map(function(movie) {
        const title = escapeHTML(movie.title || "제목 정보 없음");
        const date = escapeHTML(movie.release_date || "정보 없음");
        const rating = Number(movie.vote_average || 0).toFixed(1);

        const poster = movie.poster_path
            ? `<img class="movie-poster"
                    src="${posterUrl(movie.poster_path, "w342")}"
                    alt="${title} 포스터">`
            : '<div class="poster-fallback">포스터 없음</div>';

        return `
            <article class="movie-card">
                ${poster}

                <div class="movie-info">
                    <h2>${title}</h2>
                    <p>개봉일: ${date}</p>
                    <span class="movie-rating">평점 ${rating}</span>

                    <button
                        type="button"
                        class="award-view-btn"
                        data-movie-id="${Number(movie.id)}"
                    >
                        수상 정보 보기
                    </button>
                </div>
            </article>
        `;
    }).join("");
}

// 선택한 영화의 수상 정보 표시
function showAwards(movieId) {
    const movie = currentMovies.find(function(item) {
        return Number(item.id) === Number(movieId);
    });

    if (!movie) {
        return;
    }

    const movieAwards = awardData[movieId];

    let html = `
        <h2 class="award-title">
            ${escapeHTML(movie.title)} 수상 내역
        </h2>
    `;

    if (!movieAwards) {
        html += `
            <div class="message">
                이 영화는 아직 수상 정보가 등록되어 있지 않습니다.
            </div>
        `;

        awardResult.innerHTML = html;
        return;
    }

    movieAwards.awards.forEach(function(award) {
        html += `
            <article class="award-card">
                <h3>${escapeHTML(award.name)}</h3>
                <p>수상 연도: ${escapeHTML(award.year)}</p>
                <p>${escapeHTML(award.result)}</p>
            </article>
        `;
    });

    awardResult.innerHTML = html;

    awardResult.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// 영화 카드의 수상 정보 버튼 클릭
movieResult.addEventListener("click", function(event) {
    const button = event.target.closest(".award-view-btn");

    if (!button) {
        return;
    }

    showAwards(button.dataset.movieId);
});

// 검색 버튼 클릭
searchBtn.addEventListener("click", searchMovie);

// Enter 키 검색
searchInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        searchMovie();
    }
});
