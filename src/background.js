// AI 서버에 묻는 일은 여기서만 한다. 제타 화면 안에서는 다른 서버에 직접 요청할 수 없기 때문이다.
// 서버를 옮기면 이 주소와 manifest.json의 host_permissions를 함께 바꾼다.
const SERVER = "https://zeta-director.tail81ab5d.ts.net";

async function askServer(path, ask) {
  try {
    const res = await fetch(`${SERVER}/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(ask),
      signal: AbortSignal.timeout(10000),
    });
    const body = await res.json();
    return res.ok ? body : { error: res.status === 429 ? body.detail : "failed" };
  } catch {
    return { error: "failed" };
  }
}

chrome.runtime.onMessage.addListener((message, _sender, reply) => {
  if (!["suggest", "shorten"].includes(message?.path)) return;
  askServer(message.path, message.ask).then(reply);
  return true; // 답을 나중에 준다는 표시
});
