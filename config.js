/*
  TRPG 미니홈 설정 파일
  설치 가이드 2단계에서 복사한 값 두 개를 아래 따옴표 안에 붙여넣으세요.
  anon(public) 키는 공개해도 되는 키예요. 실제 보호는 저장소 규칙(schema.sql)이 맡아요.
  service_role 키는 절대 여기에 넣지 마세요.
*/
window.TRPG_CONFIG = {
  SUPABASE_URL: "https://ekbqdjrhhegzrmqhbjff.supabase.co/rest/v1/",
  SUPABASE_ANON_KEY: "sb_publishable_-qv-c3o-fuWjv_L0ZMRa1w_7EmAiJKo",

  // 첫 화면에 보이는 사이트 이름
  SITE_TITLE: "TRPG 미니홈",

  // false로 바꾸면 '내 홈 만들기'(회원가입) 버튼이 사라져요.
  // 나 혼자만 쓰려면 가입 후 false로 바꾸고, Supabase에서도 새 가입을 꺼 주세요 (가이드 7단계).
  ALLOW_SIGNUP: true,

  // 구글 문서 가져오기 함수 이름 (가이드 4단계와 같아야 해요)
  EXPORT_FUNCTION: "gdoc-export"
};
