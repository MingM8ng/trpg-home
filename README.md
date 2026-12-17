# TRPG 미니홈 · 독립 사이트 설치 가이드

Claude 구독이 없어도 계속 쓸 수 있는 나만의 TRPG 홈이에요. 전부 **무료 요금제**로 돌아가고, 카드 등록도 필요 없어요.

- **나(주인)**: 로그인하면 언제든 편집할 수 있어요.
- **링크를 받은 사람**: 로그인 없이 성향표·캘린더·세션 기록을 볼 수만 있어요. 편집 버튼은 아예 안 보이고, 저장소 규칙으로도 막혀 있어요.
- **다른 사람들**: 원하면 같은 사이트에서 각자 가입해서 자기 홈을 만들 수 있어요. 끄는 법은 7단계에 있어요.

| 역할 | 쓰는 서비스 | 비용 |
|---|---|---|
| 기록·로그인·사진/폰트 저장 | Supabase (무료 요금제) | 0원 |
| 사이트 화면 올리기 | GitHub Pages 또는 Netlify | 0원 |
| 구글 문서·시트 불러오기 | Supabase Edge Function | 0원 (월 50만 회까지) |

설치 시간은 처음이면 30분 정도 걸려요.

---

## 폴더 안에 든 것

| 파일 | 하는 일 |
|---|---|
| `index.html` | 사이트 본체 |
| `config.js` | 내 Supabase 주소와 키를 적는 곳 (2단계) |
| `supabase/schema.sql` | 저장소 표와 권한 규칙 (3단계) |
| `supabase/functions/gdoc-export/index.ts` | 구글 문서·시트를 불러오는 함수 (4단계) |
| `.github/workflows/keepalive.yml` | (선택) 일시 정지 방지 (8단계) |

---

## 1단계. Supabase 프로젝트 만들기

1. https://supabase.com 에 가입해요. GitHub 계정으로 가입해도 돼요.
2. **New project**를 눌러 아래처럼 만들어요.
   - Name: 아무거나 (예: `trpg-home`)
   - Database Password: 아무 비밀번호 (따로 적어 두세요. 사이트에는 안 써요)
   - Region: **Northeast Asia (Seoul)**
   - Plan: **Free**
3. 만들어질 때까지 1~2분 기다려요.

## 2단계. 주소와 키를 config.js에 넣기

1. 프로젝트 화면 위쪽의 **Connect** 버튼, 또는 **Project Settings → API Keys**로 들어가요.
2. 아래 두 값을 복사해요.
   - **Project URL** (예: `https://abcdxyz.supabase.co`)
   - **anon public** 키 (`eyJ…`로 시작하는 긴 글자). 새 방식인 **Publishable key**(`sb_publishable_…`)가 보이면 그걸 써도 돼요.
3. `config.js`를 메모장으로 열어서 `SUPABASE_URL`과 `SUPABASE_ANON_KEY` 따옴표 안에 붙여넣고 저장해요.

> anon / publishable 키는 원래 공개용이라 사이트에 들어가도 괜찮아요.
> **service_role**이나 **secret** 키는 절대 넣지 마세요.

## 3단계. 저장소 만들기 (SQL 한 번 실행)

1. 왼쪽 메뉴 **SQL Editor → New query**로 들어가요.
2. `supabase/schema.sql` 파일 내용을 통째로 복사해서 붙여넣고 **Run**을 눌러요.
3. "Success. No rows returned"가 나오면 끝이에요. 여러 번 실행해도 괜찮아요.

이걸로 다음이 만들어져요.
- 홈 목록 표와 기록 표
- 사진·폰트용 파일 보관함 `site-files`
- "누구나 읽기, 주인만 쓰기" 규칙

## 4단계. 구글 문서 불러오기 함수 만들기

1. 왼쪽 메뉴 **Edge Functions → Deploy a new function → Via Editor**로 들어가요.
2. 함수 이름을 정확히 **`gdoc-export`**로 적어요.
3. 편집기 안의 기본 코드를 전부 지우고, `supabase/functions/gdoc-export/index.ts` 내용을 붙여넣어요.
4. **Deploy**를 눌러요. "Verify JWT"(JWT 확인)는 켜 둔 그대로 두세요. 로그인한 주인만 쓸 수 있게 해 주는 설정이에요.

> 이 함수는 **공개 링크로 공유된** 구글 문서만 읽을 수 있어요. 성향표 문서나 시트의 공유 설정을 **"링크가 있는 모든 사용자 · 뷰어"**로 바꿔 주세요.
> 문서를 공개하기 싫다면 사이트에서 **"파일 올리기"**를 쓰면 돼요. 시트는 .xlsx, 문서는 .md로 받아서 올려요.

## 5단계. 로그인 설정

1. **Authentication → Sign In / Providers → Email**로 들어가요.
2. **Confirm email**을 **끄고** 저장해요.
   - 무료 요금제의 기본 메일 발송은 프로젝트 팀원 주소로만 가요. 확인 메일을 켜 두면 다른 사람은 가입을 끝낼 수 없어요.
3. **Authentication → URL Configuration**의 **Site URL**에 6단계에서 생길 사이트 주소를 넣어요. 비밀번호 재설정 링크가 이 주소로 돌아와요.
   - 비밀번호 재설정 메일도 기본 발송으로는 **Supabase 가입 이메일로만** 와요. 사이트에도 같은 이메일로 가입하는 걸 추천해요.

## 6단계. 사이트 올리기 (둘 중 하나)

### A. GitHub Pages (추천 · 8단계 자동 접속도 같이 쓸 수 있어요)

1. https://github.com 에서 **New repository**를 눌러요. 이름은 예를 들어 `trpg-home`, 공개(Public)로 만들어요.
2. **Add file → Upload files**에 `index.html`, `config.js`, `README.md`, `supabase` 폴더를 끌어다 놓고 **Commit**을 눌러요.
   - `.github` 폴더는 웹 업로드에서 안 보일 수 있어요. 8단계를 쓸 때 따로 만들면 돼요.
3. **Settings → Pages → Build and deployment**에서 Source를 **Deploy from a branch**, Branch를 **main / (root)**로 정하고 Save를 눌러요.
4. 1~2분 뒤 `https://내아이디.github.io/trpg-home/` 주소가 생겨요.

### B. Netlify Drop (가장 간단)

1. https://app.netlify.com/drop 에 로그인해요. 로그인하지 않으면 사이트가 1시간 뒤 사라져요.
2. `index.html`과 `config.js`가 든 폴더를 통째로 끌어다 놓아요.
3. `https://이름.netlify.app` 주소가 생겨요. Site configuration에서 이름을 바꿀 수 있어요.

## 7단계. 내 홈 만들고 기존 기록 옮기기

1. 사이트를 열고 **내 홈 만들기**를 눌러요.
2. 이메일, 비밀번호, 홈 주소 이름(예: `tomomo`)을 정해요. 이제부터 내 홈 주소는 `…/?u=tomomo`예요.
3. **설정 → 데이터 관리 → 백업 불러오기**에서 함께 받은 `trpg-archive-backup-2026-12-17.json` 파일을 골라요.
   - 일정, 탐사자(그림 포함), 시나리오, 팔레트, 프로필, 직접 올린 폰트 2개(그리운 야옹엄마체, 제주돌담체)가 그대로 들어와요.
4. 성향표 시트 공유 설정을 "링크가 있는 모든 사용자 · 뷰어"로 바꾸고, **성향표** 탭에서 **동기화**를 눌러요. 시트가 원본 모양대로 다시 그려져요.
5. **설정 → 내 홈 주소 · 공유**의 링크를 복사해서 메인트에 걸면 끝이에요.

### 나 혼자만 쓰고 싶다면
- `config.js`의 `ALLOW_SIGNUP`을 `false`로 바꾸고 다시 올려요. 첫 화면의 "내 홈 만들기" 버튼이 사라져요.
- Supabase **Authentication → Sign In / Providers**에서 **Allow new users to sign up**을 꺼요. 이게 진짜 잠금이에요.
- 반대로 다른 사람들도 쓰게 하려면 둘 다 켜 두면 돼요. 무료 한도는 모두가 나눠 써요 (아래 참고).

## 8단계 (선택). 일시 정지 막기

Supabase 무료 프로젝트는 **일주일 동안 아무도 접속하지 않으면 일시 정지**돼요.
- 정지 일주일 전에 경고 메일이 와요.
- 정지돼도 데이터는 그대로예요. 대시보드에서 **Resume project**를 누르면 돌아와요. 1년 안에는 언제든 복구할 수 있어요.
- 방문자가 꾸준히 있으면 정지되지 않아요.

자동으로 막고 싶다면 (GitHub Pages를 쓰는 경우):
1. 저장소에서 **Add file → Create new file**을 누르고, 파일 이름을 `.github/workflows/keepalive.yml`로 정해요. `keepalive.yml` 내용을 붙여넣고 Commit을 눌러요.
2. **Settings → Secrets and variables → Actions → New repository secret**에 `SUPABASE_URL`, `SUPABASE_ANON_KEY`를 등록해요.
3. 그러면 3일마다 한 번 자동으로 접속해요. 단, 저장소에 60일 동안 아무 변화가 없으면 GitHub가 이 자동 실행을 멈춰요. 그때는 Actions 탭에서 다시 켜 주세요.

---

## 무료 한도 (Supabase Free 기준)

| 항목 | 한도 | 이 사이트 기준 체감 |
|---|---|---|
| 기록 저장 | 500 MB | 일정·탐사자 수만 건도 충분 |
| 파일 저장 (사진·폰트·시트 그림) | 1 GB | 한국어 폰트는 개당 2~10MB라 폰트를 가장 많이 차지해요 |
| 전송량 | 월 5 GB | 방문자 수천 명 정도 |
| 로그인 사용자 | 월 5만 명 | 다른 사람들도 쓰게 해도 넉넉해요 |

무료 요금제는 **자동 백업이 없어요.** 가끔 **설정 → 전체 백업**으로 파일을 받아 두세요.

## 자주 묻는 것

- **방문자도 로그인해야 하나요?** 아니요. 링크만 있으면 로그인 없이 볼 수 있어요.
- **방문자가 고칠 수 있나요?** 아니요. 편집 버튼이 보이지 않고, 저장소 규칙(RLS)이 주인 계정 외의 저장을 거절해요.
- **"홈을 불러오지 못했어요"가 떠요.** Supabase 프로젝트가 일시 정지됐을 수 있어요. 대시보드에서 Resume을 눌러 주세요.
- **시트 동기화가 "문서를 읽을 수 없어요"라고 해요.** 구글 시트의 공유 설정을 "링크가 있는 모든 사용자 · 뷰어"로 바꿔 주세요.
- **주소를 바꾸고 싶어요.** 설정 → 내 홈 주소 · 공유에서 바꿀 수 있어요. 예전 링크는 더 이상 열리지 않아요.
