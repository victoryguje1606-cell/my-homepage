import Image from "next/image";
import { profilePhoto } from "./profile-photo";
import { LivingPortrait } from "./living/living-portrait";
import { LivingIllustration } from "./living/living-illustration";
import { BackgroundMusic } from "./music/background-music";
import {
  Art,
  ClassicalMusic,
  HealthyFood,
  Movies,
  WeightTraining,
  Yoga,
} from "./hobby-illustrations";

const navItems = [
  { href: "#work", label: "워커홀릭" },
  { href: "#hobbies", label: "소확행" },
  { href: "#family", label: "가족" },
  { href: "#firm", label: "구제" },
];

const firmAreas = [
  "이혼",
  "위자료",
  "재산분할",
  "양육권",
  "상간소",
  "상속",
  "형사",
  "학폭",
];

const practiceAreas = ["이혼", "형사"];

const YOUTUBE_URL = "https://www.youtube.com/@%EB%B3%80%EB%B3%80TV"; // @변변TV

const familyImages = [
  {
    scene: "together",
    src: "/family-together.jpg",
    alt: "햇살 드는 침대 위에서 함께 웃는 네 가족 일러스트",
    width: 1760,
    height: 893,
    className: "family-photo family-photo--wide",
    sizes: "(min-width: 1160px) 1064px, 100vw",
  },
  {
    scene: "daughter",
    src: "/family-daughter.jpg",
    alt: "꽃무늬 원피스를 입고 뒤돌아보는 딸 일러스트",
    width: 1086,
    height: 1448,
    className: "family-photo family-photo--tall",
    sizes: "(min-width: 768px) 45vw, 100vw",
  },
  {
    scene: "proud",
    src: "/family-proud-day-v2.jpg",
    alt: "부산대 과학영재교육원 최종합격 안내문을 들고 기뻐하는 딸 일러스트",
    width: 1254,
    height: 1254,
    className: "family-photo family-photo--square",
    sizes: "(min-width: 768px) 55vw, 100vw",
  },
] as const;

const favorites = [
  { label: "클래식 음악", Illustration: ClassicalMusic },
  { label: "영화", Illustration: Movies },
  { label: "미술", Illustration: Art },
  { label: "웨이트 트레이닝", Illustration: WeightTraining },
  { label: "요가", Illustration: Yoga },
  { label: "건강한 식단", Illustration: HealthyFood },
];

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">
        본문 바로가기
      </a>

      <header className="site-header">
        <div className="container header-inner">
          <a className="brand" href="#top" aria-label="변경민 홈으로">
            변경민
          </a>
          <nav aria-label="주요 메뉴">
            <ul className="nav-list">
              {navItems.map((item) => (
                <li key={item.href}>
                  <a className="nav-link" href={item.href}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <main id="main">
        {/* 첫 화면: 인물 인터뷰 특집 표지 */}
        <section
          id="top"
          className={`hero${profilePhoto ? " hero--photo" : ""}`}
          aria-labelledby="hero-name"
        >
          <div className="container hero-inner">
            <div className="hero-text">
              <p className="kicker">Interview</p>
              <h1 id="hero-name" className="hero-name">
                변경민
              </h1>
              <p className="hero-tagline">이혼 후의 삶을 생각하는 변호사</p>
              <p className="hero-role">법무법인 구제 대표변호사</p>
              <a className="button" href="#work">
                저를 소개합니다
                <span className="button-arrow" aria-hidden="true">
                  ↓
                </span>
              </a>
            </div>

            {profilePhoto && (
              <LivingPortrait
                src={profilePhoto.src}
                alt={profilePhoto.alt}
                width={profilePhoto.width}
                height={profilePhoto.height}
                sizes="(min-width: 900px) 420px, 100vw"
                maskSrc="/portrait/profile-mask.png"
              />
            )}
          </div>

          <div className="container">
            <p className="hero-meta">
              <span>사법고시 출신</span>
              <span>법조경력 17년차</span>
              <span>이혼·형사·학폭</span>
              <span>법무법인 구제</span>
            </p>
          </div>
        </section>

        {/* 01 워커홀릭 */}
        <section id="work" className="section" aria-labelledby="work-title">
          <div className="container work-grid">
            <div>
              <p className="section-no">01</p>
              <h2 id="work-title" className="section-title">
                워커홀릭
              </h2>
              <p className="work-lead">
                안녕하세요. 부산에서 이혼·형사·학폭 사건을 다루는 변경민
                변호사입니다.
              </p>
              <p className="body-text">
                법무법인 구제의 대표변호사로서, 이혼, 재산분할, 친권·양육권 등
                가족의 삶이 달라지는 인생의 전환점에 필수적인 법률 조력을
                합니다.
              </p>
              <p className="body-text">
                자녀들이 겪게 되는 위기 상황에서 학폭 처분부터 생기부
                기재까지 섬세하게 케어합니다.
              </p>
              <p className="body-text">
                형사 문제는 초반부터 확실하게 밀착 케어하여 골든타임을 놓치지
                않도록 조력합니다.
              </p>
            </div>

            <div className="practice">
              <h3 className="practice-label">전문 분야</h3>
              <ol className="practice-list">
                {practiceAreas.map((area, i) => (
                  <li key={area} className="practice-item">
                    <span className="practice-no" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="practice-name">{area}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* 02 변변TV */}
        <section
          id="tv"
          className="section section--mint tv"
          aria-labelledby="tv-title"
        >
          <div className="container tv-inner">
            <p className="section-no">02</p>
            <h2 id="tv-title" className="tv-title">
              변변TV
            </h2>
            <p className="tv-channel">
              유튜브 채널 · 변경민의 변호했수다
            </p>

            <a
              className="tv-banner"
              href={YOUTUBE_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Image
                src="/byunbyun-tv-banner.jpg"
                alt="변변TV 유튜브 채널로 이동 (새 창). 배너: ‘부산 이혼 전문 변호사 변경민의 변호했수다, 법률지식정보채널’ 문구와 변경민 변호사"
                width={952}
                height={246}
                sizes="(min-width: 960px) 880px, 100vw"
              />
            </a>

            <blockquote className="tv-quote">
              이혼은 당신의 잘못이 아닙니다.
            </blockquote>

            <p className="tv-text">
              변변TV에서는 일상에서 마주하는 법률 이야기를 알기 쉽게
              전합니다.
            </p>

            <dl className="tv-stats">
              <div>
                <dt>구독자</dt>
                <dd>
                  <span className="tv-stat-num">2.43만</span>명
                </dd>
              </div>
              <div>
                <dt>채널</dt>
                <dd>
                  <a
                    className="tv-handle"
                    href={YOUTUBE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    @변변TV
                    <span className="sr-only"> (새 창)</span>
                  </a>
                </dd>
              </div>
              <div>
                <dt>분야</dt>
                <dd>법률지식정보채널</dd>
              </div>
            </dl>
            <p className="tv-note">구독자 수는 2026년 12월 기준입니다.</p>

            <a
              className="button tv-button"
              href={YOUTUBE_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              변변TV 보러 가기
              <span className="button-arrow" aria-hidden="true">
                ↗
              </span>
              <span className="sr-only"> (새 창)</span>
            </a>
          </div>
        </section>

        {/* 03 소확행 */}
        <section id="hobbies" className="section" aria-labelledby="hobbies-title">
          <div className="container">
            <p className="section-no">03</p>
            <h2 id="hobbies-title" className="section-title">
              소확행
            </h2>

            <div className="qa">
              <p className="question">
                <span className="q-mark" aria-hidden="true">
                  Q.
                </span>
                일 바깥에서는 어떤 시간을 보내세요?
              </p>
              <p className="answer">
                저는 클래식 음악을 듣고, 영화와 미술을 즐겨요. 웨이트
                트레이닝과 요가로 몸을 움직이고, 건강한 식단을 챙기는 일도
                좋아해요.
              </p>
            </div>

            <ul className="favorites" aria-label="소확행 목록">
              {favorites.map(({ label, Illustration }) => (
                <li key={label} className="favorite">
                  <Illustration className="favorite-art" />
                  <span className="favorite-label">{label}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 04 가족과 함께 */}
        <section
          id="family"
          className="section section--family"
          aria-labelledby="family-title"
        >
          <div className="container">
            <p className="section-no">04</p>
            <h2 id="family-title" className="section-title">
              가족과 함께
            </h2>

            <p className="question">
              <span className="q-mark" aria-hidden="true">
                Q.
              </span>
              집에서는 어떤 모습인가요?
            </p>
            <blockquote className="family-quote">
              <p>남편과 두 딸이 있어요.</p>
              <p>
                일터에서는 변호사로, 집에서는 두 딸의 엄마로 살아가요.
              </p>
            </blockquote>

            <div className="family-gallery">
              {familyImages.map((img) => (
                <LivingIllustration
                  key={img.src}
                  scene={img.scene}
                  className={img.className}
                  src={img.src}
                  alt={img.alt}
                  width={img.width}
                  height={img.height}
                  sizes={img.sizes}
                />
              ))}
            </div>
          </div>
        </section>

        {/* 05 법무법인 구제 */}
        <section
          id="firm"
          className="section section--mint"
          aria-labelledby="firm-title"
        >
          <div className="container firm-grid">
            <div>
              <p className="section-no">05</p>
              <h2 id="firm-title" className="firm-logo">
                <Image
                  src="/brand/guje-logo.png"
                  alt="법무법인 구제 LAWFIRM GUJE"
                  width={1200}
                  height={297}
                  sizes="(min-width: 900px) 400px, 85vw"
                />
              </h2>
              <p className="firm-slogan">
                당신의 성공이 곧, 우리의 성공입니다.
              </p>

              <h3 className="practice-label firm-areas-label">업무 분야</h3>
              <ul className="firm-areas">
                {firmAreas.map((area) => (
                  <li key={area}>{area}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="practice-label">사무소</h3>
              <ul className="offices">
                <li className="office">
                  <p className="office-name">
                    거제역 <span className="office-tag">본점</span>
                  </p>
                  <p className="office-line">
                    <span className="metro metro--3">3호선</span>
                    <span className="metro metro--east">동해선</span>
                    거제역
                  </p>
                  <p className="office-text">
                    부산 연제구 법원남로15번길 6, 101호
                    <br />
                    (거제동, 은하빌딩)
                  </p>
                  <p className="office-text office-sub">
                    거제역 3호선 6번 출구, 동해선 10번 출구 (법원 방향)
                  </p>
                </li>
                <li className="office">
                  <p className="office-name">
                    부산역 <span className="office-tag">지점</span>
                  </p>
                  <p className="office-line">
                    <span className="metro metro--1">1호선</span>
                    부산역
                  </p>
                  <p className="office-text">
                    부산 동구 충장대로 190
                    <br />
                    (롯데캐슬 드메르)
                  </p>
                </li>
              </ul>

            <dl className="firm-info">
              <div>
                <dt>대표전화</dt>
                <dd>
                  <a href="tel:0515061606">051-506-1606</a>
                  <br />
                  <a href="tel:01033161606">010-3316-1606</a>
                </dd>
              </div>
              <div>
                <dt>이메일</dt>
                <dd>
                  <a href="mailto:victoryguje@naver.com">
                    victoryguje@naver.com
                  </a>
                </dd>
              </div>
              <div>
                <dt>홈페이지</dt>
                <dd>
                  <a
                    href="https://lawbyeon.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    lawbyeon.com
                    <span className="sr-only"> (새 창)</span>
                  </a>
                </dd>
              </div>
              <div>
                <dt>카카오톡</dt>
                <dd>
                  <a
                    href="https://pf.kakao.com/_jxdcxob"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    변호사변경민 채널
                    <span className="sr-only"> (새 창)</span>
                  </a>
                </dd>
              </div>
            </dl>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container">
          <p>변경민 · 법무법인 구제</p>
        </div>
      </footer>

      <BackgroundMusic />
    </>
  );
}
