# 페이지 이름
- 한 줄 소개 : 애니메이션 영화를 본 뒤 원작 도서나 설정집을 찾고 실제 도서관 소장·대출 정보를 한눈에 확인하려는 애니메이션 팬과 독서 모임 참여자를 위한 사이트입니다.
- 만든 사람 : 김기송(kimkisongasd7-droid)

## 쓰는 API
| API 이름 | 제공기관 | 대표 요청 주소(키 자리는 KEY) | 키 이름 | 발급처와 승인 시간 |
|---|---|---|---|---|
| (플러스원 API) | 도서관 정보나루 | http://data4library.kr/api/libSrchByBook?authKey=[발급받은키]&isbn=[ISBN]&region=[지역코드], http://data4library.kr/api/srchBooks?authKey=[발급받은키]&keyword=[검색어]&pageNo=1&pageSize=10| | 플러스원 | 도서관 정보나루, 2026-11-19 |

## 가져가는 법(받는 사람이 할 일)
1. 이 PR의 Files changed를 확인하고 리뷰 코멘트를 남긴 뒤 Merge합니다.
2. 내 config.js의 PAGES에 한 줄을 더합니다:<br>{ id: "만든사람아이디", name: "페이지 이름" },
3. 키는 이 폴더의 keys.js(만든 사람의 키)에 있어 따로 할 일이 없습니다.

## 출처
- (API 제공기관, 이용 조건, 이미지 출처)

- **API 제공기관:** 국립중앙도서관 도서관 정보나루 (`https://www.data4library.kr/`)
- **이용 조건:** 도서관 정보나루 Open API 회원가입 후 발급받은 인증키(`LIBRARY_KEY`)를 사용하며, 공공데이터(비상업적·학습 목적) 이용 규정을 준수함
- **이미지 출처:** 도서관 정보나루 도서 검색 API에서 제공하는 도서 표지 이미지 URL(`bookImageURL`)