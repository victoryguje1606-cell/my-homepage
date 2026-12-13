export type ProfilePhoto = {
  /** public 폴더 기준 경로. 예: "/profile.jpg" */
  src: string;
  alt: string;
  /** 원본 사진의 픽셀 크기 (세로 사진 권장, 예: 1200 x 1600) */
  width: number;
  height: number;
};

/**
 * 첫 화면 오른쪽에 들어갈 실제 인물 사진.
 * 자연광에서 찍은 세로 사진을 public/ 에 넣고 아래처럼 채우면 첫 화면이 2단으로 바뀝니다.
 *
 * export const profilePhoto: ProfilePhoto | null = {
 *   src: "/profile.jpg",
 *   alt: "변경민 변호사",
 *   width: 1200,
 *   height: 1600,
 * };
 *
 * 사진이 없을 때는 null로 두세요. 임의의 인물 이미지는 넣지 않습니다.
 */
export const profilePhoto: ProfilePhoto | null = {
  src: "/profile.jpg",
  alt: "흰 재킷을 입고 미소 짓는 변경민 변호사",
  width: 1200,
  height: 1800,
};
