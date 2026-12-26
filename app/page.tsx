
"use client";

import { useEffect, useState } from "react";
import vocabulary from "../data/vocabulary.json";
import Mascot from "./Mascot";
import ParrotChat from "./ParrotChat";
import parrotFacts from "../data/parrotFacts";

export default function Home() {
    // 控制耶奇旁边的漫画气泡
  const [showParrotBubble, setShowParrotBubble] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [currentFact, setCurrentFact] = useState(parrotFacts[0]);
  const [flippedId, setFlippedId] = useState<number | null>(null);
  const [selectedLesson, setSelectedLesson] = useState("全部课时");
  const [searchTerm, setSearchTerm] = useState("");
  const [mode, setMode] = useState<
  "vocabulary" | "random" | "course" | "quiz" | "wrong" | "favorite"
>("vocabulary");

const [quizSource, setQuizSource] = useState<
  "random" | "course" | "wrong"
>("random");

const [selectedCourse, setSelectedCourse] = useState("全部课时");

const [courseWords, setCourseWords] = useState<typeof vocabulary>([]);

const [courseIndex, setCourseIndex] = useState(0);
const [courseFlipped, setCourseFlipped] = useState(false);
const [quizQuestions, setQuizQuestions] = useState<typeof vocabulary>([]);
const [quizOptions, setQuizOptions] = useState<string[]>([]);
const [quizIndex, setQuizIndex] = useState(0);
const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
const [correctCount, setCorrectCount] = useState(0);
const [quizFinished, setQuizFinished] = useState(false);
// 每次练习的成绩记录
const [practiceHistory, setPracticeHistory] = useState<
  {
    date: string;
    correct: number;
    total: number;
    source: "random" | "course" | "wrong";
  }[]
>([]);

// 标记成绩记录是否已经读取完成
const [historyLoaded, setHistoryLoaded] = useState(false);
// 控制练习记录的展开和收起
const [showPracticeHistory, setShowPracticeHistory] = useState(false);
// 控制每课学习进度的展开和收起
const [showLessonProgress, setShowLessonProgress] = useState(false);
// 错题本：保存答错单词的 ID
const [wrongWordIds, setWrongWordIds] = useState<string[]>([]);
// 收藏夹：保存已收藏单词的 ID
const [favoriteWordIds, setFavoriteWordIds] = useState<string[]>([]);

// 标记收藏记录是否已经读取完成
const [favoritesLoaded, setFavoritesLoaded] = useState(false);

// 从浏览器读取以前保存的收藏记录
useEffect(() => {
  const savedFavorites = localStorage.getItem(
    "arabic-vocabulary-favorites"
  );

  if (savedFavorites) {
    try {
      const parsedFavorites = JSON.parse(savedFavorites);

      if (Array.isArray(parsedFavorites)) {
        setFavoriteWordIds(
          parsedFavorites.filter(
            (id): id is string => typeof id === "string"
          )
        );
      }
    } catch {
      console.error("收藏记录读取失败");
    }
  }

  setFavoritesLoaded(true);
}, []);

// 收藏记录发生变化时，自动保存到浏览器
useEffect(() => {
  if (!favoritesLoaded) return;

  localStorage.setItem(
    "arabic-vocabulary-favorites",
    JSON.stringify(favoriteWordIds)
  );
}, [favoriteWordIds, favoritesLoaded]);

// 标记错题记录是否已经读取完成
const [wrongWordsLoaded, setWrongWordsLoaded] = useState(false);

// 从浏览器读取以前保存的错题
useEffect(() => {
  const savedWrongWords = localStorage.getItem(
    "arabic-vocabulary-wrong-words"
  );

  if (savedWrongWords) {
    try {
      const parsedWrongWords = JSON.parse(savedWrongWords);

      if (Array.isArray(parsedWrongWords)) {
        setWrongWordIds(
          parsedWrongWords.filter(
            (id): id is string => typeof id === "string"
          )
        );
      }
    } catch {
      console.error("错题记录读取失败");
    }
  }

  setWrongWordsLoaded(true);
}, []);

// 错题记录发生变化时自动保存
useEffect(() => {
  if (!wrongWordsLoaded) return;

  localStorage.setItem(
    "arabic-vocabulary-wrong-words",
    JSON.stringify(wrongWordIds)
  );
}, [wrongWordIds, wrongWordsLoaded]);
// 从浏览器读取以前的练习记录
useEffect(() => {
  const savedHistory = localStorage.getItem(
    "arabic-vocabulary-history"
  );

  if (savedHistory) {
    try {
      const parsedHistory = JSON.parse(savedHistory);

      if (Array.isArray(parsedHistory)) {
        setPracticeHistory(parsedHistory);
      }
    } catch {
      console.error("练习记录读取失败");
    }
  }

  setHistoryLoaded(true);
}, []);

// 练习记录变化时自动保存
useEffect(() => {
  if (!historyLoaded) return;

  localStorage.setItem(
    "arabic-vocabulary-history",
    JSON.stringify(practiceHistory)
  );
}, [practiceHistory, historyLoaded]);
// 已经学习过的单词 ID
const [learnedWordIds, setLearnedWordIds] = useState<string[]>([]);

// 标记本地学习记录是否已经读取完成
const [progressLoaded, setProgressLoaded] = useState(false);

// 从浏览器读取之前保存的学习记录
useEffect(() => {
  const savedProgress = localStorage.getItem("arabic-vocabulary-progress");

  if (savedProgress) {
    try {
      const parsedProgress = JSON.parse(savedProgress);

      if (Array.isArray(parsedProgress)) {
        setLearnedWordIds(
          parsedProgress.filter(
            (id): id is string => typeof id === "string"
          )
        );
      }
    } catch {
      console.error("学习记录读取失败");
    }
  }

  setProgressLoaded(true);
}, []);

// 学习记录发生变化时，自动保存到浏览器
useEffect(() => {
  if (!progressLoaded) return;

  localStorage.setItem(
    "arabic-vocabulary-progress",
    JSON.stringify(learnedWordIds)
  );
}, [learnedWordIds, progressLoaded]);
// 自动提取所有课时，并按数字顺序排列
const lessons = [
  ...new Set(
    vocabulary
      .map((item) => item.lesson)
      .filter((lesson): lesson is string => typeof lesson === "string")
  ),
].sort((a, b) =>
  a.localeCompare(b, undefined, { numeric: true })
);
// 当前选择课时的全部单词
const selectedCourseWords = vocabulary.filter(
  (item) =>
    selectedCourse === "全部课时" ||
    item.lesson === selectedCourse
);

// 当前选择课时已经学过的单词数量
const selectedCourseLearnedCount = selectedCourseWords.filter(
  (item) => learnedWordIds.includes(String(item.id))
).length;
// 网站整体学习统计
const totalWordCount = vocabulary.length;

const totalLearnedCount = vocabulary.filter(
  (item) => learnedWordIds.includes(String(item.id))
).length;

const totalUnlearnedCount = totalWordCount - totalLearnedCount;

const totalLearningPercentage =
  totalWordCount === 0
    ? 0
    : Math.round((totalLearnedCount / totalWordCount) * 100);

// 记录当前正在学习的单词
const markCurrentWordLearned = () => {
  const currentWord = courseWords[courseIndex];

  if (!currentWord) return;

  const wordId = String(currentWord.id);

  setLearnedWordIds((previous) =>
    previous.includes(wordId)
      ? previous
      : [...previous, wordId]
  );
};

// 根据选择的课时筛选单词
// 去除阿拉伯语附加符号，方便搜索
const normalizeArabic = (text: string) => {
  return text
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .trim()
    .toLowerCase();
};

const filteredVocabulary = vocabulary.filter((item) => {
  // 课时筛选
  const matchesLesson =
    selectedLesson === "全部课时" ||
    item.lesson === selectedLesson;

  // 去除首尾空格
  const keyword = searchTerm.trim();

  // 判断输入的是阿拉伯语还是其他文字
  const isArabicSearch = /[\u0600-\u06FF]/.test(keyword);

  // 阿拉伯语搜索：只搜索阿语单词
  // 中文搜索：只搜索中文释义和例句翻译
  const matchesSearch =
    !keyword ||
    (isArabicSearch
      ? normalizeArabic(item.word ?? "") === normalizeArabic(keyword)
      : (item.meaning ?? "").toLowerCase().includes(keyword.toLowerCase()) ||
        (item.exampleTranslation ?? "").toLowerCase().includes(keyword.toLowerCase()));

    return matchesLesson && matchesSearch;
});

// 从词库中筛选出所有错题
const wrongWords = vocabulary.filter((item) =>
  wrongWordIds.includes(String(item.id))
);
// 从词库中筛选出所有收藏的单词
const favoriteWords = vocabulary.filter((item) =>
  favoriteWordIds.includes(String(item.id))
);

// 收藏或取消收藏单词
const toggleFavorite = (wordId: number) => {
  const id = String(wordId);

  setFavoriteWordIds((previous) =>
    previous.includes(id)
      ? previous.filter((itemId) => itemId !== id)
      : [...previous, id]
  );
};
// 随机开始一轮练习
// 准备一轮四选一练习
const prepareQuiz = (
  sourceWords: typeof vocabulary,
  source: "random" | "course" | "wrong"
) => {
  // 只使用有阿语单词和中文释义的词条
  const availableWords = sourceWords.filter(
    (item) => item.word && item.meaning
  );

  // 使用 Fisher-Yates 算法打乱词库
  const shuffled = [...availableWords];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  // 随机抽取最多10个单词
  const questions = shuffled.slice(0, 10);

  if (questions.length === 0) {
    return;
  }

  setQuizQuestions(questions);
  setQuizOptions(getQuizOptions(questions[0]));
  setQuizIndex(0);
  setSelectedAnswer(null);
  setCorrectCount(0);
  setQuizFinished(false);
  setQuizSource(source);
  setMode("quiz");
};

// 开始随机抽查
const startQuiz = () => {
  prepareQuiz(vocabulary, "random");
};
// 开始错题重练
const startWrongQuiz = () => {
  if (wrongWords.length === 0) {
    return;
  }

  prepareQuiz(wrongWords, "wrong");
};

// 开始课程学习
const startCourseStudy = () => {
  const words = vocabulary.filter(
    (item) =>
      selectedCourse === "全部课时" ||
      item.lesson === selectedCourse
  );

  setCourseWords(words);
  setCourseIndex(0);
  setFlippedId(null);
  setMode("course");
};

// 开始本课四选一练习
const startCourseQuiz = () => {
  prepareQuiz(courseWords, "course");
};

// 获取当前题目的四个选项
const getQuizOptions = (question: (typeof vocabulary)[number]) => {
  const wrongAnswers = vocabulary
    .filter(
      (item) =>
        item.meaning &&
        item.word !== question.word &&
        item.meaning !== question.meaning
    )
    .map((item) => item.meaning as string);

  // 去重并随机打乱错误选项
  const uniqueWrongAnswers = [...new Set(wrongAnswers)].sort(
    () => Math.random() - 0.5
  );

  // 一个正确答案加三个错误答案
  return [
    question.meaning as string,
    ...uniqueWrongAnswers.slice(0, 3),
  ].sort(() => Math.random() - 0.5);
};

// 选择答案
const handleAnswer = (answer: string) => {
  if (selectedAnswer !== null) return;

  setSelectedAnswer(answer);

  const currentQuestion = quizQuestions[quizIndex];
  const wordId = String(currentQuestion.id);

  if (answer === currentQuestion.meaning) {
    setCorrectCount((count) => count + 1);

    // 错题重练时，答对的单词自动移出错题本
    if (quizSource === "wrong") {
      setWrongWordIds((previous) =>
        previous.filter((id) => id !== wordId)
      );
    }
  } else {
    // 回答错误，将单词加入错题本
    setWrongWordIds((previous) =>
      previous.includes(wordId)
        ? previous
        : [...previous, wordId]
    );
  }
};

// 进入下一题
// 进入下一题
const nextQuestion = () => {
  if (quizIndex + 1 >= quizQuestions.length) {
    // 保存本轮练习成绩
    const newRecord = {
      date: new Date().toLocaleString(),
      correct: correctCount,
      total: quizQuestions.length,
      source: quizSource,
    };

    setPracticeHistory((previous) => [
      ...previous,
      newRecord,
    ]);

    // 显示练习完成页面
    setQuizFinished(true);
  } else {
    setQuizOptions(getQuizOptions(quizQuestions[quizIndex + 1]));
    setQuizIndex((index) => index + 1);
    setSelectedAnswer(null);
  }
};

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12">
      <div className="mx-auto max-w-5xl">

        <header className="flex justify-end text-right">
  <div>
    <h1 className="text-3xl font-bold text-slate-800">
      Arabic Vocabulary
    </h1>
    <p className="mt-2 text-slate-500">
      阿拉伯语词汇学习平台
    </p>
  </div>
</header>
{/* 整体学习进度 */}
<section className="relative mt-8 rounded-2xl bg-white p-6 pt-10 shadow-sm">
 <div className="absolute left-8 top-0 w-48 -translate-y-[calc(75%+7px)]">
  <div className="relative">
    <Mascot
      onClick={() => {
        setCurrentFact((previousFact) => {
          const availableFacts = parrotFacts.filter(
            (fact) => fact !== previousFact
          );

          return availableFacts[
            Math.floor(Math.random() * availableFacts.length)
          ];
        });

        setShowParrotBubble(true);
      }}
    />

    <ParrotChat
  bubbleVisible={showParrotBubble}
  fact={currentFact}
  isOpen={isChatOpen}
      onOpen={() => {
        setIsChatOpen(true);
        setShowParrotBubble(false);
      }}
      onClose={() => {
        setIsChatOpen(false);
      }}
    />
  </div>
</div>

  <h2 className="text-lg font-bold text-slate-800">
    我的学习进度
  </h2>

  <div className="mt-5 grid grid-cols-3 gap-4 text-center">
    <div className="rounded-xl bg-emerald-50 p-4">
      <p className="text-2xl font-bold text-emerald-700">
        {totalLearnedCount}
      </p>
      <p className="mt-1 text-xs text-slate-500">
        已学习
      </p>
    </div>

    <div className="rounded-xl bg-slate-50 p-4">
      <p className="text-2xl font-bold text-slate-700">
        {totalUnlearnedCount}
      </p>
      <p className="mt-1 text-xs text-slate-500">
        待学习
      </p>
    </div>

    <div className="rounded-xl bg-blue-50 p-4">
      <p className="text-2xl font-bold text-blue-700">
        {totalWordCount}
      </p>
      <p className="mt-1 text-xs text-slate-500">
        词库总量
      </p>
    </div>
  </div>

  <div className="mt-6">
    <div className="mb-2 flex items-center justify-between text-sm">
      <span className="font-medium text-slate-700">
        总体完成率
      </span>
      <span className="font-semibold text-emerald-600">
        {totalLearningPercentage}%
      </span>
    </div>

    <div className="h-3 overflow-hidden rounded-full bg-slate-100">
      <div
        className="h-full rounded-full bg-emerald-500 transition-all duration-500"
        style={{ width: `${totalLearningPercentage}%` }}
      />
    </div>
  </div>
</section>
{/* 每课学习进度 */}
<section className="mt-6">
  <button
    type="button"
    onClick={() => setShowLessonProgress(!showLessonProgress)}
    className="flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-white px-6 py-5 text-left shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50"
  >
    <div>
      <h2 className="font-bold text-slate-800">
        各课学习进度
      </h2>

      <p className="mt-1 text-sm text-slate-400">
        共 {lessons.length} 课 · 查看每课完成情况
      </p>
    </div>

    <span className="text-sm font-medium text-emerald-600">
      {showLessonProgress ? "收起 ▲" : "查看进度 ▼"}
    </span>
  </button>

  {showLessonProgress && (
    <div className="mt-3 rounded-2xl bg-white p-6 shadow-sm">
      <div className="space-y-5">
        {lessons.map((lesson) => {
          const lessonWords = vocabulary.filter(
            (item) => item.lesson === lesson
          );

          const learnedCount = lessonWords.filter(
            (item) => learnedWordIds.includes(String(item.id))
          ).length;

          const percentage =
            lessonWords.length === 0
              ? 0
              : Math.round(
                  (learnedCount / lessonWords.length) * 100
                );

          return (
            <div key={lesson}>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-700">
                  第 {lesson} 课
                </span>

                <span className="text-xs text-slate-500">
                  {learnedCount} / {lessonWords.length}
                  {" · "}
                  {percentage}%
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  )}
</section>
{/* 最近练习记录 */}
<section className="mt-6">
  <button
    type="button"
    onClick={() => setShowPracticeHistory(!showPracticeHistory)}
    className="flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-white px-6 py-5 text-left shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50"
  >
    <div>
      <h2 className="font-bold text-slate-800">
        最近练习记录
      </h2>

      <p className="mt-1 text-sm text-slate-400">
        共完成 {practiceHistory.length} 次练习
      </p>
    </div>

    <span className="text-sm font-medium text-emerald-600">
      {showPracticeHistory ? "收起 ▲" : "查看记录 ▼"}
    </span>
  </button>

  {showPracticeHistory && (
    <div className="mt-3 rounded-2xl bg-white p-6 shadow-sm">
      {practiceHistory.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-400">
          暂无练习记录，完成一次练习后将在这里显示。
        </p>
      ) : (
        <div className="space-y-3">
          {practiceHistory
            .slice()
            .reverse()
            .slice(0, 5)
            .map((record, index) => (
              <div
                key={`${record.date}-${index}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4"
              >
                <div>
                  <p className="font-semibold text-slate-800">
                    {record.source === "random"
  ? "随机抽查"
  : record.source === "course"
    ? "课程练习"
    : "错题重练"}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {record.date}
                  </p>
                </div>

                <div className="text-right">
                  <p className="font-bold text-emerald-600">
                    {record.correct} / {record.total}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    正确率：
                    {record.total === 0
                      ? 0
                      : Math.round(
                          (record.correct / record.total) * 100
                        )}%
                  </p>
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  )}
</section>
        <div className="mt-10 mb-8 flex flex-wrap gap-3">
  <button
    type="button"
    onClick={() => setMode("vocabulary")}

    className={`rounded-xl px-5 py-3 text-sm font-semibold transition ${
      mode === "vocabulary"
        ? "bg-emerald-600 text-white"
        : "bg-white text-slate-600 border border-slate-200"
    }`}
  >
    我的词库
  </button>

  <button
    type="button"
    onClick={startQuiz}
    className={`rounded-xl px-5 py-3 text-sm font-semibold transition ${
      mode === "quiz" && quizSource === "random"
        ? "bg-emerald-600 text-white"
        : "bg-white text-slate-600 border border-slate-200"
    }`}
  >
    随机抽查
  </button>
  <button
  type="button"
  onClick={() => setMode("wrong")}
  className={`rounded-xl px-5 py-3 text-sm font-semibold transition ${
    mode === "wrong"
      ? "bg-emerald-600 text-white"
      : "bg-white text-slate-600 border border-slate-200"
  }`}
>
  错题本（{wrongWordIds.length}）
</button>
<button
  type="button"
  onClick={() => setMode("favorite")}
  className={`rounded-xl px-5 py-3 text-sm font-semibold transition ${
    mode === "favorite"
      ? "bg-emerald-600 text-white"
      : "bg-white text-slate-600 border border-slate-200"
  }`}
>
  我的收藏（{favoriteWordIds.length}）
</button>

  <button
    type="button"
    onClick={() => {
      setCourseWords([]);
      setCourseIndex(0);
      setCourseFlipped(false);
      setMode("course");
    }}
    className={`rounded-xl px-5 py-3 text-sm font-semibold transition ${
      mode === "course" || (mode === "quiz" && quizSource === "course")
        ? "bg-emerald-600 text-white"
        : "bg-white text-slate-600 border border-slate-200"
    }`}
  >
    课程学习
  </button>
</div>
{mode === "vocabulary" && (
<section className="mt-10">
  <h2 className="mb-2 text-xl font-bold text-slate-800">
    我的词库
  </h2>

  <p className="mb-6 text-sm text-slate-500">
    点击单词卡片，查看详细释义。
  </p>

  {/* 课时筛选 */}
  <div className="mb-6 flex flex-wrap items-center gap-4">
    <label className="text-sm font-medium text-slate-700">
      选择课时：
      <select
        value={selectedLesson}
        onChange={(e) => setSelectedLesson(e.target.value)}
        className="ml-3 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm outline-none focus:border-emerald-500"
      >
        <option value="全部课时">全部课时</option>

        {lessons.map((lesson) => (
          <option key={lesson} value={lesson}>
            第 {lesson} 课
          </option>
        ))}
      </select>
    </label>

    <span className="text-sm text-slate-500">
      共 {filteredVocabulary.length} 个单词
    </span>
  </div>

  {/* 单词搜索框 */}
  <div className="mb-6">
    <input
      type="text"
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
      placeholder="搜索阿拉伯语单词或中文释义..."
      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
    />
  </div>

  {/* 单词卡片 */}
 <div className="grid gap-6 sm:grid-cols-2">

  {filteredVocabulary.map((item) => {
              const isFlipped = flippedId === item.id;
              const isFavorite = favoriteWordIds.includes(String(item.id));

              return (
                <div key={item.id} className="relative">
  <button
    type="button"
    onClick={() =>
      setFlippedId(isFlipped ? null : item.id)
    }
    className="h-72 w-full text-left [perspective:1000px]"
    aria-label={`查看单词 ${item.word} 的释义`}
  >
                  <div
                    className="relative h-full w-full rounded-2xl transition-transform duration-700 [transform-style:preserve-3d]"
                    style={{
                      transform: isFlipped
                        ? "rotateY(180deg)"
                        : "rotateY(0deg)",
                    }}
                  >

                    {/* 卡片正面 */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-white p-6 shadow-sm [backface-visibility:hidden]">
                      <span className="text-xs font-medium tracking-widest text-emerald-600">
                        TAP TO FLIP
                      </span>

                      <p
                        dir="rtl"
                        className="mt-8 text-4xl font-bold text-slate-800"
                      >
                        {item.word}
                      </p>

                      <p className="mt-6 text-sm text-slate-400">
                        点击查看中文释义
                      </p>
                    </div>

                    {/* 卡片背面 */}
                    <div
                      className="absolute inset-0 flex flex-col items-center justify-center overflow-y-auto rounded-2xl bg-emerald-700 p-6 text-white shadow-sm [backface-visibility:hidden]"
                      style={{ transform: "rotateY(180deg)" }}
                    >
                      <p className="text-2xl font-bold">
                        {item.meaning}
                      </p>

                      <p className="mt-3 text-sm text-emerald-100">
                        {item.type}
                      </p>

                      <div className="mt-5 w-full border-t border-emerald-500 pt-4 text-center">
                        <p className="text-xs text-emerald-200">
                          例句
                        </p>

                        <p dir="rtl" className="mt-2 text-lg">
                          {item.example ?? "暂无例句"}
                        </p>

                        <p className="mt-2 text-sm text-emerald-100">
                          {item.exampleTranslation ?? ""}
                        </p>
                      </div>

                      <p className="mt-4 text-xs text-emerald-200">
                        再次点击返回
                      </p>
                    </div>

                  </div>
                </button>
                  <button
    type="button"
    onClick={() => toggleFavorite(item.id)}
    className={`absolute right-3 top-3 z-10 rounded-full bg-white px-3 py-2 text-xl shadow-sm transition hover:scale-110 ${
  isFavorite ? "text-yellow-400" : "text-gray-400"
}`}
    aria-label={isFavorite ? "取消收藏" : "收藏单词"}
    title={isFavorite ? "取消收藏" : "收藏单词"}
  >
    {isFavorite ? "★" : "☆"}
  </button>
</div>
              );
            })}

          </div>
                </section>
        )}
{/* 错题本 */}
{mode === "wrong" && (
  <section className="mt-10">
    <div className="mb-6 flex items-center justify-between">
  <div>
    <h2>我的错题本</h2>
    <p>共收录 {wrongWords.length} 个错题</p>
  </div>

  {wrongWords.length > 0 && (
    <button
      onClick={startWrongQuiz}
      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
    >
      重新练习
    </button>
  )}
</div>

    {wrongWords.length === 0 ? (
      <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
        <p className="text-lg font-semibold text-slate-700">
          暂时没有错题
        </p>

        <p className="mt-2 text-sm text-slate-400">
          在随机练习或课程练习中答错的单词会自动出现在这里。
        </p>
      </div>
    ) : (
      <div className="grid gap-6 sm:grid-cols-2">
        {wrongWords.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl bg-white p-6 shadow-sm"
          >
            <p
              dir="rtl"
              className="text-3xl font-bold text-slate-800"
            >
              {item.word}
            </p>

            <p className="mt-4 text-xl font-semibold text-emerald-700">
              {item.meaning}
            </p>

            <p className="mt-2 text-sm text-slate-500">
              {item.type}
            </p>

            <div className="mt-5 border-t border-slate-100 pt-4">
              <p className="text-xs text-slate-400">
                例句
              </p>

              <p dir="rtl" className="mt-2 text-lg text-slate-700">
                {item.example ?? "暂无例句"}
              </p>

              <p className="mt-2 text-sm text-slate-500">
                {item.exampleTranslation ?? ""}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                setWrongWordIds((previous) =>
                  previous.filter(
                    (id) => id !== String(item.id)
                  )
                )
              }
              className="mt-5 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-500 transition hover:border-emerald-300 hover:text-emerald-600"
            >
              移出错题本
            </button>
          </div>
        ))}
      </div>
    )}
  </section>
)}
{/* 收藏夹 */}
{mode === "favorite" && (
  <section className="mt-10">
    <div className="mb-6">
      <h2 className="text-xl font-bold text-slate-800">
        我的收藏
      </h2>

      <p className="mt-2 text-sm text-slate-500">
        共收藏 {favoriteWords.length} 个单词
      </p>
    </div>

    {favoriteWords.length === 0 ? (
      <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
        <p className="text-lg font-semibold text-slate-700">
          收藏夹还是空的
        </p>

        <p className="mt-2 text-sm text-slate-400">
          在我的词库中点击星星，即可收藏单词。
        </p>
      </div>
    ) : (
      <div className="space-y-6">
        {favoriteWords.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl bg-white p-6 shadow-sm"
          >
            {/* 基本信息 */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <p
                  dir="rtl"
                  className="text-3xl font-bold text-slate-800"
                >
                  {item.word}
                </p>

                <p className="mt-3 text-xl font-semibold text-emerald-700">
                  {item.meaning}
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  课时：{item.lesson}
                  {item.type ? ` · 词性：${item.type}` : ""}
                </p>
              </div>

              <button
                type="button"
                onClick={() => toggleFavorite(item.id)}
                className="text-2xl text-yellow-400 transition hover:scale-110"
                title="取消收藏"
                aria-label="取消收藏"
              >
                ★
              </button>
            </div>

            {item.arabicDefinition && (
              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="text-xs text-slate-400">
                  阿拉伯语释义
                </p>

                <p dir="rtl" className="mt-2 text-lg text-slate-700">
                  {item.arabicDefinition}
                </p>
              </div>
            )}

            {/* 例句 */}
            {(item.example || item.exampleTranslation) && (
              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="text-xs text-slate-400">
                  例句
                </p>

                <p dir="rtl" className="mt-2 text-lg text-slate-700">
                  {item.example}
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  {item.exampleTranslation}
                </p>
              </div>
            )}

            {/* 词根与复数 */}
            {(item.plural || item.rootLetters || item.root || item.raw?.["词根"]) && (
              <div className="mt-5 border-t border-slate-100 pt-4">
                <h3 className="font-semibold text-slate-800">
                  词根与复数
                </h3>

                {item.plural && (
                  <p className="mt-3 text-sm text-slate-600">
                    复数：
                    <span dir="rtl" className="text-lg">
                      {item.plural}
                    </span>
                  </p>
                )}

                {item.rootLetters && (
                  <p className="mt-2 text-sm text-slate-600">
                    根字母：
                    <span dir="rtl" className="text-lg">
                      {item.rootLetters}
                    </span>
                  </p>
                )}

                {item.root && (
                  <p className="mt-2 text-sm text-slate-600">
                    词根：
                    <span dir="rtl" className="text-lg">
                      {item.root}
                    </span>
                  </p>
                )}

                {item.raw?.["词根"] && !item.root && (
                  <p className="mt-2 text-sm text-slate-600">
                    词根：
                    <span dir="rtl" className="text-lg">
                      {item.raw["词根"]}
                    </span>
                  </p>
                )}
              </div>
            )}

            {/* 动词变位 */}
            {item.verbForms && (
              <div className="mt-5 border-t border-slate-100 pt-4">
                <h3 className="font-semibold text-slate-800">
                  动词变位
                </h3>

                {item.verbForms.past &&
  Object.entries(item.verbForms.past).length > 0 && (
  <div className="mt-4">
    <h4 className="mb-3 text-sm font-semibold text-emerald-700">
      过去时
    </h4>

    <div className="overflow-x-auto">
      <table
        dir="rtl"
        className="w-full min-w-[600px] border-collapse text-center text-sm"
      >
        <thead>
          <tr className="bg-emerald-50 text-emerald-800">
            <th className="border border-emerald-100 p-3">第三人称阳性</th>
            <th className="border border-emerald-100 p-3">第三人称阴性</th>
            <th className="border border-emerald-100 p-3">第二人称阳性</th>
            <th className="border border-emerald-100 p-3">第二人称阴性</th>
            <th className="border border-emerald-100 p-3">第一人称</th>
          </tr>
        </thead>

        <tbody>
          {[
            {
              number: "单数",
              forms: [
                ["هو", item.word],
                ["هي", item.verbForms.past["هي"]],
                ["أنتَ", item.verbForms.past["أنتَ"]],
                ["أنتِ", item.verbForms.past["أنتِ"]],
                ["أنا", item.verbForms.past["أنا"]],
              ],
            },
            {
              number: "双数",
              forms: [
                ["هما", item.verbForms.past["هما"]],
                ["هما", item.verbForms.past["هما(ن)"]],
                ["أنتما", item.verbForms.past["أنتما"]],
                ["أنتما", item.verbForms.past["أنتما(ن)"]],
                ["", ""],
              ],
            },
            {
              number: "复数",
              forms: [
                ["هم", item.verbForms.past["هم"]],
                ["هن", item.verbForms.past["هن"]],
                ["أنتم", item.verbForms.past["أنتم"]],
                ["أنتن", item.verbForms.past["أنتن"]],
                ["نحن", item.verbForms.past["نحن"]],
              ],
            },
          ].map((row) => (
            <tr key={row.number}>
              {row.forms.map(([person, form], index) => (
                <td
                  key={index}
                  className="border border-slate-200 p-3"
                >
                  {person && (
                    <>
                      <p className="mb-1 text-xs text-slate-400">
                        {person}
                      </p>
                      <p
                        dir="rtl"
                        className="text-lg font-medium text-slate-800"
                      >
                        {form}
                      </p>
                    </>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
)}

{item.verbForms.present &&
  Object.entries(item.verbForms.present).length > 0 && (
    <div className="mt-5">
      <h4 className="mb-3 text-sm font-semibold text-emerald-700">
        现在时
      </h4>

      <div className="overflow-x-auto">
        <table
          dir="rtl"
          className="w-full min-w-[600px] border-collapse text-center text-sm"
        >
          <thead>
            <tr className="bg-emerald-50 text-emerald-800">
              <th className="border border-emerald-100 p-3">第三人称阳性</th>
              <th className="border border-emerald-100 p-3">第三人称阴性</th>
              <th className="border border-emerald-100 p-3">第二人称阳性</th>
              <th className="border border-emerald-100 p-3">第二人称阴性</th>
              <th className="border border-emerald-100 p-3">第一人称</th>
            </tr>
          </thead>

          <tbody>
            {[
              {
                number: "单数",
                forms: [
                  ["هو", item.verbForms.present["هو"]],
                  ["هي", item.verbForms.present["هي"]],
                  ["أنتَ", item.verbForms.present["أنتَ"]],
                  ["أنتِ", item.verbForms.present["أنتِ"]],
                  ["أنا", item.verbForms.present["أنا"]],
                ],
              },
              {
                number: "双数",
                forms: [
                  ["هما", item.verbForms.present["هما"]],
                  ["هما", item.verbForms.present["هما(ن)"]],
                  ["أنتما", item.verbForms.present["أنتما"]],
                  ["أنتما", item.verbForms.present["أنتما(ن)"]],
                  ["", ""],
                ],
              },
              {
                number: "复数",
                forms: [
                  ["هم", item.verbForms.present["هم"]],
                  ["هن", item.verbForms.present["هن"]],
                  ["أنتم", item.verbForms.present["أنتم"]],
                  ["أنتن", item.verbForms.present["أنتن"]],
                  ["نحن", item.verbForms.present["نحن"]],
                ],
              },
            ].map((row) => (
              <tr key={row.number}>
                {row.forms.map(([person, form], index) => (
                  <td
                    key={index}
                    className="border border-slate-200 p-3"
                  >
                    {person && (
                      <>
                        <p className="mb-1 text-xs text-slate-400">
                          {person}
                        </p>
                        <p
                          dir="rtl"
                          className="text-lg font-medium text-slate-800"
                        >
                          {form}
                        </p>
                      </>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )}
                </div>
            )}
          </div>
        ))}
      </div>
    )}
  </section>
)}
        {mode === "quiz" && (
          <section className="mt-10 rounded-2xl bg-white p-6 shadow-sm sm:p-10">

            {!quizFinished ? (
              <>
                {/* 练习标题和进度 */}
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-slate-800">
                    词汇选择练习
                  </h2>

                  <span className="text-sm text-slate-500">
                    {quizIndex + 1} / {quizQuestions.length}
                  </span>
                </div>

                {/* 进度条 */}
                <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all"
                    style={{
                      width: `${((quizIndex + 1) / quizQuestions.length) * 100}%`,
                    }}
                  />
                </div>

                {/* 当前题目 */}
                <div className="py-12 text-center">
                  <p className="text-sm text-slate-400">
                    请选出下列单词的中文释义
                  </p>

                  <p
                    dir="rtl"
                    className="mt-6 text-5xl font-bold text-slate-800"
                  >
                    {quizQuestions[quizIndex].word}
                  </p>
                </div>

                {/* 四个选项 */}
                <div className="grid gap-3 sm:grid-cols-2">
                  {quizOptions.map((option, index) => {
                    const isCorrect =
                      option === quizQuestions[quizIndex].meaning;

                    const isSelected = selectedAnswer === option;

                    let optionStyle =
                      "border-slate-200 bg-white text-slate-800 hover:border-emerald-400 hover:bg-emerald-50";

                    if (selectedAnswer !== null) {
                      if (isCorrect) {
                        optionStyle =
                          "border-emerald-500 bg-emerald-50 text-emerald-800";
                      } else if (isSelected) {
                        optionStyle =
                          "border-red-400 bg-red-50 text-red-700";
                      } else {
                        optionStyle =
                          "border-slate-200 bg-slate-50 text-slate-400";
                      }
                    }

                    return (
                      <button
                        key={`${index}-${option}`}
                        type="button"
                        disabled={selectedAnswer !== null}
                        onClick={() => handleAnswer(option)}
                        className={`rounded-xl border p-5 text-left text-base font-medium transition ${optionStyle}`}
                      >
                        <span className="mr-3 text-sm font-semibold text-slate-700">
                          {String.fromCharCode(65 + index)}.
                        </span>
                        {option}
                      </button>
                    );
                  })}
                </div>

                {/* 答题反馈 */}
                {selectedAnswer !== null && (
                  <div className="mt-6 rounded-xl bg-slate-50 p-5">
                    {selectedAnswer === quizQuestions[quizIndex].meaning ? (
                      <p className="font-semibold text-emerald-600">
                        回答正确！
                      </p>
                    ) : (
                      <div>
                        <p className="font-semibold text-red-600">
                          回答错误
                        </p>

                        <p className="mt-2 text-sm text-slate-600">
                          正确答案：
                          {quizQuestions[quizIndex].meaning}
                        </p>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={nextQuestion}
                      className="mt-5 w-full rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white transition hover:bg-emerald-700"
                    >
                      {quizIndex + 1 === quizQuestions.length
                        ? "查看练习结果"
                        : "下一题"}
                    </button>
                  </div>
                )}
              </>
            ) : (
              /* 练习完成 */
              <div className="py-12 text-center">
                <p className="text-sm font-medium text-emerald-600">
                  练习完成
                </p>

                <h2 className="mt-5 text-3xl font-bold text-slate-800">
                  本轮成绩
                </h2>

                <p className="mt-8 text-6xl font-bold text-emerald-600">
                  {correctCount} / {quizQuestions.length}
                </p>

                <p className="mt-4 text-slate-500">
                  正确率：
                  {Math.round(
                    (correctCount / quizQuestions.length) * 100
                  )}%
                </p>

                <button
                  type="button"
                  onClick={() => {
  if (quizSource === "course") {
    setMode("course");
  } else if (quizSource === "wrong") {
    setMode("wrong");
  } else {
    setMode("vocabulary");
  }
}}
                  className="mt-10 rounded-xl bg-emerald-600 px-8 py-3 font-semibold text-white transition hover:bg-emerald-700"
                >
                  再练习一次
                </button>

                <button
  type="button"
  onClick={() => {
    if (quizSource === "course") {
      setMode("course");
    } else {
      setMode("vocabulary");
    }
  }}
  className="ml-3 rounded-xl border border-slate-200 px-8 py-3 font-semibold text-slate-600 transition hover:bg-slate-50"
>
  {quizSource === "course"
  ? "返回课程学习"
  : quizSource === "wrong"
    ? "返回错题本"
    : "返回词库"}
</button>
              </div>
            )}
          </section>
        )}
        {mode === "course" && (
  <section className="mt-10 rounded-2xl bg-white p-6 shadow-sm sm:p-10">
    {courseWords.length === 0 ? (
      <div className="mx-auto max-w-xl py-8 text-center">
        <h2 className="mb-3 text-2xl font-bold text-slate-800">
          课程学习
        </h2>

        <p className="mb-6 text-slate-500">
          请选择一个课时，开始学习本课词汇。
        </p>

        <div className="mb-6 text-left">
          <label className="mb-2 block font-medium text-slate-700">
            选择课时
          </label>

          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none focus:border-emerald-500"
          >
            <option value="全部课时">全部课时</option>

            {lessons.map((lesson) => (
              <option key={lesson} value={lesson}>
                第 {lesson} 课
              </option>
            ))}
          </select>
        </div>
{/* 当前课时学习进度 */}
<div className="mb-8 text-left">
  <div className="mb-2 flex items-center justify-between text-sm">
    <span className="font-medium text-slate-700">
      已学习单词
    </span>

    <span className="text-slate-500">
      {selectedCourseLearnedCount} / {selectedCourseWords.length}
    </span>
  </div>

  <div className="h-3 overflow-hidden rounded-full bg-slate-100">
    <div
      className="h-full rounded-full bg-emerald-500 transition-all duration-500"
      style={{
        width: `${
          selectedCourseWords.length === 0
            ? 0
            : (selectedCourseLearnedCount / selectedCourseWords.length) * 100
        }%`,
      }}
    />
  </div>

  <p className="mt-2 text-right text-xs text-slate-400">
    {selectedCourseWords.length === 0
      ? 0
      : Math.round(
          (selectedCourseLearnedCount / selectedCourseWords.length) * 100
        )}%
    完成
  </p>
</div>
        <button
          type="button"
          onClick={startCourseStudy}
          className="rounded-xl bg-emerald-600 px-8 py-3 font-semibold text-white transition hover:bg-emerald-700"
        >
          开始学习
        </button>
      </div>
    ) : (
      <div className="mx-auto max-w-2xl text-center">
        <div className="mb-8 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              setCourseWords([]);
              setCourseIndex(0);
              setCourseFlipped(false);
            }}
            className="text-sm text-slate-500 hover:text-emerald-600"
          >
            ← 返回课程选择
          </button>

          <span className="text-sm text-slate-500">
            第 {courseIndex + 1} / {courseWords.length} 个单词
          </span>
        </div>

        <div className="mb-5 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all"
            style={{
              width: `${((courseIndex + 1) / courseWords.length) * 100}%`,
            }}
          />
        </div>

        <p className="mb-6 text-sm text-slate-500">
          第 {selectedCourse} 课 · 点击卡片查看释义
        </p>

        <button
  type="button"
  onClick={() => {
    if (!courseFlipped) {
      markCurrentWordLearned();
    }

    setCourseFlipped(!courseFlipped);
  }}
  className="h-80 w-full [perspective:1000px]"
>
          <div
            className="relative h-full w-full transition-transform duration-700 [transform-style:preserve-3d]"
            style={{
              transform: courseFlipped
                ? "rotateY(180deg)"
                : "rotateY(0deg)",
            }}
          >
            {/* 卡片正面 */}
            <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-white p-8 shadow-md [backface-visibility:hidden]">
              <span className="text-xs font-medium tracking-widest text-emerald-600">
                TAP TO FLIP
              </span>

              <p
                dir="rtl"
                className="mt-8 text-5xl font-bold text-slate-800"
              >
                {courseWords[courseIndex].word}
              </p>

              <p className="mt-8 text-sm text-slate-400">
                点击查看中文释义
              </p>
            </div>

            {/* 卡片背面 */}
            <div
              className="absolute inset-0 flex flex-col items-center justify-center overflow-y-auto rounded-2xl bg-emerald-700 p-8 text-white shadow-md [backface-visibility:hidden]"
              style={{ transform: "rotateY(180deg)" }}
            >
              <p className="text-3xl font-bold">
                {courseWords[courseIndex].meaning}
              </p>

              <p className="mt-4 text-sm text-emerald-100">
                {courseWords[courseIndex].type}
              </p>

              <div className="mt-6 w-full border-t border-emerald-500 pt-5">
                <p className="text-xs text-emerald-200">
                  例句
                </p>

                <p dir="rtl" className="mt-3 text-xl">
                  {courseWords[courseIndex].example ?? "暂无例句"}
                </p>

                <p className="mt-3 text-sm text-emerald-100">
                  {courseWords[courseIndex].exampleTranslation ?? ""}
                </p>
              </div>
            </div>
          </div>
        </button>

        <p className="mt-4 text-xs text-slate-400">
          点击卡片可以翻面，再次点击可以返回
        </p>

        <div className="mt-8 flex justify-between gap-4">
          <button
            type="button"
            disabled={courseIndex === 0}
            onClick={() => {
              setCourseIndex((index) => index - 1);
              setCourseFlipped(false);
            }}
            className="rounded-xl border border-slate-200 px-6 py-3 font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            上一个
          </button>

          {courseIndex < courseWords.length - 1 ? (
            <button
              type="button"
              onClick={() => {
                setCourseIndex((index) => index + 1);
                setCourseFlipped(false);
              }}
              className="rounded-xl bg-emerald-600 px-8 py-3 font-semibold text-white transition hover:bg-emerald-700"
            >
              下一个
            </button>
          ) : (
            <button
              type="button"
              onClick={startCourseQuiz}
              className="rounded-xl bg-emerald-600 px-8 py-3 font-semibold text-white transition hover:bg-emerald-700"
            >
              开始本课练习
            </button>
          )}
        </div>
      </div>
    )}
  </section>
)}
            </div>


    </main>
  );
}
