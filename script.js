// ✅ GitHub API 연동용
const REPO_OWNER = "YOUR_GITHUB_USERNAME"; // 🔸 여기에 본인 깃허브 아이디
const REPO_NAME = "ropang-orders";         // 🔸 저장소 이름
const FILE_PATH = "orders.json";           // 🔸 JSON 경로
const TOKEN = "YOUR_GITHUB_TOKEN";         // 🔸 personal access token (repo 권한 필요)

// 현재 시각 포맷
function getDate() {
  const d = new Date();
  return `${d.getFullYear()}-${(d.getMonth()+1)
    .toString().padStart(2,"0")}-${d.getDate().toString().padStart(2,"0")} ${d.getHours()}:${d.getMinutes()}`;
}

// 주문 저장
async function saveOrder(order) {
  const url = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${FILE_PATH}`;
  const headers = {
    "Authorization": `token ${TOKEN}`,
    "Content-Type": "application/json",
  };

  // 기존 orders.json 읽기
  const getRes = await fetch(url, { headers });
  const data = await getRes.json();
  const sha = data.sha;
  let orders = [];
  if (data.content) {
    const decoded = atob(data.content);
    orders = JSON.parse(decoded);
  }

  // 새 주문 추가
  orders.push(order);

  // base64 인코딩 후 저장
  const updatedContent = btoa(JSON.stringify(orders, null, 2));
  const body = {
    message: "New order added",
    content: updatedContent,
    sha,
  };

  const putRes = await fetch(url, {
    method: "PUT",
    headers,
    body: JSON.stringify(body),
  });

  if (putRes.ok) alert("✅ 주문이 성공적으로 등록되었습니다!");
  else alert("❌ 주문 저장 실패! Token 또는 Repo 설정 확인 필요");
}

// 주문 내역 불러오기
async function loadOrders(callback) {
  const url = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${FILE_PATH}`;
  const res = await fetch(url);
  const data = await res.json();
  if (!data.content) return callback([]);
  const decoded = atob(data.content);
  callback(JSON.parse(decoded));
}
