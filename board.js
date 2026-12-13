let movies = [];
const liked = loadLiked();

async function loadNowPlaying() {
  const board = document.getElementById("board");
  if (!board) return;
  setState(board, "loading", "영화 목록을 불러오는 중입니다.");
  try {
    const data = await fetchJSON(tmdbUrl("movie/now_playing", { region: "KR" }));
    setState(board, "done", "");
    movies = data.results.map(toMovie);
    renderCards(getView());
  } catch (err) {
    setState(board, "error", "목록을 불러오지 못했습니다(" + err.message + ")");
  }
}
loadNowPlaying();

function sortBy(list, key, desc) {
  const sign = desc ? -1 : 1;
  return [...list].sort((a, b) => {
    if (typeof a[key] === "string") {
      return a[key].localeCompare(b[key]) * sign;
    }
    return (a[key] - b[key]) * sign;
  });
}

function getView() {
  const sortEl = document.getElementById("sort");
  const key = sortEl ? sortEl.value : "rating";
  return sortBy(movies, key, key !== "title");
}

function renderCards(list) {
  const board = document.getElementById("board");
  if (!board) return;
  board.innerHTML = "";
  for (const m of list) {
    const card = document.createElement("article");
    card.className = "card";
    card.setAttribute("data-id", m.id);
    if (m.rating >= 8) {
      card.classList.add("hot");
    }
    let poster = `<div class="poster-fallback">${escapeHTML(m.title[0])}</div>`;
    if (m.poster !== null) {
      poster = `<img class="poster" src="${posterUrl(m.poster, "w342")}" alt="${escapeHTML(m.title)} 포스터">`;
    }
    let rating = "평점 없음";
    if (m.rating > 0) {
      rating = m.rating.toFixed(1);
    }
    const likeClass = liked.includes(Number(m.id)) ? "like liked" : "like";
    card.innerHTML = `
      ${poster}
      <span class="badge">${rating}</span>
      <div class="info">
        <h3>${escapeHTML(m.title)}</h3>
        <p class="year">${m.year || "개봉일 미정"}</p>
        <button class="${likeClass}" type="button">♥</button>
      </div>`;
    board.appendChild(card);
  }
  const count = document.getElementById("count");
  const likeCount = document.getElementById("likeCount");
  if (count) count.textContent = list.length + "편";
  if (likeCount) likeCount.textContent = liked.length;
  if (list.length === 0) {
    setState(board, "empty", "조건에 맞는 영화가 없습니다.");
  }
}

const searchInput = document.getElementById("q");
if (searchInput) {
  searchInput.addEventListener("keydown", async (e) => {
    if (e.key !== "Enter") return;
    const keyword = e.target.value.trim();
    const board = document.getElementById("board");
    if (!board) return;
    setState(board, "loading", "영화 목록을 불러오는 중입니다.");
    try {
      const url = keyword
        ? tmdbUrl("search/movie", { query: keyword })
        : tmdbUrl("movie/now_playing", { region: "KR" });
      const data = await fetchJSON(url);
      setState(board, "done", "");
      movies = data.results.map(toMovie);
      renderCards(getView());
    } catch (err) {
      setState(board, "error", "목록을 불러오지 못했습니다(" + err.message + ")");
    }
  });
}

const sortSelect = document.getElementById("sort");
if (sortSelect) {
  sortSelect.addEventListener("change", () => {
    renderCards(getView());
  });
}

const clearLikedBtn = document.getElementById("clearLiked");
if (clearLikedBtn) {
  clearLikedBtn.addEventListener("click", () => {
    liked.splice(0, liked.length);
    saveLiked(liked);
    renderCards(getView());
  });
}

const boardEl = document.getElementById("board");
if (boardEl) {
  boardEl.addEventListener("click", (e) => {
    const card = e.target.closest(".card");
    if (!card) return;
    const id = Number(card.getAttribute("data-id"));
    if (e.target.closest(".like")) {
      const i = liked.indexOf(id);
      if (i === -1) {
        liked.push(id);
      } else {
        liked.splice(i, 1);
      }
      saveLiked(liked);
      renderCards(getView());
      return;
    }
    location.href = `detail.html?id=${id}`;
  });
}