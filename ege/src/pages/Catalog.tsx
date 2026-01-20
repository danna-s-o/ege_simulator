import React, { useState } from "react";
import {
  Calculator,
  BookOpen,
  Atom,
  Library,
  Users,
  Brain,
  Lock,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "../lib/utils";
import profileImage from "../data/static/profilee.jpg";

type Category = "tech" | "humanitarian";

interface Subject {
  id: string;
  title: string;
  category: Category;
  icon: React.ElementType;
  color: string;
  iconBg: string;
}

const subjects: Subject[] = [
  {
    id: "math",
    title: "Математика",
    category: "tech",
    icon: Calculator,
    color: "text-blue-600",
    iconBg: "bg-blue-100",
  },
  {
    id: "russian",
    title: "Русский язык",
    category: "humanitarian",
    icon: BookOpen,
    color: "text-indigo-600",
    iconBg: "bg-indigo-100",
  },
  {
    id: "physics",
    title: "Физика",
    category: "tech",
    icon: Atom,
    color: "text-sky-600",
    iconBg: "bg-sky-100",
  },
  {
    id: "history",
    title: "История",
    category: "humanitarian",
    icon: Library,
    color: "text-amber-600",
    iconBg: "bg-amber-100",
  },
  {
    id: "social",
    title: "Обществознание",
    category: "humanitarian",
    icon: Users,
    color: "text-emerald-600",
    iconBg: "bg-emerald-100",
  },
  {
    id: "biology",
    title: "Биология",
    category: "tech",
    icon: Brain,
    color: "text-rose-600",
    iconBg: "bg-rose-100",
  },
];

export const Catalog = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("Все");

  const tabs = ["Все", "Естественные науки", "Гуманитарные науки"];

  const filteredSubjects = subjects.filter((subject) => {
    if (activeTab === "Все") return true;
    if (activeTab === "Естественные науки") return subject.category === "tech";
    if (activeTab === "Гуманитарные науки")
      return subject.category === "humanitarian";
    return true;
  });

  const handleSubjectClick = (id: string) => {
    if (id === "russian") {
      navigate("/trainer/russian");
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50/50 min-h-screen">
      {/* Top Bar with Profile */}
      <div className="bg-white px-6 py-4 flex justify-end items-center sticky top-0 z-10">
        <div className="w-10 h-10 rounded-full bg-orange-100 overflow-hidden border-2 border-white shadow-sm cursor-pointer hover:opacity-80 transition-opacity">
          <img
            src={profileImage}
            alt="Profile"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      <div className="px-6 py-2 space-y-6">
        {/* Tabs */}
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 -mx-6 px-6">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "whitespace-nowrap px-5 py-2.5 rounded-xl text-sm font-semibold transition-all",
                activeTab === tab
                  ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                  : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-100"
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Subjects Grid */}
        <div className="grid grid-cols-2 gap-4 pb-10">
          {filteredSubjects.map((subject) => {
            const isAvailable = subject.id === "russian";

            return (
              <div
                key={subject.id}
                onClick={() => handleSubjectClick(subject.id)}
                className={cn(
                  "p-4 rounded-2xl border transition-all flex flex-col justify-between aspect-[1/1] relative overflow-hidden",
                  isAvailable
                    ? "bg-white shadow-sm hover:shadow-md cursor-pointer border-gray-50 active:scale-95"
                    : "bg-gray-50 border-gray-100 opacity-70 cursor-not-allowed grayscale-[0.5]"
                )}
              >
                <div>
                  <div
                    className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center mb-3 transition-colors",
                      isAvailable ? subject.iconBg : "bg-gray-200"
                    )}
                  >
                    <subject.icon
                      size={20}
                      className={cn(
                        isAvailable ? subject.color : "text-gray-500"
                      )}
                    />
                  </div>
                  <h3 className="font-bold text-gray-900 leading-tight">
                    {subject.title}
                  </h3>
                </div>

                {!isAvailable && (
                  <div className="mt-2 flex items-center gap-1.5 text-gray-400">
                    <Lock size={14} />
                    <span className="text-[10px] font-medium uppercase tracking-wide">
                      В разработке
                    </span>
                  </div>
                )}

                {isAvailable && (
                  <div className="mt-2 flex items-center gap-1.5 text-blue-600">
                    <span className="text-[10px] font-bold uppercase tracking-wide bg-blue-50 px-2 py-1 rounded-md">
                      Доступно
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
