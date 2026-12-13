const BASE_URL = "https://api.themoviedb.org/3";
const IMG_BASE = "https://image.tmdb.org/t/p/w342";

const genreButtons = document.getElementById("genreButtons");
const randomBtn = document.getElementById("randomBtn");
const statusEl = document.getElementById("status");
const pickList = document.getElementById("pickList");

const storyBox = document.getElementById("storyBox");
const storyTitle = document.getElementById("storyTitle");
const storyMeta = document.getElementById("storyMeta");
const storyText = document.getElementById("storyText");

let selectedGenre = "";
let currentPicks = [];

function getApiKey() {
  if (typeof TMDB_API_KEY === "string" && TMDB_API_KEY.trim() && !TMDB_API_KEY.includes("여기에_")) {
    return TMDB_API_KEY.trim();
  }
  return "";
}

async function fetchTMDB(path, params = {}) {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error("key.js에 TMDB API 키를 먼저 입력하세요.");
  }
  const url = new URL(`${BASE_URL}${path}`);
  url.searchParams.set("api_key", apiKey);
  url.searchParams.set("language", "ko-KR");
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") {
      url.searchParams.set(k, String(v));
    }
  }
  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new Error(`TMDB 요청 실패 (${res.status})`);
  }
  return res.json();
}

function pickTwoRandom(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, 2);
}

function showStory(movie, cardEl) {
  for (const c of pickList.querySelectorAll(".pick-card")) {
    c.classList.remove("selected");
  }
  if (cardEl) cardEl.classList.add("selected");

  const year = (movie.release_date || "").slice(0, 4) || "개봉일 미정";
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : "평점 없음";
  storyTitle.textContent = movie.title || "제목 없음";
  storyMeta.textContent = `${year} · ★ ${rating}`;
  storyText.textContent = (movie.overview || "").trim() || "등록된 줄거리가 없습니다.";
  storyBox.classList.remove("hidden");
}

function renderPicks(picks) {
  pickList.innerHTML = "";
  storyBox.classList.add("hidden");
  currentPicks = picks;

  if (picks.length === 0) {
    statusEl.textContent = "추천할 영화가 없습니다.";
    return;
  }

  statusEl.textContent = "영화를 클릭하면 간단한 줄거리가 표시됩니다.";

  picks.forEach((m, index) => {
    const card = document.createElement("article");
    card.className = "pick-card";
    card.dataset.index = String(index);

    const poster = m.poster_path
      ? `<img src="${IMG_BASE}${m.poster_path}" alt="${m.title} 포스터">`
      : `<div class="no-poster">${(m.title || "?").slice(0, 1)}</div>`;
    const year = (m.release_date || "").slice(0, 4) || "개봉일 미정";
    const rating = m.vote_average ? m.vote_average.toFixed(1) : "평점 없음";

    card.innerHTML = `
      ${poster}
      <div class="body">
        <h2>${m.title}</h2>
        <p>${year} · ★ ${rating}</p>
      </div>
    `;
    pickList.appendChild(card);
  });
}

async function rollRandomMovies() {
  statusEl.textContent = "추천 영화를 고르는 중입니다...";
  randomBtn.disabled = true;
  pickList.innerHTML = "";
  storyBox.classList.add("hidden");

  try {
    const data = await fetchTMDB("/discover/movie", {
      with_genres: selectedGenre,
      sort_by: "popularity.desc",
      "vote_count.gte": 500
    });
    const results = data.results || [];
    const picks = pickTwoRandom(results);
    renderPicks(picks);
  } catch (err) {
    statusEl.textContent = err.message;
  } finally {
    randomBtn.disabled = false;
  }
}

genreButtons.addEventListener("click", (e) => {
  const btn = e.target.closest(".genre-btn");
  if (!btn) return;
  for (const b of genreButtons.querySelectorAll(".genre-btn")) {
    b.classList.remove("active");
  }
  btn.classList.add("active");
  selectedGenre = btn.dataset.genre;
  rollRandomMovies();
});

randomBtn.addEventListener("click", rollRandomMovies);

pickList.addEventListener("click", (e) => {
  const card = e.target.closest(".pick-card");
  if (!card) return;
  const movie = currentPicks[Number(card.dataset.index)];
  if (movie) {
    showStory(movie, card);
  }
});

rollRandomMovies();