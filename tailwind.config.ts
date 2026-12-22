import type { Config } from "tailwindcss";

// 대시보드/인터뷰 화면은 genie-site 화면을 옮겨 왔고 Tailwind 클래스로 작성되어 있다.
// 디자인은 발아(Bara_Care)를 따르도록, 그 화면들이 쓰는 색 이름을 발아 팔레트로 다시 정의한다.
const baraGreen = {
  50: "#f3f7f2",
  100: "#e7efe6",
  200: "#d0e0d1",
  300: "#adc7b0",
  400: "#89a48f",
  500: "#6f9278",
  600: "#4f7a5c",
  700: "#315f47",
  800: "#284d3a",
  900: "#213c2f",
  950: "#16291f",
};
const baraNeutral = {
  50: "#f7f9f4",
  100: "#eff2ec",
  200: "#e5e9e1",
  300: "#d3dacf",
  400: "#a7b2a8",
  500: "#869286",
  600: "#697a6f",
  700: "#506557",
  800: "#3a4d42",
  900: "#253b32",
  950: "#18271f",
};
const baraYellow = {
  50: "#fdf9ef",
  100: "#fbf1d9",
  200: "#f6e3b4",
  300: "#f1d49d",
  400: "#e7c781",
  500: "#d9ad55",
  600: "#c08f3a",
  700: "#9b6f2e",
  800: "#7d592a",
  900: "#664a26",
  950: "#3a2812",
};

const config: Config = {
  // 홈(src/app/page.tsx)은 시안 CSS를 그대로 쓰므로 Tailwind 대상에서 제외한다.
  // (예: 홈의 "btn outline" 클래스에 Tailwind의 .outline 유틸리티가 붙지 않도록)
  content: [
    "./src/app/dashboard/**/*.{ts,tsx}",
    "./src/app/interview/**/*.{ts,tsx}",
    "./src/components/Drawbox.tsx",
    "./src/components/rollpaper/**/*.{ts,tsx}",
  ],
  corePlugins: {
    // Tailwind 기본 reset은 홈 화면 스타일을 바꾸므로 끄고, globals.css에서 .dash-shell 안에만 적용한다.
    preflight: false,
    // 홈에서 쓰는 .container(시안 CSS)와 충돌하지 않도록 끈다.
    container: false,
  },
  theme: {
    extend: {
      screens: {
        tablet: "768px",
        desktop: "1440px",
      },
      colors: {
        gray: baraNeutral,
        slate: baraNeutral,
        blue: baraGreen,
        indigo: baraGreen,
        purple: baraGreen,
        violet: baraGreen,
        green: baraGreen,
        emerald: baraGreen,
        teal: baraGreen,
        amber: baraYellow,
        orange: baraYellow,
        deepmoss: "#315f47",
        orangeish: "#e7c781",
        enamel: "#edf4ed",
        genie: {
          purple: "#315f47",
          yellow: "#e7c781",
          lavender: "#f7f9f4",
        },
      },
      maxWidth: {
        content: "1180px",
      },
    },
  },
  plugins: [],
};

export default config;
