import React, { useState, useEffect } from "react";
import { ChevronLeft, RotateCcw, AlertCircle, X, ArrowLeft, ChevronRight, BookOpen } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { cn } from "../lib/utils";
import { russianTasks } from "../data/russianTasks";

type ErrorWord = {
  word: string;
  answer: "together" | "separate";
  userAnswer: "together" | "separate";
  rule?: string;
};

// Функция для перемешивания массива (алгоритм Фишера-Йетса)
const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export const Trainer = () => {
  const navigate = useNavigate();
  const { taskId } = useParams<{ taskId: string }>();

  // Получаем данные задания или используем пустые, если их нет
  const taskData = taskId ? russianTasks[taskId] : null;
  const questions = taskData?.questions || [];
  const rules = taskData?.rules || [];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [wrongAnswers, setWrongAnswers] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [answerStatus, setAnswerStatus] = useState<"correct" | "wrong" | null>(null);
  const [errorWords, setErrorWords] = useState<ErrorWord[]>([]);
  const [isErrorReview, setIsErrorReview] = useState(false);
  const [isErrorCorrectionMode, setIsErrorCorrectionMode] = useState(false);
  const [shuffledQuestions, setShuffledQuestions] = useState(questions);
  const [errorCorrectionQuestions, setErrorCorrectionQuestions] = useState(shuffleArray(questions));
  const [errorCorrectionErrors, setErrorCorrectionErrors] = useState<ErrorWord[]>([]);
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [currentRuleTab, setCurrentRuleTab] = useState<"together" | "separate">("together");

  // Перемешиваем вопросы при загрузке и при смене задания
  useEffect(() => {
    const newShuffledQuestions = shuffleArray(questions);
    setShuffledQuestions(newShuffledQuestions);
    setErrorCorrectionQuestions(shuffleArray(questions));
    setCurrentIndex(0);
    setScore(0);
    setWrongAnswers(0);
    setIsFinished(false);
    setAnswerStatus(null);
    setErrorWords([]);
    setIsErrorReview(false);
    setIsErrorCorrectionMode(false);
    setErrorCorrectionErrors([]);
    setIsRulesOpen(false);
    setCurrentRuleTab("together");
  }, [taskId, questions]);

  const handleAnswer = (answer: "together" | "separate") => {
    if (isFinished || !questions.length) return;

    const currentQuestion = isErrorCorrectionMode 
      ? errorCorrectionQuestions[currentIndex]
      : shuffledQuestions[currentIndex];

    const isCorrect = currentQuestion.answer === answer;

    if (isCorrect) {
      setScore((prev) => prev + 1);
      setAnswerStatus("correct");
      
      // Удаляем слово из списка ошибок
      if (isErrorCorrectionMode) {
        setErrorCorrectionErrors(prev => 
          prev.filter(error => error.word !== currentQuestion.word)
        );
        // Также удаляем из основного списка ошибок, если оно там есть
        setErrorWords(prev => 
          prev.filter(error => error.word !== currentQuestion.word)
        );
      } else {
        setErrorWords(prev => 
          prev.filter(error => error.word !== currentQuestion.word)
        );
      }
    } else {
      setWrongAnswers((prev) => prev + 1);
      setAnswerStatus("wrong");
      
      // Запоминаем ошибку
      const errorWord: ErrorWord = {
        word: currentQuestion.word,
        answer: currentQuestion.answer,
        userAnswer: answer,
        rule: (currentQuestion as any).rule
      };
      
      if (isErrorCorrectionMode) {
        // В режиме исправления ошибок добавляем в отдельный список
        setErrorCorrectionErrors(prev => {
          // Проверяем, нет ли уже этой ошибки в списке
          const exists = prev.some(error => error.word === currentQuestion.word);
          if (!exists) {
            return [...prev, errorWord];
          }
          return prev;
        });
      } else {
        // В обычном режиме добавляем в основной список
        setErrorWords(prev => {
          // Проверяем, нет ли уже этой ошибки в списке
          const exists = prev.some(error => error.word === currentQuestion.word);
          if (!exists) {
            return [...prev, errorWord];
          }
          return prev;
        });
      }
    }

    setTimeout(() => {
      setAnswerStatus(null);
      const totalQuestions = isErrorCorrectionMode 
        ? errorCorrectionQuestions.length 
        : shuffledQuestions.length;
      
      if (currentIndex < totalQuestions - 1) {
        setCurrentIndex((prev) => prev + 1);
      } else {
        setIsFinished(true);
      }
    }, 400);
  };

  const handleStop = () => {
    setIsFinished(true);
  };

  const handleRestart = () => {
    // Сбрасываем всё к начальному состоянию
    const newShuffledQuestions = shuffleArray(questions);
    setShuffledQuestions(newShuffledQuestions);
    setErrorCorrectionQuestions(shuffleArray(questions));
    setCurrentIndex(0);
    setScore(0);
    setWrongAnswers(0);
    setIsFinished(false);
    setAnswerStatus(null);
    setErrorWords([]);
    setIsErrorCorrectionMode(false);
    setErrorCorrectionErrors([]);
    setIsRulesOpen(false);
    setCurrentRuleTab("together");
  };

  const handleReviewErrors = () => {
    setIsErrorReview(true);
  };

  const handleShowRules = () => {
    setIsRulesOpen(true);
  };

  const handleCloseRules = () => {
    setIsRulesOpen(false);
  };

  const handleCorrectErrors = () => {
    // Берем актуальный список ошибок (в обычном режиме - errorWords, в режиме исправления - errorCorrectionErrors)
    const currentErrors = isErrorCorrectionMode ? errorCorrectionErrors : errorWords;
    
    if (currentErrors.length === 0) return;
    
    // Создаем вопросы только из актуальных ошибок и перемешиваем их
    const errorQuestions = currentErrors.map(error => ({
      word: error.word,
      answer: error.answer
    }));
    
    const shuffledErrorQuestions = shuffleArray(errorQuestions);
    setErrorCorrectionQuestions(shuffledErrorQuestions);
    setCurrentIndex(0);
    setScore(0);
    setWrongAnswers(0);
    setIsFinished(false);
    setAnswerStatus(null);
    setIsErrorCorrectionMode(true);
    setIsErrorReview(false);
    // Не сбрасываем errorCorrectionErrors, они уже содержат актуальные данные
  };

  const handleBackToResults = () => {
    setIsErrorReview(false);
  };

  const handleBackToList = () => {
    // Очищаем все данные об ошибках перед возвратом
    setErrorWords([]);
    setErrorCorrectionErrors([]);
    setIsErrorCorrectionMode(false);
    navigate("/trainer/russian");
  };

  const handleGoBack = () => {
    if (isErrorCorrectionMode) {
      // В режиме исправления ошибок - возвращаемся к результатам
      setIsFinished(true);
    } else if (isRulesOpen) {
      // Если открыты правила - закрываем их
      setIsRulesOpen(false);
    } else {
      // В обычном режиме - возвращаемся к списку заданий
      navigate("/trainer/russian");
    }
  };

  const progress = shuffledQuestions.length > 0 ? (currentIndex / shuffledQuestions.length) * 100 : 0;

  // Рассчитываем проценты для круговой диаграммы
  const currentQuestions = isErrorCorrectionMode ? errorCorrectionQuestions : shuffledQuestions;
  const totalAnswers = score + wrongAnswers;
  const correctPercentage = totalAnswers > 0 ? (score / totalAnswers) * 100 : 0;
  const wrongPercentage = totalAnswers > 0 ? (wrongAnswers / totalAnswers) * 100 : 0;
  
  // Рассчитываем процент успеха для страницы результатов
  const successPercentage = totalAnswers > 0 ? Math.round((score / totalAnswers) * 100) : 0;
  
  // Определяем цвет процента успеха
  const getSuccessColor = (percentage: number) => {
    if (percentage < 50) return "text-red-500";
    if (percentage < 75) return "text-yellow-500";
    return "text-green-500";
  };

  // Находим правила для текущей вкладки
  const getCurrentRules = () => {
    if (rules.length === 0) return null;
    
    if (rules.length === 1) {
      return rules[0];
    }
    
    // Если есть два набора правил, возвращаем соответствующий текущей вкладке
    const togetherRules = rules.find(rule => 
      rule.title.toLowerCase().includes("слитн") || 
      rule.colorTheme === "green"
    );
    
    const separateRules = rules.find(rule => 
      rule.title.toLowerCase().includes("раздель") || 
      rule.colorTheme === "blue"
    );
    
    return currentRuleTab === "together" ? togetherRules : separateRules;
  };

  // Функция для рендеринга правил
  const renderRules = () => {
    const currentRules = getCurrentRules();
    if (!currentRules) return null;

    return (
      <div className="space-y-6">
        {currentRules.sections.map((section, sIdx) => (
          <div
            key={sIdx}
            className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100"
          >
            <h5
              className={cn(
                "font-bold mb-3",
                currentRules.colorTheme === "green"
                  ? "text-green-700"
                  : "text-blue-700"
              )}
            >
              {section.title}
            </h5>
            <ul className="space-y-2 mb-3">
              {section.items.map((item, iIdx) => (
                <li
                  key={iIdx}
                  className="text-sm text-gray-600 leading-relaxed pl-3 border-l-2 border-gray-100"
                >
                  {item}
                </li>
              ))}
            </ul>
            {section.examples && (
              <p className="text-xs text-gray-400 italic mt-2 bg-gray-50 p-2 rounded-lg">
                {section.examples}
              </p>
            )}
          </div>
        ))}
      </div>
    );
  };

  // Экран "В разработке" для пустых заданий
  if (!taskData || questions.length === 0) {
    return (
      <div className="flex flex-col h-full bg-white relative">
        <div className="px-6 py-4 flex items-center border-b border-gray-50">
          <button
            onClick={() => navigate("/trainer/russian")}
            className="p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ChevronLeft className="text-gray-500" />
          </button>
          <span className="ml-2 font-bold text-gray-900">Задание {taskId}</span>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4 text-3xl">
            🔨
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">
            Задание в разработке
          </h2>
          <p className="text-gray-500">
            Мы уже работаем над наполнением этого раздела. <br />
            Попробуйте задание №13.
          </p>
          <button
            onClick={() => navigate("/trainer/russian")}
            className="mt-8 px-8 py-3 bg-gray-900 text-white rounded-xl font-medium"
          >
            Вернуться к списку
          </button>
        </div>
      </div>
    );
  }

  // Экран правил
  if (isRulesOpen) {
    return (
      <div className="flex flex-col h-full bg-white relative">
        <div className="px-6 py-4 flex items-center border-b border-gray-50">
          <button
            onClick={handleCloseRules}
            className="p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft className="text-gray-500" />
          </button>
          <span className="ml-2 font-bold text-gray-500">
            Правила задания
          </span>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6">
          {/* Заголовок с переключателем правил */}
          {rules.length > 1 && (
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <AlertCircle className="text-blue-600" size={24} />
                <h3 className="text-xl font-bold text-gray-900">
                  Правила к заданию
                </h3>
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentRuleTab("together")}
                  className={cn(
                    "p-2 rounded-lg transition-colors",
                    currentRuleTab === "together" 
                      ? "bg-green-100 text-green-600" 
                      : "bg-gray-100 text-gray-400"
                  )}
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  onClick={() => setCurrentRuleTab("separate")}
                  className={cn(
                    "p-2 rounded-lg transition-colors",
                    currentRuleTab === "separate" 
                      ? "bg-blue-100 text-blue-600" 
                      : "bg-gray-100 text-gray-400"
                  )}
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          )}
          
          <div className="mb-6">
            <h4 className={cn(
              "text-lg font-bold uppercase tracking-wide pb-2 border-b-2 mb-4",
              currentRuleTab === "together"
                ? "text-green-600 border-green-200"
                : "text-blue-600 border-blue-200"
            )}>
              {currentRuleTab === "together" ? "Слитное написание" : "Раздельное написание"}
            </h4>
          </div>
          
          {renderRules()}
        </div>
      </div>
    );
  }

  // Экран просмотра ошибок
  if (isErrorReview) {
    const errorsToShow = isErrorCorrectionMode ? errorCorrectionErrors : errorWords;
    
    return (
      <div className="flex flex-col h-full bg-white relative">
        <div className="px-6 py-4 flex items-center border-b border-gray-50">
          <button
            onClick={handleBackToResults}
            className="p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft className="text-gray-500" />
          </button>
          <span className="ml-2 font-bold text-gray-500">
            {isErrorCorrectionMode ? "Ошибки в исправлении" : "Допущенные ошибки"} ({errorsToShow.length})
          </span>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6">
          {errorsToShow.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mb-4 text-3xl">
                ✓
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">
                Ошибок нет!
              </h2>
              <p className="text-gray-500 mb-6">
                Вы успешно исправили все ошибки.
              </p>
              <button
                onClick={handleBackToResults}
                className="px-8 py-3 bg-blue-600 text-white rounded-xl font-medium"
              >
                Вернуться к результатам
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {errorsToShow.map((error, index) => {
                // Находим оригинальный вопрос, чтобы получить правило
                const originalQuestion = questions.find(q => q.word === error.word);
                return (
                  <div
                    key={index}
                    className="bg-red-50 border border-red-200 rounded-2xl p-5"
                  >
                    <h3 className="text-xl font-bold text-red-600 mb-3 break-words">
                      {error.word}
                    </h3>
                    <div className="flex justify-between text-sm mb-3">
                      <div>
                        <span className="text-gray-600">Правильный ответ: </span>
                        <span className="font-bold text-green-600">
                          {error.answer === "together" ? "СЛИТНО" : "РАЗДЕЛЬНО"}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-600">Ваш ответ: </span>
                        <span className="font-bold text-red-600">
                          {error.userAnswer === "together" ? "СЛИТНО" : "РАЗДЕЛЬНО"}
                        </span>
                      </div>
                    </div>
                    {originalQuestion?.rule && (
                      <div className="pt-3 border-t border-red-100">
                        <p className="text-sm font-medium text-gray-700 mb-1">
                          Правило:
                        </p>
                        <p className="text-sm text-gray-600 bg-white p-3 rounded-lg border border-gray-100">
                          {originalQuestion.rule}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Экран результатов
  if (isFinished) {
    const currentErrors = isErrorCorrectionMode ? errorCorrectionErrors : errorWords;
    const hasErrors = currentErrors.length > 0;
    
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-white">
        {/* Круговая диаграмма результатов */}
        <div className="relative w-32 h-32 mb-6">
          <svg className="w-full h-full" viewBox="0 0 36 36">
            {/* Background circle */}
            <circle
              cx="18"
              cy="18"
              r="15.9155"
              fill="none"
              stroke="#f3f4f6"
              strokeWidth="4"
            />
            
            {/* Correct segment */}
            {totalAnswers > 0 && (
              <circle
                cx="18"
                cy="18"
                r="15.9155"
                fill="none"
                stroke="#4ade80"
                strokeWidth="4"
                strokeDasharray={`${successPercentage} ${100 - successPercentage}`}
                strokeDashoffset="25"
                transform="rotate(-90 18 18)"
              />
            )}
            
            {/* Wrong segment */}
            {totalAnswers > 0 && successPercentage < 100 && (
              <circle
                cx="18"
                cy="18"
                r="15.9155"
                fill="none"
                stroke="#f87171"
                strokeWidth="4"
                strokeDasharray={`${100 - successPercentage} ${successPercentage}`}
                strokeDashoffset={25 - successPercentage}
                transform="rotate(-90 18 18)"
              />
            )}
          </svg>
          
          {/* Center text with success percentage */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-2xl font-bold ${getSuccessColor(successPercentage)}`}>
              {successPercentage}%
            </span>
          </div>
        </div>

        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {isErrorCorrectionMode ? "Исправление завершено!" : "Тренировка завершена!"}
        </h2>
        <p className="text-gray-500 mb-8 text-center">
          Ваш результат:{" "}
          <span className="text-blue-600 font-bold">{score}</span> из{" "}
          <span className="text-gray-900 font-bold">{currentQuestions.length}</span>
          {isErrorCorrectionMode && hasErrors && (
            <span className="block mt-2">
              Осталось ошибок: <span className="text-red-600 font-bold">{currentErrors.length}</span>
            </span>
          )}
        </p>

        <div className="flex flex-col gap-3 w-full max-w-sm">
          <button
            onClick={handleRestart}
            className="w-full py-4 bg-blue-500 text-white font-bold rounded-2xl shadow-lg shadow-blue-100 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <RotateCcw size={20} />
            Начать заново
          </button>
          
          {hasErrors && (
            <>
              <button
                onClick={handleCorrectErrors}
                className="w-full py-4 bg-orange-600 text-white font-bold rounded-2xl shadow-lg shadow-orange-100 active:scale-95 transition-all"
              >
                Исправить ошибки
              </button>
              <button
                onClick={handleReviewErrors}
                className="w-full py-4 bg-gray-200 text-gray-700 font-bold rounded-2xl active:scale-95 transition-all"
              >
                Просмотреть ошибки
              </button>
            </>
          )}
          
          <button
            onClick={handleShowRules}
            className="w-full py-4 bg-gray-200 text-gray-700 font-bold rounded-2xl active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <BookOpen size={20} />
            Изучить правила
          </button>
          
          <button
            onClick={handleBackToList}
            className="w-full py-4 bg-gray-100 text-gray-700 font-bold rounded-2xl active:scale-95 transition-all"
          >
            Вернуться к списку
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white relative">
      {/* Header - упрощенный */}
      <div className="px-6 pt-6 pb-2 flex items-center justify-between bg-white z-20">
        <button
          onClick={handleGoBack}
          className="p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ChevronLeft className="text-gray-500" />
        </button>
        <div className="flex flex-col items-center">
          <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">
            {isErrorCorrectionMode ? "Исправление ошибок" : "Задание"} {taskId}
          </span>
          {isErrorCorrectionMode && (
            <span className="text-xs text-gray-500 mt-1">
              {currentIndex + 1} из {errorCorrectionQuestions.length}
            </span>
          )}
        </div>
        {/* Пустой элемент для балансировки */}
        <div className="w-10"></div>
      </div>

      {/* Progress Bar */}
      {!isErrorCorrectionMode && (
        <div className="px-6 py-4 bg-white z-20">
          <div className="flex justify-between text-xs font-medium text-gray-400 mb-2">
            <span>Прогресс</span>
            <span>
              {currentIndex + 1} из {shuffledQuestions.length}
            </span>
          </div>
          <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto pb-10">
        {/* Main Trainer Area */}
        <div className="flex flex-col items-center justify-center px-6 py-6 min-h-[400px]">
          <div
            className={cn(
              "w-full aspect-[4/3] bg-gray-50 rounded-3xl flex items-center justify-center border-2 transition-all duration-300 shadow-sm mb-8",
              answerStatus === "correct"
                ? "border-green-500 bg-green-50 scale-105"
                : answerStatus === "wrong"
                ? "border-red-500 bg-red-50 scale-95"
                : "border-gray-100"
            )}
          >
            <h2
              className={cn(
                "text-3xl sm:text-4xl font-bold text-center transition-colors px-4 break-words",
                answerStatus === "correct"
                  ? "text-green-600"
                  : answerStatus === "wrong"
                  ? "text-red-600"
                  : "text-gray-800"
              )}
            >
              {isErrorCorrectionMode 
                ? errorCorrectionQuestions[currentIndex]?.word 
                : shuffledQuestions[currentIndex]?.word}
            </h2>
          </div>

          {/* Buttons */}
          <div className="grid grid-cols-2 gap-4 w-full mb-6">
            <button
              onClick={() => handleAnswer("together")}
              disabled={!!answerStatus}
              className="py-6 rounded-2xl bg-green-500 text-white font-bold text-lg shadow-lg shadow-green-200 hover:bg-green-600 active:scale-95 active:shadow-none transition-all disabled:opacity-50"
            >
              СЛИТНО
            </button>
            <button
              onClick={() => handleAnswer("separate")}
              disabled={!!answerStatus}
              className="py-6 rounded-2xl bg-blue-500 text-white font-bold text-lg shadow-lg shadow-blue-200 hover:bg-blue-600 active:scale-95 active:shadow-none transition-all disabled:opacity-50"
            >
              РАЗДЕЛЬНО
            </button>
          </div>

          {/* Statistics and Stop Button */}
          <div className="w-full flex items-center justify-between px-2">
            {/* Statistics */}
            <div className="flex items-center gap-4">
              {/* Circular Chart */}
              <div className="relative w-12 h-12">
                <svg className="w-full h-full" viewBox="0 0 36 36">
                  {/* Background circle */}
                  <circle
                    cx="18"
                    cy="18"
                    r="15.9155"
                    fill="none"
                    stroke="#f3f4f6"
                    strokeWidth="4"
                  />
                  
                  {/* Correct segment */}
                  {totalAnswers > 0 && (
                    <circle
                      cx="18"
                      cy="18"
                      r="15.9155"
                      fill="none"
                      stroke="#4ade80"
                      strokeWidth="4"
                      strokeDasharray={`${correctPercentage} ${100 - correctPercentage}`}
                      strokeDashoffset="25"
                      transform="rotate(-90 18 18)"
                    />
                  )}
                  
                  {/* Wrong segment */}
                  {wrongAnswers > 0 && (
                    <circle
                      cx="18"
                      cy="18"
                      r="15.9155"
                      fill="none"
                      stroke="#f87171"
                      strokeWidth="4"
                      strokeDasharray={`${wrongPercentage} ${100 - wrongPercentage}`}
                      strokeDashoffset={25 - correctPercentage}
                      transform="rotate(-90 18 18)"
                    />
                  )}
                </svg>
                
                {/* Center text */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xs font-bold text-gray-700">
                    {totalAnswers}
                  </span>
                </div>
              </div>

              {/* Score counters */}
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-400"></div>
                  <span className="text-sm font-medium text-gray-700">
                    Верно: <span className="font-bold">{score}</span>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-400"></div>
                  <span className="text-sm font-medium text-gray-700">
                    Ошибки: <span className="font-bold">{wrongAnswers}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Stop Button */}
            <button
              onClick={handleStop}
              className="flex items-center gap-2 px-6 py-3 bg-gray-200 text-gray-600 font-bold rounded-2xl hover:bg-gray-100 active:scale-95 transition-all"
            >
              СТОП
            </button>
          </div>
        </div>

        {/* Rules Section - показываем только в обычном режиме */}
        {!isErrorCorrectionMode && rules.length > 0 && (
          <div className="px-6 py-8 bg-gray-50 rounded-t-3xl border-t border-gray-100">
            {/* Заголовок с переключателем правил */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <AlertCircle className="text-blue-600" size={24} />
                <h3 className="text-xl font-bold text-gray-900">
                  Правила к заданию
                </h3>
              </div>
              
              {rules.length > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentRuleTab("together")}
                    className={cn(
                      "p-2 rounded-lg transition-colors",
                      currentRuleTab === "together" 
                        ? "bg-green-100 text-green-600" 
                        : "bg-gray-100 text-gray-400"
                    )}
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    onClick={() => setCurrentRuleTab("separate")}
                    className={cn(
                      "p-2 rounded-lg transition-colors",
                      currentRuleTab === "separate" 
                        ? "bg-blue-100 text-blue-600" 
                        : "bg-gray-100 text-gray-400"
                    )}
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              )}
            </div>

            {/* Подзаголовок с типом правил */}
            <div className="mb-6">
              <h4 className={cn(
                "text-lg font-bold uppercase tracking-wide pb-2 border-b-2",
                currentRuleTab === "together"
                  ? "text-green-600 border-green-200"
                  : "text-blue-600 border-blue-200"
              )}>
                {currentRuleTab === "together" ? "Слитное написание" : "Раздельное написание"}
              </h4>
            </div>

            {/* Правила - всегда в одну колонку */}
            <div className="space-y-6">
              {renderRules()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
