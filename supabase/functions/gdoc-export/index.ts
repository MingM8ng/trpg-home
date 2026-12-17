// gdoc-export: 공개 링크로 공유된 Google 문서/시트를 내려받아 미니홈에 전달하는 함수
// Supabase 대시보드 > Edge Functions > Deploy a new function > Via Editor 에서
// 함수 이름을 gdoc-export 로 정하고, 이 파일 내용을 통째로 붙여넣은 뒤 Deploy 하세요.
// 주소를 직접 받지 않고 문서 ID만 받아서, 아무 사이트나 대신 열어주는 통로로 쓰일 수 없어요.

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Expose-Headers": "x-file-name",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

function fileName(res: Response): string {
  const cd = res.headers.get("content-disposition") || "";
  const star = /filename\*=UTF-8''([^;]+)/i.exec(cd);
  if (star) return star[1];
  const plain = /filename="?([^";]+)"?/i.exec(cd);
  return plain ? encodeURIComponent(plain[1]) : "";
}

async function grab(url: string): Promise<Response | null> {
  const res = await fetch(url, { redirect: "follow" });
  const type = res.headers.get("content-type") || "";
  // 비공개 문서는 Google 로그인 화면(HTML)으로 돌려보냄
  if (!res.ok || type.includes("text/html")) return null;
  return res;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  try {
    const { kind, id } = await req.json();
    if (typeof id !== "string" || !/^[A-Za-z0-9_-]{20,100}$/.test(id)) return json({ error: "bad_id" }, 400);
    if (kind !== "sheet" && kind !== "doc") return json({ error: "bad_kind" }, 400);

    let res: Response | null;
    let type: string;
    if (kind === "sheet") {
      res = await grab(`https://docs.google.com/spreadsheets/d/${id}/export?format=xlsx`);
      type = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    } else {
      res = await grab(`https://docs.google.com/document/d/${id}/export?format=md`);
      if (!res) res = await grab(`https://docs.google.com/document/d/${id}/export?format=txt`);
      type = "text/plain; charset=utf-8";
    }
    if (!res) return json({ error: "not_public" }, 403);

    const buf = await res.arrayBuffer();
    if (buf.byteLength > 15_000_000) return json({ error: "too_large" }, 413);
    return new Response(buf, { headers: { ...CORS, "Content-Type": type, "x-file-name": fileName(res) } });
  } catch (e) {
    return json({ error: String((e as Error)?.message || e) }, 500);
  }
});
