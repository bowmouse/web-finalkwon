/* 페이지: 플러스원(pages/kimkisongasd7-droid/index.html)   만든 사람: 김기송(kimkisongasd7-droid)
   맡은 기능: 플러스원 페이지(쓰는 API: 도서관 정보나루 API, 키 이름: LIBRARY_KEY)
   수업 밖 문법: 없음
   생성형 AI 사용 기록: 있음 / 있으면 내 사이트 README.md의 생성형 AI 사용 내역에 */

const result = document.getElementById("result");
const searchInput = document.getElementById("q");
const regionSelect = document.getElementById("region");
const searchBtn = document.getElementById("search-btn");

// 1. 원작 도서 검색 함수
async function loadPlusOne(keyword) {
  const key = getKey("DATA_GO_KR_KEY");
  if (key === "") {
    setState(result, "error", "이 폴더의 keys.js에 DATA_GO_KR_KEY가 없습니다");
    return;
  }

  if (!keyword || keyword.trim() === "") {
    setState(result, "empty", "애니메이션 제목을 입력하고 검색 버튼을 눌러주세요.");
    result.innerHTML = "";
    return;
  }

  setState(result, "loading", "원작 도서를 찾는 중입니다.");

  // encodeURIComponent: 키 안에 특수기호가 섞여 있어도 인터넷 주소 규칙에 맞게 안전한 문자로 변환(인코딩)해줌.
  try {
   const url = "https://data4library.kr/api/srchBooks?authKey=" + encodeURIComponent(key) +         
      "&title=" + encodeURIComponent(keyword.trim()) +
      "&pageNo=1&pageSize=10&format=json";                     

    const data = await fetchJSON(url);              
    const docs = (data.response && data.response.docs) ? data.response.docs : [];  
                                                                                     
    if (docs.length === 0) {
      setState(result, "empty", "찾은 원작 도서 결과가 없습니다.");
      return;
    }

    setState(result, "done", "");

    const html = docs.map(function (b) {
      const book = b.doc;
      const title = escapeHTML(book.bookname || "제목 없음");
      const authors = escapeHTML(book.authors || "저자 미상");
      const publisher = escapeHTML(book.publisher || "출판사 미상");
      const year = escapeHTML(book.publication_year || "");
      const isbn = escapeHTML(book.isbn13 || "");
      const imgUrl = escapeHTML(book.bookImageURL || "");

      const coverHtml = imgUrl                                  
        ? '<img src="' + imgUrl + '" alt="' + title + '">'        
        : '<div class="no-img">표지 없음</div>';                    //ex: 돈의 속성

      const libBtnHtml = isbn
        ? '<button type="button" class="lib-btn" data-isbn="' + isbn + '">소장 도서관 찾기</button>'
        : '<span class="no-isbn">ISBN 정보 없음</span>';

      return (
        '<article class="book-card">' +
          '<div class="book-cover">' + coverHtml + '</div>' +
          '<div class="book-info">' +
            '<h3>' + title + '</h3>' +
            '<p class="meta">' + authors + ' · ' + publisher + (year ? ' (' + year + ')' : '') + '</p>' +
            libBtnHtml +
            '<div class="lib-list" id="lib-' + isbn + '"></div>' +
          '</div>' +
        '</article>'
      );
    }).join("");

    result.innerHTML = '<div class="book-list">' + html + '</div>';
  } catch (err) {
    setState(result, "error", "불러오지 못했습니다(" + err.message + ")");
  }
}

// 2. 선택한 도서의 소장 도서관 조회 함수
async function loadLibraries(isbn, targetBox) {
  const key = getKey("DATA_GO_KR_KEY");
  const region = regionSelect.value;

  targetBox.innerHTML = '<p class="lib-status">선택한 지역의 소장 도서관을 조회하는 중입니다...</p>';

  try {
   const url = "https://data4library.kr/api/libSrchByBook?authKey=" + encodeURIComponent(key) +     
      "&isbn=" + encodeURIComponent(isbn) +
      "&region=" + encodeURIComponent(region) +
      "&pageNo=1&pageSize=5&format=json";

    const data = await fetchJSON(url);
    const libs = (data.response && data.response.libs) ? data.response.libs : [];

    if (libs.length === 0) {
      targetBox.innerHTML = '<p class="lib-status">해당 지역에 이 책을 소장한 도서관이 없습니다.</p>';
      return;
    }

    const libHtml = libs.map(function (l) {
      const lib = l.lib;
      const libName = escapeHTML(lib.libName || "이름 없음");
      const address = escapeHTML(lib.address || "주소 정보 없음");
      const tel = escapeHTML(lib.tel || "");
      const homepage = escapeHTML(lib.homepage || "");

      const linkHtml = homepage
        ? ' <a href="' + homepage + '" target="_blank">홈페이지</a>'  //교재 75page
        : '';

      return (
        '<div class="lib-1">' + 
          '<strong>' + libName + '</strong>' + linkHtml +
          '<span>' + address + (tel ? ' / ' + tel : '') + '</span>' +
        '</div>' 
      );
    }).join("");

    targetBox.innerHTML = libHtml
  } catch (err) {
    targetBox.innerHTML = '<p class="lib-status">도서관 조회 실패: ' + escapeHTML(err.message) + '</p>';
  }
}

// 이벤트 연결
searchBtn.addEventListener("click", function () {
  loadPlusOne(searchInput.value);
});

searchInput.addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    loadPlusOne(searchInput.value);
  }
});

result.addEventListener("click", function (e) {
  if (e.target.classList.contains("lib-btn")) {
    const isbn = e.target.getAttribute("data-isbn");
    const targetBox = document.getElementById("lib-" + isbn);
    if (isbn && targetBox) {
      loadLibraries(isbn, targetBox);
    }
  }
});

// 초기 화면 안내
loadPlusOne("");