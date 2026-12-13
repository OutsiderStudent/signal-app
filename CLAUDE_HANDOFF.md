# 신호현시조사 웹앱 개발·운영 인계서

**Claude 프로젝트용 · 2026-12-13 · 앱 v2.0.0 · 기준 커밋 `e47d598`**

> **Claude가 가장 먼저 할 일**
>
> [GitHub 원본 저장소의 main 브랜치](https://github.com/OutsiderStudent/signal-app/tree/main)를 직접 열어 최신 커밋과 소스코드, 테스트, 배포 설정을 확인해 주세요. [커밋 이력](https://github.com/OutsiderStudent/signal-app/commits/main/)에서 인계 기준 커밋 `e47d598` 이후의 변경 사항도 확인해 주세요. 구현 현황은 GitHub 최신 코드를 기준으로 판단하고, 이 문서는 개발 배경과 사용자 결정 사항을 파악하는 데 사용해 주세요.
>
> 첫 보고에 실제로 확인한 커밋 해시와 인계서에서 달라진 내용을 적어 주세요. 저장소에 접근할 수 없다면 확인하지 못한 범위를 알려 주세요. 첫 작업은 현황 점검과 개선안 보고까지입니다. 기능 변경, 운영 데이터 수정, 배포는 별도 요청 후 진행해 주세요.

## 1. 인수자가 먼저 볼 내용

| 항목 | 기준 |
|---|---|
| 운영 앱 | [신호 현시 현장조사](https://signal-app-nyh.netlify.app/) |
| 원본 | [GitHub main](https://github.com/OutsiderStudent/signal-app/tree/main) · [인계 시점 고정본](https://github.com/OutsiderStudent/signal-app/tree/e47d598e897fda23ce1c9799ecf831113044ad62) |
| 작업 위치 | 복제한 `signal-app` 저장소 루트에서 작업한다. 시작 전 `git remote -v`로 원격 주소를 확인한다. |
| 운영 방식 | GitHub main 푸시 → Netlify 자동 빌드 → HTTPS 웹앱 및 설치형 PWA |
| 확인 결과 | 로컬 HEAD와 GitHub 원격 HEAD 일치. 작업 시작 시 변경 파일 없음. Jest 3개 스위트 66개 통과 |
| 운영 배포 식별자 | `/static/js/main.5e2f060b.js` · 서비스 워커 Build `eadd60a2a3a7460dff3ba93dcb5efbc2ac434e1b5bac4c99edd9e23f38688db3` |
| 이번 확인 범위 | 원격 HEAD, 공개 HTML과 서비스 워커, 소스와 테스트. Netlify 내부 배포 로그, Firebase 콘솔 정책, 실제 단말 동작 및 새 프로덕션 빌드는 이번 인계에서 재검증하지 않았다. |

### 첫 작업 요청문

기존 사용자의 조사자료를 보존하면서 현장조사 전 과정을 점검해 주세요. 먼저 저장소 버전과 배포본을 확인한 뒤 별도 시험 데이터로 프로젝트 생성부터 교차로 지정, 현시 측정, 저장, 재접속, 내보내기와 복원을 검증해 주세요. 아래 40개 결정표를 기준으로 구현과 요구사항의 차이를 정리하고, 재현 절차·영향·개선 방법·우선순위·검증 방법을 보고해 주세요. 확인할 수 없는 부분은 구분해 주세요. 계정 복구와 공동 프로젝트는 이번 범위에서 제외하고 사진 기능은 보류합니다. 운영 비용이 발생하거나 저장 구조를 변경하는 방안은 영향과 대안을 먼저 알려 주세요.

### 문서 읽는 법

- **현재 동작**은 기준 커밋 코드에 근거한다. **요구**는 사용자 결정이고 **점검 제안**은 인계 후 검토할 내용이다. 테스트 통과만으로 실기기나 서버까지 검증됐다고 판단하지 않는다.
- 후속 요청이 초기 결정과 다르면 후속 요청을 따른다. 코드와 결정이 엇갈리면 기존 데이터와 기능을 보존하고 차이를 먼저 보고한다.
- 2~5장은 업무와 현재 기능, 6장은 결정표, 7~9장은 기술·운영, 10~11장은 검증과 과제, 부록은 전체 Git 이력이다.

## 2. 제작 배경과 현장 업무

교통영향평가, 교통체계 개선, 교통계획 수립 등에 활용할 교차로별 신호운영 자료를 현장에서 스마트폰으로 기록하는 앱이다. Gemini로 초기 개발·배포한 프로젝트를 Codex가 이어받아 모바일 조사 흐름과 자료 추출을 개선했다. 이제 Claude로 유지관리를 이관한다.

| 구분 | 업무 |
|---|---|
| 누가 | 교통공학 실무자와 현장 조사원. 여러 사람이 같은 URL을 열어도 각자의 익명 인증 환경을 사용 |
| 언제 | 조사 전 지점 정리, 현장 신호 전환 관찰, 조사 후 보정·분석·보고 |
| 어디서 | 조사 대상 교차로의 관찰 지점. 사무실에서는 자료 정리와 내보내기 |
| 무엇을 | 교차로 번호·명칭·좌표, 접근로, 현시별 이동류와 측정시간, 비보호 여부, 조사자·일시·메모 |
| 어떻게 | 스마트폰에서 방향별 이동류를 조합하고 신호가 바뀌는 순간 버튼을 눌러 기록. 개별 시간을 수정하고 저장 |
| 왜 | 수기 기록을 다시 옮기는 부담과 누락을 줄이고, 현장 관측값을 추후 검토할 수 있게 보존 |

KHCM의 방향별 이동류 선택 방식이 참고 모델이다. 교차로 용량분석이나 신호 최적화 계산, 신호제어기 연동은 현행 기능에 포함되지 않는다.

## 3. 화면별 업무 흐름과 유지할 동작

### 3.1 프로젝트 → 교차로 목록

1. 프로젝트 추가, 이름 수정, 위·아래 순서 변경, 삭제를 지원한다. 생성일은 한 줄이다. 긴 이름은 최대 두 줄 영역에서 천천히 한 방향으로 보여 주고 끝에서 처음으로 돌아가는 동작이 요구사항이다. 왕복 이동, 날짜 줄바꿈, 버튼 가림을 점검한다.
2. 좌측 스와이프로 작업 영역을 열고 반대 방향으로 닫는다. `…` 버튼도 열기와 닫기를 모두 지원한다. 편집 진입 시 밀린 행을 원위치로 돌려 입력란·저장·취소와 삭제 영역의 겹침을 방지한다. 프로젝트와 교차로 모두 적용한다.
3. 교차로 추가 버튼 위의 프로젝트 지도에는 좌표가 있는 지점만 원형 번호 마커로 표시한다. 조사완료는 녹색, 조사필요는 주황색이다. 한 지점은 확대 수준 16, 여러 지점은 전체 범위에 맞춘다. 마커를 누르면 해당 상세 화면으로 진입한다. 위치 누락 지점은 목록에서 접근할 수 있어야 한다.
4. 신규 교차로는 프로젝트 내 최대 번호 + 1, `새 교차로 N`, 위치 미지정, 기본 4방향, 4현시로 생성한다. 번호와 이름은 수정 가능하며 번호 오름차순으로 조회한다. 화면 번호와 Firestore 문서 ID는 별개다.

### 3.2 교차로 상세와 위치 확정

- 기본정보·위치·현시·메모 바로가기를 제공한다. 조사자와 수정 가능한 기기 현지 일시를 교차로별로 기록한다. 기본값은 생성 시점의 날짜와 시간이다. 날씨와 조사 목적은 제외한다.
- Google 지도 일반/위성 전환, GPS 내 위치, 내장 시도·시군구 이동을 지원한다. 좌표 목록은 `src/regions.js`에 있다. [원자료](https://gist.github.com/hmmhmmhm/b3a950e84f865f8abbd00fa460aa4613)는 대략적인 이동용이다. 지점 확정 전 직접 중심을 맞춘다.
- 검색 장애 및 추가 API 비용 우려로 장소 검색을 제거했다. 지역 이동은 Places·Geocoding 호출 없이 작동한다. 바탕 지도에는 Google Maps JavaScript API와 네트워크가 필요하다. VWorld 전환은 보류했다.
- **지도 탐색과 조사 지점 확정을 분리한다.** `위치 지정` 또는 `위치 변경` → 중심 조정 → `위치 저장`으로 확정한다. 이동·GPS·지역 이동·위성 전환·취소만으로 저장점이 바뀌면 안 된다. 위치 저장 후 방향 아이콘이 즉시 보여야 한다.
- 활성 방향의 아이콘을 눌러 추가·제거하고 드래그해 실제 접근로에 맞춘다. 새 아이콘은 확정 중심 기준 약 55m에 배치한다. 코드에는 중심 미지정 시 지도 중심을 쓰는 대체 경로도 있어 최초 지정 전 동작을 점검한다. 기존 수동 배치 좌표를 임의로 초기화하지 않는다.

### 3.3 접근 방향과 현시

**방향 코드는 차량의 진행 방향이다.** 북쪽을 위로 놓을 때 SB는 남쪽으로 진행하므로 교차로 북측에 있다. 방향 선택판과 지도 마커, 내보낸 자료가 같은 기준을 써야 한다.

| 북서 | 북 | 북동 |
|:--:|:--:|:--:|
| SEB ↘ | SB ↓ | SWB ↙ |
| **EB → 서측** | **교차로 중심** | **동측 ← WB** |
| NEB ↗ | NB ↑ | NWB ↖ |
| 남서 | 남 | 남동 |

- 원형 선택판에 8방향을 모두 표시한다. 기본 SB·NB·EB·WB만 켜고 나머지는 흐리게 한다. 기본 방향도 끌 수 있다. 최소 3개, 최대 8개이며 3지·4지·5지·6지·7지·8지로 정확히 표시한다. 이동류나 지도 마커가 쓰는 방향은 먼저 해당 참조를 해제해야 끌 수 있다.
- 접근로 수와 현시 수는 독립적이다. 현시는 P1부터 시작해 추가·삭제한다. 5현시 이상 가능하고 마지막 한 개는 남긴다. 측정값이 있는 현시 삭제는 확인한다.
- 각 활성 방향에 직진·좌회전·우회전을 그림으로 선택한다. 별도 선행 방향 버튼이나 고정된 복합현시 목록은 쓰지 않는다. 초기 4×4 구상에서 유턴이 빠져 현재는 방향별 세 종류다. 좁은 화면에서도 화살촉이 겹치지 않아야 한다.
- SB 직진 + SB 좌회전은 직좌동시, SB 직진 + NB 직진은 양방직진, SB 좌회전 + NB 좌회전은 양방좌회전이다. 비보호를 켜면 좌회전만 호박색, 보호 이동류는 녹색이다. 좌회전을 모두 빼면 비보호도 해제한다. 현재 비보호 값은 현시 단위다.
- 특수 교차로의 동일 이동류 중복을 오류로 판정하거나 1·2 번호를 강제하지 않는다. 정규화는 유효한 중복을 보존한다. 선택판은 토글 방식이므로 중복 신규 입력과 기존 중복 재편집은 별도 검증한다.
- 기존 데이터의 `direction/type`을 `movements`로 읽는다. 직좌동시·양방직진·양방좌회전·적신호시 우회전을 변환한다. 올레드·미지원 값은 빈 배열이 될 수 있다. 원본을 일괄 변환하지 않는다.

### 3.4 측정과 저장

- 개별 타이머는 시작·정지로 시간을 추가한다. 순차 측정은 P1부터 `기록 후 다음`으로 직전 시간을 확정하고 다음 타이머를 시작한다. 마지막 기록 후 종료한다. 측정 중 하단에 현시 번호·경과시간과 큰 조작 버튼이 표시된다.
- `Date.now()` 차이를 약 100ms 간격으로 갱신하고 0.1초 단위로 기록한다. 수동 수정은 마지막 값 교체 또는 첫 값 추가다. 음수는 거부하고 0은 저장될 수 있으나 완료로 보지 않는다.
- **신호주기 = 각 현시 최종 측정값의 합계**. 예를 들어 P1 기록이 29.8, 30.0초이고 P2~P4가 25, 35, 20초면 주기는 110초다. 이전 관측은 보존한다. 별도 기준 주기, 자동 반올림, 황색시간 경고와 여러 주기 반복 측정은 제외한다.
- P4 측정 도중 이탈했다면 P3까지 확정된 기록을 보존하고 진행 중 P4는 재개하지 않는 것이 요구사항이다. 현재 완료된 값은 편집 상태와 기기 초안에 들어가며 서버 반영은 전체 저장에 의존한다. 명시적 변경 폐기와 비정상 종료를 구분한다.
- 측정 중 지원 환경에서 Screen Wake Lock을 요청한다. 진동과 효과음은 지원 시 기본 켜짐이며 설정에서 조절한다. 진동은 `navigator.vibrate` 지원을 확인하고 효과음은 Web Audio를 사용한다. 실제 진동·소리·화면 유지 여부는 기기별로 확인한다.
- 하단 저장 영역에는 조사 상태, 마지막 저장 일시(초까지), 저장 버튼과 처리 상태를 표시한다. 저장 성공 토스트는 노치 아래에 둔다. 일반 수정은 수동 저장이 기준이다. 위치 확정과 방향 마커 변경은 별도로 저장한다.
- **조사완료**는 숫자로 변환 가능한 번호, 공백이 아닌 이름, 유한한 숫자 위·경도, 1개 이상 현시, 모든 현시에 유효한 이동류와 양수인 마지막 시간이 있을 때다. 그 외는 **조사필요**다. 조사자·메모는 판정 조건에 없다. 기본 이름도 유효하며 번호 변환에서 빈 문자열이 0이 되는 경우를 점검한다. 수동 상태 선택은 없다.

### 3.5 모바일 화면과 설정

- 기준은 iPhone 12 mini급 작은 화면부터 일반 iPhone, Android, 태블릿까지다. 375×812 CSS px를 우선 확인하고 더 좁은 폭과 확대 글꼴도 시험한다. 한 손 조작, 주요 터치 영역 44×44px 이상, 짧은 한국어 실무 용어를 우선한다.
- [Apple 디자인 개요](https://developer.apple.com/documentation/technologyoverviews/app-design-and-ui)와 [Liquid Glass](https://developer.apple.com/documentation/technologyoverviews/liquid-glass)를 참고했다. 둥근 패널, 반투명·블러, 명확한 누름과 복귀, 화면 전환을 유지한다. 다크 모드는 단색 배경이며 상단 상태바까지 이어져야 한다. 동작·투명도 줄이기 설정을 고려한다.
- 뒤로가기와 설정은 상단 안전영역 아래 같은 줄·같은 높이에 두고 제목은 별도 줄 가운데 둔다. 날짜 입력 우측 넘침, 긴 제목 잘림, 하단 홈 표시줄과 저장 버튼 겹침을 확인한다. 왼쪽 가장자리에서 오른쪽으로 쓸어 뒤로 가기와 목록 스와이프·지도 드래그를 구분한다.
- 설정에서 테마, 진동·효과음과 시험, 홈 화면 설치 안내, 웹사이트 열기, 데이터 내보내기, 진단 정보 복사, 앱 초기화를 제공한다. 진단에는 버전, 온라인·설치·진동 지원 여부, 브라우저와 생성 시각이 포함된다.
- 버튼 표기는 모든 기기에서 **웹사이트 열기**다. 설치형 iOS는 `x-safari-https://signal-app-nyh.netlify.app/`을 시도하고 나머지는 HTTPS 새 창으로 연다. iOS 전용 경로는 실기기 전환 보장이 없다. **웹 주소 복사**는 삭제했다. 진단 정보 복사는 유지한다.

## 4. 내보내기와 복구

설정 → 데이터 내보내기에서 프로젝트를 선택한다. 내보내기는 저장된 교차로 자료를 조회한다. 미저장 화면과 기기 초안이 백업에 포함된다고 가정하지 않는다. 내보내기 전에 저장·동기화와 프로젝트별 건수를 확인한다.

| 메뉴 | 현재 기능과 제약 |
|---|---|
| Excel 내보내기 (.xlsx) | SheetJS로 7개 시트를 만든다. 요약, 프로젝트, 교차로, 현시, 시간관측, 이동류, 코드북 순서다. 프로젝트별 완료율과 교차로별 주기, 비보호 Y/N, 개별 관측값과 이동류를 검토한다. 교차로 ID와 현시번호를 연결 키로 쓴다. |
| 교차로 좌표 (.geojson) | 위치가 있는 교차로만 Point로 출력한다. 좌표 순서는 경도, 위도다. 프로젝트·교차로 ID와 명칭, 조사상태, 현시 수, 주기, 방향, 저장일시를 포함한다. KML은 없다. |
| 보고서 미리보기 | 새 창에 A4 인쇄용 HTML을 작성한다. 프로젝트명, 상태, 번호·명칭, 지수, 조사자·일시, 좌표, 접근 방향 텍스트, 현시별 이동류·시간·비보호, 메모, 버전·출력일시를 표시한다. 팝업 허용이 필요할 수 있다. |
| 백업 저장 (.json) | `schemaVersion: 1`, `appVersion`, `exportedAt`, `projects[].intersections[]` 구조다. 원자료 이전용이다. 인증 정보와 기기 설정은 복원하지 않는다. |
| 백업 복원 | 이름·배열·좌표 유효성과 개수 등을 사전 검사한다. 최대 100개 프로젝트·합계 5,000개 교차로다. 수량 확인 후 기존 프로젝트를 유지하고 `(복원)`이 붙은 새 프로젝트와 새 문서 ID를 순차 생성한다. 재시도 시 중복 및 부분 복원 가능성이 있다. 생성·저장 시각 등이 갱신되므로 원본 파일을 보관한다. |
| CSV 내보내기 | 현시별 한 행. 프로젝트, 교차로 번호·명칭, 위도·경도, 방향, 현시, 이동류, 최종·전체 시간, 비보호, 메모를 제공한다. 한글·쉼표·따옴표·개행과 스프레드시트 수식 해석을 시험한다. |

**보고서의 남은 요구** — Excel 바로 아래에 출력 기능을 두고 시안을 사용자에게 먼저 보여 준다. 표지, 프로젝트 전체 지도, 선택한 교차로별 위치·기본정보, 접근로·현시 이동류 그림, 현시시간과 총주기 표, 비보호, 메모, 작성일·버전을 포함한다. 교차로당 1~2쪽을 목표로 인쇄 여백과 한글 줄바꿈을 검토한다. 현재 미리보기의 큰 방향 영역은 텍스트다. 실제 지도·도식·표지·개별 교차로 선택·총주기 표·직접 PDF 생성은 완료로 간주하지 않는다. 지도 인쇄 방식과 비용도 사전 검토한다.

## 5. 데이터 구조와 저장 경계

~~~text
/artifacts/{appId}/users/{uid}/projects/{projectId}
  └─ intersections/{intersectionId}
~~~

| 위치 | 필드·의미 |
|---|---|
| 프로젝트 | `name, order, createdAt` 및 복원 시 `restoredAt`. 순서는 order 오름차순 |
| 교차로 | `number, name, createdAt, location, mapIcons, directions, surveyor, surveyedAt, memo, phases, surveyStatus` |
| 위치 | `location`은 null 또는 숫자 lat/lng 객체. `mapIcons`는 방향 코드 → 좌표 객체. `directions`는 사용 방향 배열이며 지도 아이콘과 구별 |
| 시간 | `surveyedAt`은 현지 입력 문자열. `savedAt, updatedAt, spatialUpdatedAt, restoredAt`은 작업별로 생성되는 시각이다. Firestore Timestamp와 JSON 직렬화 형태를 구분 |
| 현시 | `phases` 배열 순서로 P번호를 정한다. `movements[]`에 방향과 이동류, `times[]`에 초 단위 관측 이력, `isPermissive`에 비보호 여부를 저장 |

예시 데이터는 형식 설명용이다.

~~~json
{
  "number": 1,
  "name": "예시사거리",
  "location": {"lat": 37.5, "lng": 127.0},
  "mapIcons": {"SB": {"lat": 37.5005, "lng": 127.0}},
  "directions": ["SB", "WB", "NB", "EB"],
  "surveyor": "시험 조사원",
  "surveyedAt": "2026-12-13T09:00",
  "memo": "예시",
  "phases": [
    {"movements": [{"direction": "SB", "type": "직진"}, {"direction": "NB", "type": "직진"}], "times": [29.8, 30], "isPermissive": false},
    {"movements": [{"direction": "EB", "type": "직진"}, {"direction": "EB", "type": "좌회전"}], "times": [25], "isPermissive": true}
  ]
}
~~~

### 인증·초안·서버

1. Firebase Auth는 인증 상태를 관찰한다. 주입된 `__initial_auth_token`이 있으면 커스텀 토큰, 일반 환경에서는 익명 인증을 사용한다. `__firebase_config` 또는 내장 구성, `__app_id` 또는 기본값 `local-dev-app`을 사용한다. 이 이름만으로 개발 DB라고 판단하면 안 된다. 로컬과 미리보기도 동일 백엔드에 연결될 수 있다.
2. URL 공유만으로 공동 편집되지 않는다. 자료는 UID 경로에 귀속된다. 기기·브라우저 프로필·설치 PWA의 저장 환경에 따라 다른 UID로 열릴 수 있다. 개인별 접근 강제 여부는 실제 Security Rules로 별도 확인한다. 기기 변경 전 JSON 백업과 검증을 우선한다.
3. Firestore는 `persistentLocalCache`와 `persistentMultipleTabManager`를 시도하고 실패하면 일반 인스턴스로 대체한다. `onSnapshot`으로 프로젝트·교차로·상세를 구독한다. 서비스 워커 캐시, Firestore 캐시, localStorage 초안은 서로 다르다.
4. `signal-app-draft:{uid}:{projectId}:{intersectionId}`에 메모·조사자·조사일시·현시·방향·updatedAt을 저장한다. 첫 로드 시 초안이 서버 savedAt보다 최신이면 불러오고 안내한다. 수동 저장 성공 시 초안을 지운다. 설정 키는 `darkMode`, `timerVibration`, `timerSound`다.
5. 전체 저장은 위치·아이콘도 포함해 조사값과 savedAt·updatedAt·surveyStatus를 갱신한다. 위치 확정은 즉시 별도 쓰기, 마커 변경 등은 약 650ms 뒤 위치·아이콘과 spatialUpdatedAt만 기록한다. 좌표 오차와 객체 키 순서를 비교해 반복 저장을 방지한다. 활성 방향 목록 자체는 전체 저장 대상이다.
6. 오프라인 편집과 전송 대기를 지원한다. 최초 인증·미캐시 자료·지도 타일·영구 캐시 실패 환경까지 오프라인 사용을 보장하지 않는다. 연결 상태와 실제 서버 쓰기 성공을 구분해 확인한다. 전체 저장은 응답 전에 일부 상태를 갱신하므로 거부·지연 후 재시도와 초안 보존을 시험한다.
7. 표시 상태는 `getIntersectionStatus`로 재계산한다. 공간 단독 저장·이름 변경 후 저장 필드 `surveyStatus`와 다른지 점검한다. 프로젝트 삭제는 소속 교차로와 프로젝트를 배치 삭제한다. 앱 초기화는 현 UID의 모든 프로젝트를 순회해 삭제한다. 운영 자료로 시험하지 않는다.

## 6. 원래 40개 검토 항목과 최종 처리

초기 번호를 유지했다. ‘부분’은 제안 일부만 구현되었거나 별도 확인이 필요한 경우다. 찬성했더라도 이후 제외한 기능을 다시 구현하지 않는다.

| 번호 | 결정과 현황 |
|---:|---|
| 1 | 일반 편집은 기기 초안과 명시적 저장을 병행한다. 무조건 서버 자동저장하지 않는다. |
| 2 | 저장 상태와 마지막 저장 날짜·시각을 초까지 표시한다. 오프라인 재전송 확인은 추가 점검한다. |
| 3 | 저장 체계 통합 취지에 동의했다. 현재 전체 저장과 공간 저장은 별도 경로이므로 충돌과 표시 일관성을 확인한다. |
| 4 | 확정된 지점과 방향 마커를 실시간 저장한다. 후속 결정으로 오프라인 조사 입력도 지원한다. |
| 5 | 진행 중 타이머 복구는 제외한다. 완료된 현시까지만 보존한다. |
| 6 | 측정 중 자동 꺼짐 방지를 요청한다. 지원 기기에서 실제 유지·해제를 검증한다. |
| 7 | 시작·전환 피드백은 기본 켜짐, 설정에서 끌 수 있다. 개별 정지·순차 종료 차이를 확인한다. |
| 8 | 여러 주기 자동 반복과 통계는 제외한다. 각 현시 측정 및 직접 보정을 유지한다. |
| 9 | 직전 전환 취소와 시작 시각 복원은 설명 후 반대했다. |
| 10 | 별도 현장 집중 모드는 초기 반대했다. 후속 개선으로 측정 중 큰 조작 패널이 들어갔다. 기존 패널은 보존한다. |
| 11 | 왼손·오른손 모드 선택은 제외한다. |
| 12 | 주요 조작부 44×44px 이상을 목표로 한다. 모든 버튼 실측은 남아 있다. |
| 13 | 스와이프와 더보기 메뉴를 병행한다. 다시 눌러 닫기와 편집 시 위치 초기화를 유지한다. |
| 14 | 조사자와 수정 가능한 현재 일시만 사용한다. 실제 저장 단위는 교차로다. 날씨·목적 제외. |
| 15 | 정확한 지수와 두 상태를 적용했다. GPS 정확도 별도 기록은 구현 확인이 필요하다. |
| 16 | 누락·유효성 검사를 적용한다. 중복, 올레드 별도 경고, 5초 배수, 황색시간 경고는 제외한다. |
| 17 | 조사필요·조사완료만 사용한다. 프로젝트 단위는 지도와 내보내기 요약 등으로 진척을 확인한다. |
| 18 | 지도 마커는 위 두 상태에 따라 색상을 구분한다. |
| 19 | 가장 가까운 교차로·다음 조사 지점 자동 안내는 제외한다. |
| 20 | VWorld는 추후 검토한다. 다른 프로젝트 키의 재사용을 전제하지 않는다. |
| 21 | 다중 시트 Excel을 기본 내보내기로 둔다. |
| 22 | 관측시간과 이동류를 각 행으로 분리한다. |
| 23 | 프로젝트 선택 JSON 백업과 추가 복원을 유지한다. |
| 24 | GeoJSON·KML은 초기 반대했으나 후속 배포에 GeoJSON이 포함됐다. 현재 기능은 임의 삭제하지 않고 KML 확대도 보류한다. |
| 25 | PDF 보고서에 동의했다. 현행은 HTML 미리보기이며 최종 시안 검토와 출력 구현이 남았다. |
| 26 | 휴지통에 찬성했으나 현재는 직접 삭제한다. 보관 기간·복구 정책은 미정이다. |
| 27 | 선택 로그인에 초기 찬성했다. 현행은 익명 중심이며 인증 변경은 별도 범위로 둔다. |
| 28 | 계정 복구는 후속 요청으로 제외했다. JSON 자료 이전은 유지한다. |
| 29 | 공동 프로젝트는 후속 요청으로 제외했다. 재개 시 아래 합의안을 참고한다. |
| 30 | 관리자별 교차로 배정·조사원 진척 관리 화면은 반대했다. |
| 31 | 동시 편집 잠금은 공동 작업에 종속되므로 제외한다. 현재 위치 고정과 다른 기능이다. |
| 32 | 첫 화면 목적·사용 순서 안내에 찬성했다. 현재 짧은 화면 안내 외 전체 안내 흐름은 점검한다. |
| 33 | 예제 프로젝트·단계별 도움말에 찬성했다. 전용 기능은 확인되지 않았다. |
| 34 | 저장 성공은 짧은 토스트로 알린다. 삭제·폐기는 확인창을 유지한다. |
| 35 | 별도 고대비 현장 모드는 제외한다. 일반 명암 대비는 유지한다. |
| 36 | 홈 화면 설치와 오프라인 입력을 지원한다. 기기별 설치 안내와 업데이트를 유지한다. |
| 37 | App Check와 UID별 규칙 점검에 찬성했다. 저장소만으로 운영 적용 여부는 확인할 수 없다. |
| 38 | 초기화 위험 영역 분리와 이중 확인에 찬성했다. 현 코드는 한 번의 확인이므로 미완료다. |
| 39 | 기능별 분리에 찬성했다. 일부 유틸리티만 분리됐고 핵심은 App.js에 남아 있다. |
| 40 | 작은 iPhone·일반 iPhone·Android·태블릿 자동 검증에 찬성했다. 현재 Jest만으로 실제 화면 검증을 대체할 수 없다. |

**추후 재개 조건** — 공동 작업을 다시 요청하면 로그인 후 초대코드·QR·메신저 공유 링크로 수락 화면에 진입하고, 명시적 수락 후 참여한다. 소유자가 참여자와 미사용 링크를 제거할 수 있고 편집 중인 교차로만 잠근다. 이 설계는 구현 전이다. 현장사진 촬영·업로드도 저장 비용과 기기 사진앱 연동 문제로 보류했다. 다른 앱의 사진 기능을 이 프로젝트에 가져오지 않는다.

## 7. 기술 사양과 코드 안내

버전은 package.json의 선언 범위다. 정확한 설치본은 pnpm-lock.yaml에서 확인한다.

| 영역 | 구성 |
|---|---|
| 실행·빌드 | Node.js 22 (.nvmrc와 Netlify), pnpm 11.19.0, Create React App / react-scripts ^5.0.1 |
| 화면 | React·React DOM ^19.1.0, JavaScript JSX, Hooks, lucide-react ^0.525.0 |
| 스타일 | Tailwind CSS ^3.4.17, PostCSS ^8.5.6, Autoprefixer ^10.4.21, 사용자 CSS |
| 데이터 | firebase ^12.0.0의 Auth와 Cloud Firestore, localStorage, 브라우저 캐시 |
| 지도·장치 | Google Maps JS, Geolocation, Web Audio, Vibration, Screen Wake Lock, Clipboard, PWA 설치 이벤트 |
| 파일·품질 | xlsx ^0.18.5, Blob, JSON, 인쇄용 HTML, Jest·React Testing Library, web-vitals ^2.1.4 |

### 파일별 진입점

| 파일 | 찾을 위치 |
|---|---|
| `src/App.js` 1~288행 | 웹 링크와 지도 설정, OverflowingName, 뒤로가기 판정, 버튼·진동·효과음, Firebase 초기화, 확인창·지도 로더 |
| 289~612행 | normalizeDirections, getIntersectionStatus, buildGeoJson, validateBackup, 좌표 비교, getApproachMarkerPosition, 이동류 변환과 CSV·Excel 생성 |
| 613~940행 | ExportModal, SettingsModal, AddProjectModal. 보고서 HTML도 이 위치에서 만든다. |
| 941~1065행 | DirectionSettingsModal, PhaseSelectionModal |
| 1066~1928행 | IntersectionDetail. 수동 저장·초안·공간 저장, 지도와 마커, 측정·수정, 현시 카드, 하단 조작부 |
| 1929~2318행 | ProjectIntersectionMap, IntersectionList, ProjectList |
| 2319행 이후 | App. 인증, 구독, 추가·수정·삭제·정렬, 화면 전환, 진단, 업데이트 안내 |
| `src/index.css`, `tailwind.config.js`, `postcss.config.js` | 전역 테마·안전영역·모션·접근성, 스타일 빌드 |
| `src/regions.js` | 오프라인 지역 이동용 좌표. 행정구역 개편 시 목록·테스트 함께 확인 |
| `src/index.js`, `src/appUpdate.js` | React 진입점, 프로덕션 워커 등록과 교체 |
| `public/index.html`, `public/manifest.json`, `public/service-worker.js` | 설치·아이콘·캐시·오프라인 처리 |
| `scripts/stamp-service-worker.cjs` | 빌드 후 서비스 워커에 배포 해시 추가 |
| `src/App.test.js`, `src/LocationGuard.test.js`, `src/appUpdate.test.js` | UI·업무 규칙, 위치 잠금, 워커 갱신 회귀 테스트 |
| `netlify.toml`, `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml` | 호스팅·빌드·의존성·설치 스크립트 정책 |

이 저장소는 웹 PWA다. Android 네이티브, Capacitor, APK/AAB, 별도 Field Survey 앱은 독립 범위다. 앱 버전은 여러 화면·진단·보고서·백업에도 문자열로 들어간다. 변경 시 `git grep -n "2.0.0" -- src public package.json`으로 함께 확인한다.

### PWA 설치와 업데이트

- manifest의 id·scope·start_url은 루트 `/`, standalone, portrait-primary, ko-KR이다. iPhone은 Safari 공유 메뉴에서 홈 화면에 추가하고 Android는 지원 브라우저의 설치 버튼이나 메뉴를 사용한다.
- 사용자가 고른 **2안**은 신호등·초록 스톱워치·파란 순환 화살표를 조합한 중간 입체감의 아이콘이다. `public/signal-survey-192.png`, `signal-survey-512.png`, `signal-survey-apple-180.png`를 사용한다. 기존 홈 화면 아이콘이 이전 모양이어도 코드 버전은 별도 확인한다. 강제 재설치나 사이트 데이터 삭제를 기본 해결책으로 제시하지 않는다.
- 프로덕션에서 `updateViaCache: 'none'`으로 워커를 등록한다. 온라인 상태로 화면에 복귀하면 업데이트를 확인한다. 대기 워커가 있으면 상세 조사 화면 밖에서 업데이트 안내를 띄운다. 오프라인에서는 적용을 막는다.
- 사용자가 누르면 `SKIP_WAITING` 메시지를 보내고 `controllerchange`에서 한 번 새로고침한다. 대기 워커가 이미 사라진 경우 즉시 새로고침하며 응답 지연 시 2.5초 후 대체 처리한다. 과거 무응답 원인이었던 설치 직후 무조건 활성화와 빈 waiting에서 조용히 반환하는 처리를 되살리지 않는다.
- `signal-app-v2-shell`에 루트, index, manifest, 아이콘을 미리 담는다. 동일 출처 GET은 네트워크 우선이며 실패하면 캐시를 사용한다. JS·CSS는 실제 요청 후 캐시되므로 첫 설치 직후 비행기 모드, 업데이트 직후 오프라인 재실행을 따로 검증한다. 활성화 시 다른 이름의 캐시를 정리하는 범위도 주의한다.
- 빌드 스크립트는 asset-manifest.json, index.html, manifest.json을 순서대로 SHA-256에 넣어 워커 끝에 `// Build: …`를 붙인다. 이 값은 Git SHA와 다르다. 같은 파일명의 PNG만 교체한 경우 해시 변경 여부도 확인한다.

## 8. 로컬 실행·테스트·빌드

기존 저장소가 있으면 아래 위치에서 시작한다. 새 환경은 `git clone https://github.com/OutsiderStudent/signal-app.git` 후 해당 폴더로 이동한다. README의 npm ci·npm run build 안내는 현재 잠금 파일 및 Netlify 설정과 다르다. pnpm을 우선한다.

~~~powershell
# 복제한 signal-app 폴더 안에서 실행
git status -sb
git remote -v
git log -1 --oneline
node --version
pnpm --version
pnpm install --frozen-lockfile
pnpm start
~~~

기본 개발 주소는 [localhost:3000](http://localhost:3000/)이다. 사용자 선호는 Codex 내장 브라우저였다. 외부 브라우저 자동 실행을 피하려면 실행 전 PowerShell에서 `$env:BROWSER='none'`을 설정한다. 워커는 프로덕션 빌드에서 검증한다.

별도 PowerShell에서 저장소 루트로 이동해 아래 순서로 확인한다. 각 단계 실패 시 배포를 중단하고 원인을 기록한다.

~~~powershell
$env:CI='true'
pnpm run test --watchAll=false --runInBand
if ($LASTEXITCODE -ne 0) { throw '테스트 실패' }
$env:DISABLE_ESLINT_PLUGIN='true'
pnpm run build
if ($LASTEXITCODE -ne 0) { throw '빌드 실패' }
Get-Content build/service-worker.js -Tail 2
git diff --check
git status -sb
~~~

Netlify는 ESLint 플러그인을 끈다. 빌드 성공만으로 정적 검사가 끝났다고 보고하지 않는다. Windows에서 Jest 임시 디렉터리 권한 문제가 있을 때 사용한 검증 명령은 다음과 같다. 이번 66개 테스트는 기존 node_modules와 Node 24.22.3에서 이 경로로 실행했다. 운영 빌드 기준은 Node 22다.

~~~powershell
$env:CI='true'
$env:TEMP=(Resolve-Path node_modules).Path
$env:TMP=$env:TEMP
& '.\node_modules\.bin\react-scripts.CMD' test --watchAll=false --runInBand --no-cache --cacheDirectory node_modules/.cache/signal-link-tests
~~~

## 9. 배포·운영·복구 절차

### 배포 전

1. 사용자가 요청한 변경 범위, 현재 브랜치, 미커밋 파일과 원격 차이를 확인한다. 다른 프로젝트와 사용자의 변경 파일을 섞지 않는다. 테스트 계정·격리된 자료로만 삭제와 복원을 검증한다.
2. 데이터 변경이 있으면 기존 자료를 읽는 경로, 백업, 이전 버전 호환, 실패 복구 순서를 먼저 정한다. Firestore 규칙이나 Netlify 환경값은 코드 푸시로 함께 바뀐다고 가정하지 않는다.
3. 8장의 테스트·빌드와 10장의 관련 시나리오를 실행한다. 가능하면 별도 브랜치와 Deploy Preview로 먼저 확인한다. 커밋할 파일만 지정하고 `git diff --cached`로 검토한다.

### 운영 반영

- 배포 요청을 받은 경우 검증한 변경을 운영 main에 병합하거나 main에서 승인된 커밋을 `git push origin main`으로 반영한다. 강제 푸시는 사용하지 않는다.
- Netlify 연결 프로젝트에서 해당 커밋의 빌드와 Published 상태를 확인한다. `netlify.toml`의 명령은 `pnpm run build`, 게시 폴더는 `build`, NODE_VERSION은 22, DISABLE_ESLINT_PLUGIN은 true다.
- SPA 경로는 `/* → /index.html` 200으로 연결한다. 공통 헤더는 nosniff, DENY, strict-origin-when-cross-origin, geolocation=(self)다. `/static/*`는 1년 immutable이다. 존재하지 않는 자산에도 HTML 200이 올 수 있어 파일 형식과 내용을 확인한다.
- 운영 URL에서 HTML, 실제 번들, 서비스 워커 Build, manifest·아이콘, 변경 문구와 동작을 확인한다. 기존 설치본의 업데이트와 신규 접속을 따로 검증한다. GitHub 반영·Netlify 게시·실기기 확인을 구분해서 보고한다.

~~~powershell
git ls-remote origin HEAD
$site='https://signal-app-nyh.netlify.app'
$page=Invoke-WebRequest -Uri "$site/" -Headers @{'Cache-Control'='no-cache'} -UseBasicParsing
$asset=[regex]::Match($page.Content,'/static/js/main\.[a-f0-9]+\.js').Value
if (!$asset) { throw '운영 번들 경로 확인 실패' }
$asset
(Invoke-WebRequest -Uri "$site$asset" -UseBasicParsing).Headers['Content-Type']
$sw=(Invoke-WebRequest -Uri "$site/service-worker.js" -UseBasicParsing).Content
if ($sw -is [byte[]]) { $sw=[Text.Encoding]::UTF8.GetString($sw) }
[regex]::Match($sw,'Build: [a-f0-9]+').Value
~~~

### 장애 대응과 비용

- 장애 발생 시 직전 정상 배포 ID와 Git SHA를 기록한다. 사용자와 복구 범위를 정하고 이전 정상 배포를 다시 게시하거나 해당 변경을 `git revert`하는 방식으로 복구한다. 다음 자동 배포에서 결함이 다시 들어오지 않도록 main도 정리한다. 프론트엔드 롤백으로 이미 변경된 Firestore 자료가 복구되지는 않는다.
- 자료가 안 보이면 접속 도메인·브라우저 프로필·설치 상태·익명 UID·appId·연결·전송 대기부터 확인한다. 운영 앱 초기화, 인증 삭제, 저장소 비우기, 앱 삭제를 먼저 실행하지 않는다.
- Firebase 익명 로그인과 허용 도메인, UID별 접근 제한, App Check 적용 여부, Google Maps JavaScript API 및 허용 도메인 제한을 권한 있는 콘솔에서 확인한다. 저장소에 클라이언트 구성과 지도 키가 포함돼 있다. 실제 키·토큰·사용자 자료는 문서와 채팅에 복사하지 않는다.
- 무료 운영을 우선한다. 콘솔의 현재 플랜·할당량·사용량은 미확인이다. 내보내기 모달의 전체 프로젝트 조회, 대량 복원·삭제, 지도 로드 비용을 점검한다. 유료 API, 저장 서비스, 별도 백엔드 도입 전 사용자와 비용을 협의한다.

## 10. 인수 검증표

시험 프로젝트 하나에 위치가 있는 지점과 없는 지점을 만들고 아래 항목을 기록한다. 결과에는 기기, OS, 브라우저/PWA, 빌드, 네트워크 상태, 기대값, 실제값, 재현 순서를 남긴다.

| 시험 | 통과 기준 |
|---|---|
| 긴 프로젝트명·교차로명 | 최대 두 줄, 생성일 한 줄, 날짜 우측 넘침 없음. 양쪽 상단 버튼 높이 일치, 제목 가운데 정렬 |
| 목록 조작 | 기본 편집·삭제 숨김. 스와이프와 … 모두 열고 닫힘. 편집 중 입력·취소·저장이 가리지 않음 |
| 잠금 | 좌표 A 저장 → GPS·지역 이동·위성 전환·위치 편집 취소 → 재진입해도 A. 위치 저장 후에만 B 반영 |
| 마커 | SB 북측, EB 서측, 대각선 확인. 수동 이동 후 새로고침·저장·재진입 시 유지, 무한 저장 없음 |
| 접근로·현시 | 기본 4지·4현시 → 3지 → 5~8지, 6현시 이상. 사용 중 방향 해제 방지. 직좌·양방·비보호와 중복 기존 자료 확인 |
| 타이머 | 개별·순차·중도 종료, 이전 이력, 최종값 수정, 110초 예제, P4 이탈 후 P3까지만 유지. 실기기 화면 잠금·소리·진동 확인 |
| 저장 | 수동 저장 시각 초 단위, 최신 초안 복구, 명시적 폐기, 실패 후 재시도. 공간 변경이 미저장 일반 편집을 서버에 보내지 않음 |
| 오프라인 | 온라인 선로딩 → 연결 해제 → 입력·저장 → 재실행 → 연결 복귀 → 서버 재조회. 누락·중복·거짓 성공 표시 없음 |
| 조사 상태 | 위치·시간·이동류 하나씩 누락 후 보완. 상세·전체 지도·Excel·GeoJSON·보고서가 같은 상태를 표시 |
| 내보내기 | 프로젝트 선택 범위, 7시트 행 수와 주기 합계, CSV 특수문자, GeoJSON 경위도, 보고서 긴 메모·쪽 나눔 |
| 복원 | 격리 환경에서 정상 JSON, 잘못된 버전·좌표·초과 수량, 취소, 중간 실패를 시험. 원본 유지와 복원 수량 확인 |
| PWA | 설치 안내, 앱 전환과 뒤로가기, 온라인 업데이트 1회 적용, 오프라인 비활성화, 조사 중 강제 갱신 없음. 웹사이트 열기와 진단 정보 복사 구분 |
| 데이터 분리 | 별도 시험 프로필 두 개에서 각자 자료만 보이는지 확인하고 규칙 테스트로 서버 접근 권한도 별도 검증 |

## 11. 우선 검토할 과제

다음 순서는 현장 데이터 손실 가능성을 기준으로 한 제안이다.

1. **저장·삭제 안전성** — 실패 시 변경 표시 복원, 연결 복귀 확인, 위치 저장 직후 이탈, 초안과 수동 저장 충돌, 초기화 이중 확인, 휴지통 설계, 대량 복원 중단 대응을 우선 점검한다.
2. **현장 정확성** — 타이머 표시 갱신 사이 버튼을 눌렀을 때 기록 오차, 백그라운드 전환, 중복 이동류 편집, 올레드 표시와 완료 판정, GPS 정확도 보존을 확인한다.
3. **업무 산출물** — 실제 표본 Excel과 JSON 왕복, 인쇄 시안을 검증한다. 새 보고서는 사용자에게 시안을 제시한 뒤 확정한다.
4. **유지보수** — 테스트를 먼저 보강하고 App.js에서 업무 규칙·저장·지도·내보내기·화면을 단계별로 분리한다. README의 패키지 관리자와 배포·내보내기 안내를 갱신한다. 성능·비용·보안 점검 결과는 실제 확인한 범위만 보고한다.

## 부록 A. Git 전체 이력

아래는 기준 HEAD에서 추적되는 30개 커밋을 오래된 순서로 정리한 것이다. 최초 커밋 이전 Gemini 대화와 배포 로그는 이 목록만으로 복원할 수 없다. 상세 변경은 커밋 링크나 `git show <SHA>`로 확인한다.

| 커밋 작성일 | 커밋 | 변경 요약 |
|---|---|---|
| 2025-07-27 | [1734a89](https://github.com/OutsiderStudent/signal-app/commit/1734a89c6222483700b863190c435f62c9428f08) | 초기 저장소 기록과 Safari 고정 탭 아이콘 |
| 2026-09-19 | [d088b0c](https://github.com/OutsiderStudent/signal-app/commit/d088b0c1d7852065791e3bc88272fcc10456949a) | 신호현시조사 v2.0.0 출시 |
| 2026-09-19 | [afac5b7](https://github.com/OutsiderStudent/signal-app/commit/afac5b75256a26674b8ea4201b30e0f7a542d7fa) | 프로젝트 전체 교차로 위치 지도 |
| 2026-09-19 | [723eedc](https://github.com/OutsiderStudent/signal-app/commit/723eedc24fa3ba5bfac9237ea2691f373d3d150f) | 지도 마커 유지와 현시 카드 여백 축소 |
| 2026-09-19 | [8b2b891](https://github.com/OutsiderStudent/signal-app/commit/8b2b891ce05b841de7700526362bf43299c04e9f) | 현장 저장·측정·복원·내보내기 기반 강화 |
| 2026-09-19 | [ef73589](https://github.com/OutsiderStudent/signal-app/commit/ef7358993a5daae15b1e0bcb9d7cc388d99d459d) | Netlify pnpm 빌드 안정화 |
| 2026-09-19 | [2a59c5e](https://github.com/OutsiderStudent/signal-app/commit/2a59c5e88318e24002358f7e4f527b6629c19125) | 위치·방향 반복 자동저장 수정 |
| 2026-09-19 | [d19b590](https://github.com/OutsiderStudent/signal-app/commit/d19b5906e3bdf5a3b66591918209d2b6814eb561) | PWA 홈 화면 설치 안내 |
| 2026-09-20 | [b8c307a](https://github.com/OutsiderStudent/signal-app/commit/b8c307aeb7dc629dd0ef852d604d7bcb47f9708b) | iPhone 화면 배치와 안전영역 개선 |
| 2026-09-20 | [ffad908](https://github.com/OutsiderStudent/signal-app/commit/ffad908bcaf425efd2b212012596090d708d052f) | iPhone 뒤로가기 제스처 개선 |
| 2026-09-20 | [c7aeea8](https://github.com/OutsiderStudent/signal-app/commit/c7aeea8a3ba0cf7fd65129486da50f2b389810ba) | 목록 더보기 재클릭으로 닫기 |
| 2026-09-20 | [045be40](https://github.com/OutsiderStudent/signal-app/commit/045be4036e52f6bbe739c7c160f6d0b6b035073f) | 원형 방향 설정과 접근로 선택 개선 |
| 2026-09-20 | [a72b939](https://github.com/OutsiderStudent/signal-app/commit/a72b939dd235933bca99aef051502048b3530a2a) | 차량 진행 방향에 맞춰 접근로 배치 |
| 2026-09-20 | [97098b5](https://github.com/OutsiderStudent/signal-app/commit/97098b5b2bcf55fe5a3219a68770707bd5667947) | 모바일 상단 안전영역 보정 |
| 2026-09-20 | [e9600d0](https://github.com/OutsiderStudent/signal-app/commit/e9600d0257259e04fbde60871874370df6bca9b6) | 목록 편집 시작 시 스와이프 위치 초기화 |
| 2026-09-20 | [f91a372](https://github.com/OutsiderStudent/signal-app/commit/f91a372c5a5d87ed0be2a45500b55f78d8446e60) | 상단 탐색 버튼과 교차로 제목 분리 |
| 2026-09-20 | [8fe53e1](https://github.com/OutsiderStudent/signal-app/commit/8fe53e1843598976b8d9746f72bec37d3564dd3b) | 프로젝트 부제 한 줄 정리 |
| 2026-09-20 | [17e6f38](https://github.com/OutsiderStudent/signal-app/commit/17e6f3896b9c377e87e96b7e39d45cd75ae13340) | 모바일 탐색 버튼 높이와 제목 정렬 |
| 2026-09-21 | [f4388b5](https://github.com/OutsiderStudent/signal-app/commit/f4388b571cd88bfd0e00c7c55b76f5f2a50c92da) | 지도 검색·마커 초기 위치·저장 토스트 보정 |
| 2026-09-21 | [c8dc969](https://github.com/OutsiderStudent/signal-app/commit/c8dc969608be15290eccd0a1d705ebb4b1a3ec63) | 장소 검색을 지역 이동으로 교체하고 전환 모션 적용 |
| 2026-09-21 | [995da7c](https://github.com/OutsiderStudent/signal-app/commit/995da7cf91792b19263a544820e65975bad76f5b) | 지도 탐색 중 확정 위치 잠금 |
| 2026-09-23 | [4f198ce](https://github.com/OutsiderStudent/signal-app/commit/4f198ce30cda97e17582af0baf5f03d935147a83) | 버튼 누름과 복귀 피드백 강화 |
| 2026-09-23 | [cef2c4f](https://github.com/OutsiderStudent/signal-app/commit/cef2c4fdd3fb27c822ae1ebb41b3b0f77925bda8) | 웹 진동 지원 판정과 시험 |
| 2026-11-14 | [6ebca43](https://github.com/OutsiderStudent/signal-app/commit/6ebca438c23b07cec746663d713a0bdcca26f8b6) | 현장 측정 패널·저장 상태·완료 판정·바로가기·진단·Excel 요약·GeoJSON·복원 검사 |
| 2026-11-14 | [48fb7a7](https://github.com/OutsiderStudent/signal-app/commit/48fb7a7bb10430db8bdc0e57eef514dbeff2a886) | 2안 앱 아이콘과 한국어 화면 문구 정리 |
| 2026-11-14 | [67dd995](https://github.com/OutsiderStudent/signal-app/commit/67dd99544a2c82e31faf68e3e46bd53acf63b57b) | 설치형 앱 업데이트 무응답 수정과 빌드 해시 반영 |
| 2026-11-14 | [9b12d7c](https://github.com/OutsiderStudent/signal-app/commit/9b12d7cdc6c32cc0336167085aae1d2aa22bf954) | 설정에 운영 웹사이트 링크 추가 |
| 2026-11-14 | [cb5e0d8](https://github.com/OutsiderStudent/signal-app/commit/cb5e0d84d4231a3f118dda6ff9b997dd4cc46f58) | 설치형 iOS에서 Safari 호출 경로 적용 |
| 2026-11-14 | [eee7f16](https://github.com/OutsiderStudent/signal-app/commit/eee7f169f7ae1171f0872a7d82d9337e931105d5) | 기기 공통 웹사이트 열기 명칭 적용 |
| 2026-11-14 | [e47d598](https://github.com/OutsiderStudent/signal-app/commit/e47d598e897fda23ce1c9799ecf831113044ad62) | 웹 주소 복사 버튼 제거 |
