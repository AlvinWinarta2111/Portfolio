import { useId, useState, type CSSProperties } from "react";
import { checkNumbers } from "@/lib/numberLock";

/*
 * Drawings for the projects at Sampoerna Kayoe. Photos and screens of the company stay inside the company, so these show
 * the idea with made-up data. In a card they are still, in an opened project the visitor can try them (`live`).
 */

/** Knots and splits. The grain in veneer-*.webp is drawn to bend around them. */
const DEFECTS = [
  "M390 241Q394 250 395 260Q395 271 382 276Q369 281 360 290Q352 299 338 296Q324 294 311 291Q299 289 286 284Q274 279 271 269Q269 259 268 250Q267 240 276 233Q285 226 290 217Q296 208 310 206Q323 204 336 206Q349 208 362 211Q376 213 381 223Q385 232 390 241Z",
  "M1097 573Q1091 585 1089 595Q1087 605 1084 616Q1081 628 1064 629Q1047 631 1035 638Q1023 644 1007 645Q991 645 981 636Q970 627 962 619Q955 611 947 603Q940 595 935 584Q931 574 937 564Q944 554 957 549Q971 544 982 537Q993 530 1008 527Q1023 524 1037 529Q1051 534 1064 539Q1078 544 1090 553Q1102 561 1097 573Z",
  "M662 465Q663 470 661 475Q660 479 656 484Q652 489 644 489Q636 489 631 486Q625 483 620 479Q616 475 615 470Q615 465 620 461Q625 457 630 453Q636 450 643 452Q650 455 655 457Q661 460 662 465Z",
  "M487 176Q470 172 487 169Q504 167 521 164Q538 161 555 164Q572 166 590 162Q607 158 624 158Q641 158 658 154Q675 150 692 154Q709 157 726 153Q743 148 760 151Q778 154 795 154Q812 154 829 158Q846 162 863 166Q880 170 863 172Q846 173 829 172Q812 172 795 175Q778 178 760 180Q743 183 726 182Q709 182 692 183Q675 183 658 181Q641 180 624 184Q607 189 590 189Q572 188 555 185Q538 181 521 181Q504 180 487 176Z",
  "M127 646Q110 644 127 641Q144 638 161 636Q178 635 195 634Q212 633 230 632Q247 632 264 629Q281 626 298 626Q315 625 332 627Q349 629 366 630Q383 631 400 628Q418 625 435 629Q452 632 469 636Q486 639 503 641Q520 644 503 645Q486 647 469 646Q452 644 435 647Q418 650 400 647Q383 644 366 645Q349 647 332 644Q315 642 298 645Q281 649 264 648Q247 648 230 648Q212 648 195 649Q178 651 161 650Q144 649 127 646Z",
  "M945 306Q930 303 945 301Q960 300 975 299Q990 298 1005 297Q1020 296 1035 292Q1050 288 1065 289Q1080 289 1095 288Q1110 287 1125 288Q1140 289 1155 287Q1170 285 1185 288Q1200 290 1215 291Q1230 292 1245 292Q1260 291 1275 295Q1290 298 1275 300Q1260 302 1245 302Q1230 302 1215 302Q1200 301 1185 302Q1170 302 1155 305Q1140 308 1125 308Q1110 308 1095 311Q1080 313 1065 311Q1050 309 1035 308Q1020 308 1005 310Q990 311 975 310Q960 308 945 306Z",
];
const Defects = () => <svg viewBox="0 0 1400 840" preserveAspectRatio="xMidYMid slice">{DEFECTS.map((d) => <path key={d} d={d} />)}</svg>;

/** The putty roller: left of it the knots are filled, right of it they are still open. */
export function PuttyVisual({ live = false }: { live?: boolean }) {
  const [x, setX] = useState(46);
  return (
    <div className="visual putty" style={live ? ({ "--x": `${x}%` } as CSSProperties) : undefined}>
      <img src="/img/veneer-760.webp" srcSet="/img/veneer-760.webp 760w, /img/veneer-1400.webp 1400w" sizes="(min-width: 561px) 45vw, 92vw" width={1400} height={840} alt="" loading="lazy" decoding="async" />
      <div className="putty__open" aria-hidden="true"><Defects /></div>
      <div className="putty__filled" aria-hidden="true"><Defects /></div>
      <div className="putty__roller" aria-hidden="true" />
      {live && <input type="range" min={3} max={97} value={x} onChange={(e) => setX(Number(e.target.value))} aria-label="Roller position" aria-valuetext={`${x}% of the sheet is filled`} />}
    </div>
  );
}

// A made-up project: planned progress per week, and what was reported up to week 6.
const PLAN = [0, 2, 6, 12, 21, 33, 47, 61, 73, 82, 89, 94, 97, 99, 100];
const DONE = [0, 2, 5, 10, 18, 29, 42];
const WEEK = 7;
const X = (week: number) => 90 + (week / 14) * 980;
const Y = (pct: number) => 660 - (pct / 100) * 430;
const curve = (points: number[]) => points.map((p, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(p).toFixed(1)}`).join("");

/** The progress curve of the weekly review: plan against what the vendor reported. */
export function TrackerVisual({ live = false }: { live?: boolean }) {
  const [done, setDone] = useState(54);
  const id = useId(), gap = PLAN[WEEK] - done, points = [...DONE, done];
  const state = gap > 0 ? `${gap} ${gap === 1 ? "point" : "points"} behind` : gap < 0 ? `${-gap} ${gap === -1 ? "point" : "points"} ahead` : "On plan";
  const drawing = (
    <div className="visual tracker" {...(live ? { role: "img", "aria-label": `Progress curve of a sample project. Week ${WEEK}: planned ${PLAN[WEEK]}%, finished ${done}%.` } : { "aria-hidden": true })}>
      <svg viewBox="0 0 1160 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {[0, 25, 50, 75, 100].map((p) => <line key={p} x1={X(0)} x2={X(14)} y1={Y(p)} y2={Y(p)} className="tracker__grid" />)}
        <path d={`${curve(points)}L${X(WEEK)} ${Y(0)}L${X(0)} ${Y(0)}Z`} className="tracker__area" />
        <path d={curve(PLAN)} className="tracker__plan" />
        <line x1={X(WEEK)} x2={X(WEEK)} y1={Y(PLAN[WEEK])} y2={Y(done)} className="tracker__gap" />
        <circle cx={X(WEEK)} cy={Y(PLAN[WEEK])} r={7} className="tracker__target" />
        <path d={curve(points)} pathLength={1} className="tracker__done" />
        <circle cx={X(WEEK)} cy={Y(done)} r={13} className="tracker__dot" />
      </svg>
      <dl aria-hidden="true"><div><dt>Planned</dt><dd>{PLAN[WEEK]}%</dd></div><div><dt>Finished</dt><dd>{done}%</dd></div></dl>
      <span className={gap > 0 ? "tracker__state" : "tracker__state tracker__state--ok"} aria-hidden="true">{state}</span>
      <span className="tracker__week" aria-hidden="true">Week {WEEK} of 14</span>
    </div>
  );
  if (!live) return drawing;
  return (
    <>
      {drawing}
      <label className="try" htmlFor={id}><span>Work finished</span><input id={id} type="range" min={DONE[6]} max={75} value={done} onChange={(e) => setDone(Number(e.target.value))} /><output>{done}%</output></label>
    </>
  );
}

/** A price in Mandarin, once with a lost zero and once right. */
export function NumbersVisual() {
  return (
    <div className="visual numbers" aria-hidden="true">
      <span className="numbers__source" lang="zh-Hans">15万</span>
      <div>
        <p className="numbers__wrong"><s>15,000</s><small>One zero lost</small></p>
        <p className="numbers__right"><b>150,000</b><small>Numbers match</small></p>
      </div>
    </div>
  );
}

const SOURCE = "机器总价15万元，需要2台电机，交货期45天。";
const RIGHT = "The machine costs 150,000 yuan, needs 2 motors and ships in 45 days.";
const WRONG = "The machine costs 15,000 yuan, needs 2 motors and ships in 45 days.";

/** The number check of PlyTranslate, running in the page on text the visitor can change. */
export function NumberCheck() {
  const [text, setText] = useState(WRONG);
  const id = useId(), { ok, numbers, extra } = checkNumbers(SOURCE, text);
  const lines = [
    ...numbers.filter((n) => !n.found).map((n) => `${n.text === String(n.value) ? "" : `${n.text} is `}${n.value.toLocaleString("en-US")}: missing from the translation.`),
    ...extra.map((x) => `${x}: not in the original.`),
  ];
  return (
    <div className="check">
      <p lang="zh-Hans">{SOURCE}</p>
      <label htmlFor={id}>Translation, change it if you like</label>
      <textarea id={id} rows={3} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
      <div className="check__buttons">
        <button type="button" className={text === WRONG ? "filter filter--active" : "filter"} aria-pressed={text === WRONG} onClick={() => setText(WRONG)}>Lose a zero</button>
        <button type="button" className={text === RIGHT ? "filter filter--active" : "filter"} aria-pressed={text === RIGHT} onClick={() => setText(RIGHT)}>Right number</button>
      </div>
      <div className="check__result" aria-live="polite">
        <strong className={ok ? "" : "check__bad"}>{ok ? "All numbers match" : "Check the numbers"}</strong>
        {lines.map((l, i) => <span key={i}>{l}</span>)}
      </div>
    </div>
  );
}
