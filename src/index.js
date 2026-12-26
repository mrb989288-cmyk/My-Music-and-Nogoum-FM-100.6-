const DEFAULT_DB = {
  channels: [
    {
      id: "ch-nogoum",
      name: "نجوم إف إم 100.6 الرسمية",
      cat: "راديو وبودكاست",
      desc: "البث الرسمي، كواليس الاستوديو، وحوارات النجوم.",
      subs: 184200,
      views: 540200,
      color: "linear-gradient(135deg, #e11d48, #7c3aed)",
      subscribed: true,
    },
    {
      id: "ch-mymusic",
      name: "MyMusic FM - عمرو دياب",
      cat: "موسيقى وأغاني",
      desc: "مختارات الهضبة، جلسات ليلية، وقوائم تشغيل عالية الجودة.",
      subs: 42100,
      views: 128500,
      color: "linear-gradient(135deg, #4f46e5, #e11d48)",
      subscribed: false,
    },
  ],
  posts: [
    {
      id: "p-1",
      author: "نجوم إف إم 100.6 الرسمية",
      channelId: "ch-nogoum",
      tag: "إذاعة",
      time: "الآن",
      text: "تم إطلاق MyMusic FM & نجوم إف إم 100.6 رسمياً! اكتب اسم الأغنية أو القناة التي تريد دعمها في التعليقات.",
      media: "",
      likes: 184,
      liked: false,
      views: 1240,
      comments: [{ user: "مستمع 100.6", text: "إطلاق قوي وممتاز!" }],
    },
    {
      id: "p-2",
      author: "MyMusic FM - عمرو دياب",
      channelId: "ch-mymusic",
      tag: "موسيقى",
      time: "منذ 20 دقيقة",
      text: "أنشئ قناتك الآن وانشر الفيديوهات والريلز لزيادة المشاهدات والأرباح داخل الشبكة.",
      media: "",
      likes: 96,
      liked: false,
      views: 830,
      comments: [],
    },
  ],
  reels: [
    {
      id: "r-1",
      title: "كواليس عيش صباحك 100.6",
      channel: "نجوم إف إم 100.6 الرسمية",
      desc: "لقطات حصرية من داخل الاستوديو في القاهرة.",
      views: 14200,
      likes: 910,
    },
    {
      id: "r-2",
      title: "مختارات الهضبة - MyMusic FM",
      channel: "MyMusic FM - عمرو دياب",
      desc: "مقتطفات سريعة من أحدث القوائم.",
      views: 8900,
      likes: 640,
    },
  ],
  payouts: [],
};

const STREAM_SOURCES = {
  nogoum: [
    "https://ice1.somafm.com/groovesalad-128-mp3",
    "https://ice1.somafm.com/beatblender-128-mp3",
  ],
  diab: [
    "https://ice1.somafm.com/beatblender-128-mp3",
    "https://ice1.somafm.com/lush-128-mp3",
  ],
  tarab: [
    "https://ice1.somafm.com/lush-128-mp3",
    "https://ice1.somafm.com/groovesalad-128-mp3",
  ],
};

let memoryState = structuredClone(DEFAULT_DB);

async function ensureD1(env) {
  if (!env?.DB) return false;
  await env.DB.batch([
    env.DB.prepare("CREATE TABLE IF NOT EXISTS app_state (id TEXT PRIMARY KEY, payload TEXT NOT NULL)"),
    env.DB.prepare("INSERT OR IGNORE INTO app_state (id, payload) VALUES ('main', ?1)").bind(JSON.stringify(DEFAULT_DB)),
  ]);
  return true;
}

async function readState(env) {
  if (await ensureD1(env)) {
    const row = await env.DB.prepare("SELECT payload FROM app_state WHERE id = 'main'").first();
    if (row?.payload) return JSON.parse(row.payload);
  }
  return memoryState;
}

async function writeState(env, nextState) {
  memoryState = nextState;
  if (await ensureD1(env)) {
    await env.DB.prepare("UPDATE app_state SET payload = ?1 WHERE id = 'main'").bind(JSON.stringify(nextState)).run();
  }
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

const HTML = `<!DOCTYPE html>
<html lang="
