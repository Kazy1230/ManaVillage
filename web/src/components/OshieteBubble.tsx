import OshieteBubbleClient, { type BubbleTalk } from "@/components/OshieteBubbleClient";
import { PEOPLE, TALKS } from "@/lib/oshiete/talks";

const AV: Record<string, string> = { boy: "/oshiete/av_boy_jh.png", girl: "/oshiete/av_girl_hs.png", man: "/oshiete/av_man.png" };

// 英語学習のページの右下に出す「おしえて英語」の小さなチャット。
// トークのデータ全体(大きい)はブラウザに送らず、生徒と質問の文だけを渡す
export default function OshieteBubble({ loggedIn }: { loggedIn: boolean }) {
  const talks: BubbleTalk[] = TALKS.map((t) => {
    const p = PEOPLE[t.who];
    return { name: p.name + p.honorific, profile: p.profile, color: p.color, av: AV[p.av], q: t.q[t.q.length - 1] };
  });
  return <OshieteBubbleClient talks={talks} loggedIn={loggedIn} />;
}
