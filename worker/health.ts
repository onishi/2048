/**
 * monitor.wagaya.org 向けの共通ヘルスチェック規格（Monitor Health Check Protocol v1）に
 * 沿ったレスポンスを返す。仕様: https://github.com/onishi/monitor/blob/main/SPEC.md#22
 */
export async function checkHealth(env: Env): Promise<Response> {
  const now = new Date().toISOString();

  let assetsOk = true;
  let message = "静的アセットの取得に成功";
  try {
    const res = await env.ASSETS.fetch(new Request("https://2048.wagaya.org/index.html"));
    if (!res.ok) {
      assetsOk = false;
      message = `静的アセットの取得に失敗: HTTP ${res.status}`;
    }
  } catch (err) {
    assetsOk = false;
    message = `静的アセットの取得に失敗: ${err instanceof Error ? err.message : String(err)}`;
  }

  const status = assetsOk ? "ok" : "critical";

  const body = {
    protocol_version: "1.0",
    service: { id: "2048", name: "2048 AI", environment: "production" },
    generated_at: now,
    status,
    checks: [
      {
        id: "web-root",
        type: "web",
        name: "静的アセット配信",
        status,
        message,
        checked_at: now,
      },
    ],
    alert_urls: [
      {
        label: "Cloudflare Workers ダッシュボード",
        url: "https://dash.cloudflare.com/?to=/:account/workers/services/view/2048-ai",
      },
      { label: "GitHub リポジトリ", url: "https://github.com/onishi/2048" },
      { label: "Claude Code で直す", url: "https://claude.ai/code?prompt=%E7%9B%A3%E8%A6%96%E3%81%A7%E7%95%B0%E5%B8%B8%E3%81%8C%E5%87%BA%E3%81%A6%E3%81%84%E3%81%BE%E3%81%99%E3%80%82%E5%8E%9F%E5%9B%A0%E3%82%92%E8%AA%BF%E3%81%B9%E3%81%A6%E7%9B%B4%E3%81%97%E3%81%A6&repositories=onishi/2048&environment=dev" },
    ],
  };

  return Response.json(body, { status: 200 });
}
