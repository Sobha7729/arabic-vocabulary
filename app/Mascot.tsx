
"use client";

import { useState } from "react";

type MascotProps = {
  onClick: () => void;
};

export default function Mascot({ onClick }: MascotProps) {
  const [jumping, setJumping] = useState(false);

  function handleClick() {
  // 通知首页显示或隐藏耶奇的漫画气泡
  onClick();

  // 如果正在跳跃，就不重复触发跳跃动画
  if (jumping) return;

  setJumping(true);

  setTimeout(() => {
    setJumping(false);
  }, 900);
}

  return (
    <svg
      onClick={handleClick}
      className={`mascot-svg ${jumping ? "mascot-jumping" : ""}`}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 600 650"
      role="img"
      aria-label="绿色鹦鹉吉祥物"
    >
      <style>{`
        /* 平时轻柔上下浮动 */
        #parrot {
          animation: idle-bob 3.8s ease-in-out infinite;
          transform-box: view-box;
        }

        @keyframes idle-bob {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }

        /* 偶尔眨眼 */
        #eye {
          transform-box: fill-box;
          transform-origin: center;
          animation: blink 4.8s infinite;
        }

        @keyframes blink {
          0%, 44%, 48%, 100% { transform: scaleY(1); }
          46% { transform: scaleY(0.08); }
        }

        /* 跳跃时身体的动作 */
        .mascot-jumping #parrot {
          animation: jump-body 0.9s ease-in-out both;
        }

        @keyframes jump-body {
          0% { transform: translateY(0); }
          15% { transform: translateY(5px); }
          42% { transform: translateY(-30px); }
          65% { transform: translateY(-25px); }
          85% { transform: translateY(3px); }
          93% { transform: translateY(-4px); }
          100% { transform: translateY(0); }
        }

        /* 翅膀在最高处向外展开 */
        #wing {
          transform-box: view-box;
          transform-origin: 350px 286px;
        }

        .mascot-jumping #wing {
          animation: wing-open 0.9s ease-in-out both;
        }

        @keyframes wing-open {
  0%, 15%, 100% {
    transform: translate(-14px, 0) rotate(0deg);
  }
  42%, 65% {
    transform: translate(-14px, 0) rotate(45deg);
  }
  85%, 93% {
    transform: translate(-14px, 0) rotate(12deg);
  }
}

        /* 双脚分别围绕自身中心旋转 */
#foot-left,
#foot-right {
  transform-box: fill-box;
  transform-origin: center;
}

/* 双脚跳跃时向左收起 */
.mascot-jumping #foot-left {
  animation: foot-left-move 0.9s ease-in-out both;
}

.mascot-jumping #foot-right {
  animation: foot-right-move 0.9s ease-in-out both;
}

        @keyframes foot-left-move {
  0%, 15%, 100% {
    transform: translate(0, 0) rotate(0deg);
  }
  42%, 65% {
    transform: translate(-32px, 0) rotate(38deg);
  }
  85%, 93% {
    transform: translate(-3px, 0) rotate(15deg);
  }
}

@keyframes foot-right-move {
  0%, 15%, 100% {
    transform: translate(0, 0) rotate(0deg);
  }
  42%, 65% {
    transform: translate(-30px, 0) rotate(18deg);
  }
  85%, 93% {
    transform: translate(-4px, 0) rotate(8deg);
  }
}

        .mascot-svg {
          display: block;
          cursor: pointer;
          overflow: visible;
        }
      `}</style>

      <g id="parrot">
        {/* 尾巴 */}
        <path
          id="tail"
          d="M278 486 L118 620 Q105 632 110 610 L225 445 Z"
          fill="#238900"
        />

        {/* 身体和头部 */}
        <path
          id="body"
          d="M165 490
            L350 211
            C370 178 405 143 452 143
            C494 143 525 174 525 214
            C525 244 509 268 489 284
            C485 362 463 444 417 490
            C387 515 339 521 282 515 Z"
          fill="#9BD15A"
        />

        {/* 橙色颈环 */}
        <path
          id="collar"
          d="M350 211
            C367 239 393 263 424 278
            C448 290 472 294 490 286
            L483 306
            C460 311 435 303 414 292
            C382 276 357 251 340 226 Z"
          fill="#E85B24"
        />

        {/* 翅膀 */}
        <g id="wing" transform="translate(-14 0)">
          <path
            d="M165 505
              C228 430 294 320 350 286
              C390 261 440 280 455 322
              C472 369 441 414 397 444
              C337 485 244 508 165 505 Z"
            fill="#238900"
          />
        </g>

        {/* 嘴部 */}
        <path
          id="beak"
          transform="rotate(12 487 290) translate(0 -8)"
          d="M511 243
            C529 252 539 275 538 299
            C537 319 527 334 516 340
            C514 320 504 306 487 298
            C484 278 491 252 511 243 Z"
          fill="#E85B24"
        />

        {/* 眼睛 */}
        <g id="eye">
          <circle
            id="pupil"
            cx="461"
            cy="220"
            r="14"
            fill="#242424"
          />
        </g>

        {/* 左脚 */}
        <g id="foot-left">
          <ellipse
            cx="397"
            cy="520"
            rx="14"
            ry="31"
            transform="rotate(-38 397 520)"
            fill="#79664F"
          />
        </g>

        {/* 右脚 */}
        <g id="foot-right">
          <ellipse
            cx="450"
            cy="515"
            rx="14"
            ry="31"
            transform="rotate(-38 450 515)"
            fill="#79664F"
          />
        </g>
      </g>
    </svg>
  );
}
